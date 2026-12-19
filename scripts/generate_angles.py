import argparse
import base64
import json
import mimetypes
import os
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOG_PATH = ROOT / "raw-sarees" / "catalog-198.json"
OUT_ROOT = ROOT / "generated-sarees"
ENV_PATH = ROOT / ".env"
SYNC_LOCK = threading.Lock()
STOP_EVENT = threading.Event()

AI_HORDE_BASE = "https://aihorde.net/api/v2"
DEFAULT_HORDE_MODELS = [
    "Juggernaut XL",
    "AlbedoBase XL (SDXL)",
    "AlbedoBase XL 3.1",
    "Deliberate",
    "Pony Realism",
    "ICBINP - I Can't Believe It's Not Photography",
    "AbsoluteReality",
]


def load_dotenv():
    if not ENV_PATH.exists():
        return
    for line in ENV_PATH.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def http_json(url, payload=None, headers=None, timeout=30):
    hdrs = {"User-Agent": "BanarasiZariCatalog/1.0", "Content-Type": "application/json"}
    if headers:
        hdrs.update(headers)
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(url, data=data, headers=hdrs, method="POST" if data is not None else "GET")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        body = err.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {err.code} from {url}: {body}") from err


def build_prompts(item, provider="cloudflare"):
    summary = item.get("visual_summary") or item.get("description") or item["name"]
    fabric = item.get("material") or "Banarasi silk"
    zari = item.get("zari_type") or "zari"
    colors = ", ".join(item.get("colors") or [])
    if provider == "pollinations":
        macro_prompt = (
            f"Extreme macro close-up studio photograph filling the entire frame edge-to-edge with ONLY the folded Indian heritage Banarasi {fabric} saree fabric, zari border, and pallu weave from the reference photo ({colors}, {zari}). "
            f"Remove the woman, arm, elbow, hand, fingers, skin, bangles, jewelry, and room furniture completely so 100% of the image is close-up layered silk pleats and border trim. "
            f"Keep the EXACT saree color shade, exact zari stripe pattern, exact woven border motif, and exact pallu weave identical to the reference image, soft warm studio lighting, razor-sharp textile threads, no text, no watermark."
        )
        drape_prompt = (
            f"Overhead flat-lay boutique product photograph of ONLY the exact Indian heritage Banarasi {fabric} saree from the reference photo ({colors}, {zari}) unpinned and neatly folded into a crisp layered garment stack resting flat on warm dark teakwood beside soft ivory linen, with the folded pleats and broad woven pallu neatly arranged on top. "
            f"Remove the woman completely—no head, no neck, no chest, no torso shape, no blouse, no arms, no hands, no bangles, no necklace, no mannequin form. "
            f"Keep the EXACT saree color shade, exact zari stripe pattern, exact woven border design, and exact pallu weave identical to the reference photo, soft natural daylight, no text, no watermark."
        )
        neg = "person, woman, body, torso, neck, chest, face, arm, hand, fingers, jewelry, bangles, mannequin, text, watermark, logo, blurry"
        return macro_prompt, drape_prompt, neg

    ref_clause = "the exact " if provider != "aihorde" else "a master-crafted "
    ref_img = " from input_image_0" if provider != "aihorde" else ""

    macro_prompt = (
        f"Crisp close-up macro e-commerce product photograph of {ref_clause}Indian Banarasi {fabric} saree{ref_img} ({colors}, {zari}), "
        f"{summary}. Focus sharply on the woven zari border, intricate brocade threads, and pallu weave folds, "
        f"warm boutique studio lighting, ultra detailed textile texture, photorealistic, 8k uhd, no text, no watermarks."
    )
    drape_prompt = (
        f"Luxury boutique flat-lay product photograph of {ref_clause}Indian Banarasi {fabric} saree{ref_img} ({colors}, {zari}), "
        f"{summary}. Gracefully folded with crisp pleats on warm teakwood and ivory linen in soft natural daylight showing the border and full pallu, "
        f"editorial fashion photography, photorealistic, 8k uhd, no people, no text, no watermarks."
    )
    neg = "text, watermark, signature, logo, blurry, lowres, deformed, anime, illustration, cartoon, doll, plastic, mannequin, person"
    return macro_prompt, drape_prompt, neg


def generate_aihorde(prompt, neg_prompt, out_path, api_key, width=576, height=768, source_image_b64=None):
    params = {
        "sampler_name": "k_euler",
        "cfg_scale": 7.0,
        "steps": 14,
        "width": width,
        "height": height,
        "karras": False,
        "n": 1,
    }
    if source_image_b64:
        params["denoising_strength"] = 0.78

    payload = {
        "prompt": f"{prompt} ### {neg_prompt}",
        "params": params,
        "nsfw": False,
        "censor_nsfw": True,
        "trusted_workers": False,
        "slow_workers": True,
        "models": DEFAULT_HORDE_MODELS,
        "r2": True,
    }
    if source_image_b64:
        payload["source_image"] = source_image_b64
        payload["source_processing"] = "img2img"

    headers = {"apikey": api_key, "Client-Agent": "BanarasiZariCatalog:1.0:local"}
    submit = http_json(f"{AI_HORDE_BASE}/generate/async", payload=payload, headers=headers, timeout=30)
    job_id = submit.get("id")
    if not job_id:
        raise RuntimeError(f"AI Horde failed to return job id: {submit}")

    last_log = 0
    deadline = time.time() + 2700  # 45 min max wait per image for 0-kudos queue
    while time.time() < deadline:
        check = http_json(f"{AI_HORDE_BASE}/generate/check/{job_id}", headers=headers, timeout=20)
        if check.get("faulted"):
            raise RuntimeError(f"AI Horde job {job_id} faulted: {check}")
        if check.get("done"):
            break
        if time.time() - last_log >= 25:
            print(
                f"  [horde {job_id[:8]}] pos={check.get('queue_position')} wait={check.get('wait_time')}s workers={check.get('eligible_workers')}",
                flush=True,
            )
            last_log = time.time()
        wait_s = min(15, max(5, int(check.get("wait_time", 8) or 8)))
        time.sleep(wait_s)
    else:
        raise RuntimeError(f"AI Horde job {job_id} timed out")

    status = http_json(f"{AI_HORDE_BASE}/generate/status/{job_id}", headers=headers, timeout=30)
    gens = status.get("generations") or []
    if not gens:
        raise RuntimeError(f"AI Horde job {job_id} returned no generations: {status}")

    img_ref = gens[0].get("img", "")
    if img_ref.startswith("http"):
        req = urllib.request.Request(img_ref, headers={"User-Agent": "BanarasiZariCatalog/1.0"})
        with urllib.request.urlopen(req, timeout=30) as resp:
            raw_bytes = resp.read()
    else:
        raw_bytes = base64.b64decode(img_ref)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    # AI Horde often returns WebP; save directly or convert via System.Drawing in sync script
    tmp_raw = out_path.with_suffix(".webp") if raw_bytes[:4] == b"RIFF" else out_path
    tmp_raw.write_bytes(raw_bytes)
    if tmp_raw != out_path:
        convert_to_jpg(tmp_raw, out_path)
        tmp_raw.unlink(missing_ok=True)


def resize_reference_jpeg(src_path, max_px=512):
    if sys.platform != "win32":
        return src_path.read_bytes()
    tmp_out = Path(os.environ.get("TEMP", "/tmp")) / f"cf-ref-{uuid.uuid4().hex}.jpg"
    ps = r"""
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile($env:AA_IN)
$m = [int]$env:AA_MAX
$w = $img.Width
$h = $img.Height
if ($w -gt $m -or $h -gt $m) {
  if ($w -gt $h) { $h = [int][Math]::Round(($h / $w) * $m); $w = $m }
  else { $w = [int][Math]::Round(($w / $h) * $m); $h = $m }
}
$bmp = New-Object System.Drawing.Bitmap($w, $h)
$gfx = [System.Drawing.Graphics]::FromImage($bmp)
$gfx.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$gfx.DrawImage($img, 0, 0, $w, $h)
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 88L)
$bmp.Save($env:AA_OUT, $codec, $ep)
$gfx.Dispose(); $bmp.Dispose(); $img.Dispose()
"""
    subprocess.run(
        ["powershell", "-NoProfile", "-Command", ps],
        check=True,
        capture_output=True,
        env={**os.environ, "AA_IN": str(src_path), "AA_OUT": str(tmp_out), "AA_MAX": str(max_px)},
    )
    data = tmp_out.read_bytes()
    tmp_out.unlink(missing_ok=True)
    return data


def encode_multipart(fields, files):
    boundary = f"----BanarasiZariBoundary{uuid.uuid4().hex}"
    chunks = []
    for name, val in fields.items():
        chunks.append(f"--{boundary}\r\n".encode())
        chunks.append(f'Content-Disposition: form-data; name="{name}"\r\n\r\n'.encode())
        chunks.append(str(val).encode("utf-8"))
        chunks.append(b"\r\n")
    for name, (filename, content_type, data) in files.items():
        chunks.append(f"--{boundary}\r\n".encode())
        chunks.append(f'Content-Disposition: form-data; name="{name}"; filename="{filename}"\r\n'.encode())
        chunks.append(f"Content-Type: {content_type}\r\n\r\n".encode())
        chunks.append(data)
        chunks.append(b"\r\n")
    chunks.append(f"--{boundary}--\r\n".encode())
    return b"".join(chunks), f"multipart/form-data; boundary={boundary}"


def generate_cloudflare(prompt, out_path, account_id, api_token, model="@cf/black-forest-labs/flux-2-klein-4b", source_path=None, width=768, height=1024):
    url = f"https://api.cloudflare.com/client/v4/accounts/{account_id}/ai/run/{model}"

    if "flux-2" in model:
        fields = {"prompt": prompt, "width": str(width), "height": str(height)}
        files = {}
        if source_path and source_path.exists():
            ref_bytes = resize_reference_jpeg(source_path, max_px=512)
            files["input_image_0"] = ("ref.jpg", "image/jpeg", ref_bytes)
        payload_bytes, content_type = encode_multipart(fields, files)
        hdrs = {
            "Authorization": f"Bearer {api_token}",
            "Content-Type": content_type,
            "User-Agent": "BanarasiZariCatalog/1.0",
        }
    else:
        payload_bytes = json.dumps({"prompt": prompt, "steps": 6}).encode("utf-8")
        hdrs = {
            "Authorization": f"Bearer {api_token}",
            "Content-Type": "application/json",
            "User-Agent": "BanarasiZariCatalog/1.0",
        }

    req = urllib.request.Request(url, data=payload_bytes, headers=hdrs, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            raw = resp.read()
            ct = resp.headers.get("Content-Type", "")
    except urllib.error.HTTPError as err:
        raise RuntimeError(f"Cloudflare HTTP {err.code}: {err.read().decode('utf-8', errors='replace')}") from err

    if "application/json" in ct:
        parsed = json.loads(raw.decode("utf-8"))
        img_b64 = (parsed.get("result") or {}).get("image")
        if not img_b64:
            raise RuntimeError(f"Unexpected Cloudflare JSON response: {parsed}")
        img_bytes = base64.b64decode(img_b64)
    else:
        img_bytes = raw

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(img_bytes)


def convert_to_jpg(src_path, dst_path):
    if sys.platform != "win32":
        dst_path.write_bytes(src_path.read_bytes())
        return
    # Use ffmpeg or PowerShell/Edge/etc.? System.Drawing doesn't decode WebP natively on .NET Framework 4.8.
    # Use PowerShell + Windows.Graphics.Imaging (WinRT) or fallback to keeping WebP bytes?
    # Wait: check if ffmpeg or magick or PIL is installed; if not, keep valid image bytes as .jpg or install nothing.
    try:
        from PIL import Image  # type: ignore
        with Image.open(src_path) as im:
            im.convert("RGB").save(dst_path, "JPEG", quality=90)
        return
    except ImportError:
        pass
    dst_path.write_bytes(src_path.read_bytes())


def resolve_out_dir(slug):
    primary = OUT_ROOT / slug
    if primary.exists():
        try:
            os.listdir(primary)
            return primary
        except PermissionError:
            return OUT_ROOT / "_pending" / slug
    try:
        primary.mkdir(parents=True, exist_ok=True)
        return primary
    except PermissionError:
        fallback = OUT_ROOT / "_pending" / slug
        fallback.mkdir(parents=True, exist_ok=True)
        return fallback


def existing_slot_path(slug, filename):
    for base in (OUT_ROOT / slug, OUT_ROOT / "_pending" / slug):
        p = base / filename
        try:
            if p.exists() and p.stat().st_size > 10000:
                return p
        except OSError:
            continue
    return None


def fetch_slot0_urls():
    sb_url = (os.environ.get("SUPABASE_URL") or os.environ.get("VITE_SUPABASE_URL") or "").strip().rstrip("/")
    sb_key = (os.environ.get("SUPABASE_SERVICE_KEY") or "").strip()
    if not sb_url or not sb_key:
        raise RuntimeError("Missing SUPABASE_URL or SUPABASE_SERVICE_KEY in .env for resolving Pollinations image URLs.")
    req = urllib.request.Request(
        f"{sb_url}/rest/v1/sarees?select=name,images&limit=1000",
        headers={"apikey": sb_key, "Authorization": f"Bearer {sb_key}", "User-Agent": "BanarasiZariCatalog/1.0"},
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        rows = json.loads(resp.read().decode("utf-8"))
    return {
        r["name"].strip().lower(): r["images"][0]
        for r in rows
        if isinstance(r.get("images"), list) and r["images"]
    }


def generate_pollinations(prompt, out_path, api_key, model, source_url, width=768, height=1024):
    params = {
        "model": model,
        "width": str(width),
        "height": str(height),
        "nologo": "true",
        "enhance": "false",
    }
    if source_url:
        params["image"] = source_url
    url = f"https://gen.pollinations.ai/image/{urllib.parse.quote(prompt, safe='')}?{urllib.parse.urlencode(params)}"
    req_headers = {
        "Authorization": f"Bearer {api_key}",
        "User-Agent": "BanarasiZariCatalog/1.0",
    }
    raw_bytes = b""
    ct = ""
    for attempt in range(3):
        req = urllib.request.Request(url, headers=req_headers, method="GET")
        try:
            with urllib.request.urlopen(req, timeout=180) as resp:
                raw_bytes = resp.read()
                ct = resp.headers.get("Content-Type", "")
            break
        except urllib.error.HTTPError as err:
            body = err.read().decode("utf-8", errors="replace")
            if err.code in (429, 500, 502, 503, 504, 520, 522, 524) and attempt < 2:
                time.sleep(5 * (attempt + 1))
                continue
            raise RuntimeError(f"Pollinations HTTP {err.code}: {body}") from err
        except (urllib.error.URLError, TimeoutError) as err:
            if attempt < 2:
                time.sleep(5 * (attempt + 1))
                continue
            raise RuntimeError(f"Pollinations network error: {err}") from err

    if not ct.startswith("image/") or len(raw_bytes) < 5000:
        raise RuntimeError(f"Pollinations unexpected response ({ct}, {len(raw_bytes)} bytes): {raw_bytes[:300]}")

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(raw_bytes)


def process_saree(item, args, slot0_map=None):
    if STOP_EVENT.is_set():
        return None
    slug = item["slug"]
    out_dir = resolve_out_dir(slug)
    s2 = existing_slot_path(slug, "slot2-weave.jpg") or (out_dir / "slot2-weave.jpg")
    s3 = existing_slot_path(slug, "slot3-drape.jpg") or (out_dir / "slot3-drape.jpg")
    macro_prompt, drape_prompt, neg = build_prompts(item, provider=args.provider)
    src_path = ROOT / item["source_images"][0]

    def run_target(target, prompt, ref_b64=None):
        if STOP_EVENT.is_set():
            return
        if target.exists() and target.stat().st_size > 10000:
            return
        if args.provider == "cloudflare":
            try:
                generate_cloudflare(
                    prompt,
                    target,
                    os.environ["CLOUDFLARE_ACCOUNT_ID"],
                    os.environ["CLOUDFLARE_API_TOKEN"],
                    model=args.cf_model,
                    source_path=src_path,
                    width=args.width,
                    height=args.height,
                )
            except RuntimeError as err:
                msg = str(err)
                if "429" in msg or "quota" in msg.lower() or "limit" in msg.lower() or "neurons" in msg.lower():
                    STOP_EVENT.set()
                raise
        elif args.provider == "pollinations":
            try:
                src_url = (slot0_map or {}).get(item["name"].strip().lower())
                if not src_url:
                    raise RuntimeError(f"Missing Supabase slot0 URL for {item['name']}")
                generate_pollinations(
                    prompt,
                    target,
                    os.environ["POLLINATIONS_API_KEY"],
                    args.pollinations_model,
                    src_url,
                    width=args.width,
                    height=args.height,
                )
            except RuntimeError as err:
                msg = str(err)
                if any(k in msg.lower() for k in ("401", "402", "403", "pollen", "balance", "quota", "insufficient")):
                    STOP_EVENT.set()
                raise
        else:
            api_key = os.environ.get("AI_HORDE_API_KEY", "0000000000")
            generate_aihorde(prompt, neg, target, api_key, width=args.width, height=args.height, source_image_b64=ref_b64)

    todo = [(t, p) for t, p in [(s2, macro_prompt), (s3, drape_prompt)] if not (t.exists() and t.stat().st_size > 10000)]
    if todo:
        if args.provider == "aihorde":
            ref_b64 = base64.b64encode(resize_reference_jpeg(src_path, max_px=576)).decode("ascii")
            with ThreadPoolExecutor(max_workers=len(todo)) as slot_pool:
                futs = [slot_pool.submit(run_target, t, p, ref_b64) for t, p in todo]
                for f in futs:
                    f.result()
        else:
            for t, p in todo:
                run_target(t, p)

    if STOP_EVENT.is_set():
        return None

    if args.sync:
        time.sleep(1.6)
        with SYNC_LOCK:
            subprocess.run(["node", str(ROOT / "scripts" / "sync-generated-angles.mjs")], cwd=str(ROOT), check=False)

    return slug


def main():
    load_dotenv()
    parser = argparse.ArgumentParser(description="Batch-generate saree gallery angles via Pollinations, AI Horde, or Cloudflare Workers AI.")
    parser.add_argument("--provider", choices=["pollinations", "aihorde", "cloudflare"], default="pollinations")
    parser.add_argument("--pollinations-model", default="microsoft/mai-image-2.7-flash")
    parser.add_argument("--cf-model", default="@cf/black-forest-labs/flux-2-klein-4b")
    parser.add_argument("--width", type=int, default=768)
    parser.add_argument("--height", type=int, default=1024)
    parser.add_argument("--limit", type=int, default=0, help="Max pending sarees to process (0 = all)")
    parser.add_argument("--slug", default="", help="Optional specific saree slug to process")
    parser.add_argument("--workers", type=int, default=2, help="Concurrent sarees")
    parser.add_argument("--sync", action="store_true", help="Upload to Supabase as each saree finishes")
    args = parser.parse_args()

    slot0_map = None
    if args.provider == "cloudflare":
        if not os.environ.get("CLOUDFLARE_ACCOUNT_ID") or not os.environ.get("CLOUDFLARE_API_TOKEN"):
            print("Missing CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN in .env / environment.", file=sys.stderr)
            sys.exit(1)
    elif args.provider == "pollinations":
        if not os.environ.get("POLLINATIONS_API_KEY"):
            print("Missing POLLINATIONS_API_KEY in .env / environment.", file=sys.stderr)
            sys.exit(1)
        slot0_map = fetch_slot0_urls()

    catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    pending = []
    for item in catalog:
        s2 = existing_slot_path(item["slug"], "slot2-weave.jpg")
        s3 = existing_slot_path(item["slug"], "slot3-drape.jpg")
        if not (s2 and s3):
            pending.append(item)

    if args.slug:
        pending = [it for it in pending if it["slug"] == args.slug]
    if args.limit > 0:
        pending = pending[: args.limit]

    print(f"Provider={args.provider} | Pending sarees={len(pending)} | Workers={args.workers}")
    if not pending:
        return

    done = 0
    failed = 0
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futs = {pool.submit(process_saree, item, args, slot0_map): item["slug"] for item in pending}
        for fut in as_completed(futs):
            slug = futs[fut]
            try:
                res = fut.result()
                if res is None:
                    continue
                done += 1
                print(f"[{done}/{len(pending)}] Completed {slug}", flush=True)
            except Exception as exc:
                failed += 1
                print(f"[FAIL] {slug}: {exc}", file=sys.stderr, flush=True)

    print(f"Finished: {done} succeeded, {failed} failed.")
    if args.sync and done > 0:
        subprocess.run(["node", str(ROOT / "scripts" / "sync-generated-angles.mjs")], cwd=str(ROOT), check=False)


if __name__ == "__main__":
    main()
