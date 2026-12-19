import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { createClient } from '@supabase/supabase-js';

const watchMode = process.argv.includes('--watch');
const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
const serviceKey = (process.env.SUPABASE_SERVICE_KEY || '').trim();

if (!supabaseUrl || !serviceKey || serviceKey.includes('your-supabase-service-role-key')) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_KEY in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey);
const catalogPath = path.resolve(process.cwd(), 'raw-sarees/catalog-198.json');
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));

function compressBatchToJpeg(inputPaths, outDir) {
  if (inputPaths.length === 0) return new Map();
  const resultMap = new Map();

  if (process.platform !== 'win32') {
    for (const p of inputPaths) resultMap.set(p, p);
    return resultMap;
  }

  fs.mkdirSync(outDir, { recursive: true });
  const pairs = inputPaths.map((inPath, i) => {
    const outPath = path.join(outDir, `img-${i}.jpg`);
    resultMap.set(inPath, outPath);
    return { inPath, outPath };
  });

  const jobFile = path.join(outDir, 'jobs.json');
  fs.writeFileSync(jobFile, JSON.stringify(pairs), 'utf8');

  const psScript = `
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 85L)
$jobs = Get-Content -Raw -Encoding UTF8 $env:AA_JOBS | ConvertFrom-Json
$maxPx = 1200
foreach ($j in $jobs) {
  $bytes = [System.IO.File]::ReadAllBytes($j.inPath)
  $isWebp = ($bytes.Length -ge 12 -and $bytes[0] -eq 0x52 -and $bytes[1] -eq 0x49 -and $bytes[2] -eq 0x46 -and $bytes[3] -eq 0x46 -and $bytes[8] -eq 0x57 -and $bytes[9] -eq 0x45 -and $bytes[10] -eq 0x42 -and $bytes[11] -eq 0x50)
  if ($isWebp) {
    [System.IO.File]::Copy($j.inPath, $j.outPath, $true)
    continue
  }
  $img = [System.Drawing.Image]::FromFile($j.inPath)
  $w = $img.Width
  $h = $img.Height
  if ($w -gt $maxPx -or $h -gt $maxPx) {
    if ($w -gt $h) {
      $h = [int][Math]::Round(($h / $w) * $maxPx)
      $w = $maxPx
    } else {
      $w = [int][Math]::Round(($w / $h) * $maxPx)
      $h = $maxPx
    }
  }
  $bmp = New-Object System.Drawing.Bitmap($w, $h)
  $gfx = [System.Drawing.Graphics]::FromImage($bmp)
  $gfx.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $gfx.DrawImage($img, 0, 0, $w, $h)
  $bmp.Save($j.outPath, $codec, $encParams)
  $gfx.Dispose()
  $bmp.Dispose()
  $img.Dispose()
}
`;
  execFileSync('powershell', ['-NoProfile', '-Command', psScript], {
    stdio: 'pipe',
    env: { ...process.env, AA_JOBS: jobFile },
  });

  return resultMap;
}

function isReadyFile(filePath) {
  if (!fs.existsSync(filePath)) return false;
  const st = fs.statSync(filePath);
  return st.size > 10000 && Date.now() - st.mtimeMs > 1500;
}

function resolveReadySlot(slug, filename) {
  for (const base of [
    path.resolve(process.cwd(), 'generated-sarees', slug),
    path.resolve(process.cwd(), 'generated-sarees', '_pending', slug),
  ]) {
    try {
      const candidate = path.join(base, filename);
      if (isReadyFile(candidate)) return candidate;
    } catch {
      // Ignore DELETE_PENDING / inaccessible directory handles on Windows
    }
  }
  return null;
}

async function syncOnce() {
  const { data: rows, error } = await supabase
    .from('sarees')
    .select('id, name, images');
  if (error) throw error;

  const byName = new Map((rows || []).map((r) => [r.name.trim().toLowerCase(), r]));
  const ready = [];

  for (const item of catalog) {
    const row = byName.get(item.name.trim().toLowerCase());
    if (!row) continue;
    const currentImages = Array.isArray(row.images) ? row.images : [];
    if (currentImages.length >= 3) continue;

    const s2 = resolveReadySlot(item.slug, 'slot2-weave.jpg');
    const s3 = resolveReadySlot(item.slug, 'slot3-drape.jpg');
    const targetLen = 1 + (s2 ? 1 : 0) + (s3 ? 1 : 0);
    if (targetLen > currentImages.length && (s2 || s3)) {
      ready.push({ item, row, currentImages, s2, s3 });
    }
  }

  if (ready.length === 0) {
    return { synced: 0, remaining: catalog.filter((it) => (byName.get(it.name.trim().toLowerCase())?.images?.length || 0) < 3).length };
  }

  const tmpDir = path.join(process.env.TEMP || '/tmp', `bzh-sync-${Date.now()}`);
  const inputs = [];
  for (const r of ready) {
    if (r.s2) inputs.push(r.s2);
    if (r.s3) inputs.push(r.s3);
  }

  const compressedMap = compressBatchToJpeg(inputs, tmpDir);
  let synced = 0;

  try {
    const CONCURRENCY = 4;
    for (let i = 0; i < ready.length; i += CONCURRENCY) {
      const chunk = ready.slice(i, i + CONCURRENCY);
      await Promise.all(
        chunk.map(async ({ item, row, currentImages, s2, s3 }) => {
          const slotsToUpload = [];
          if (s2 && currentImages.length < 2) slotsToUpload.push([1, s2]);
          if (s3 && currentImages.length < 3) slotsToUpload.push([2, s3]);
          if (slotsToUpload.length === 0) return;

          const uploaded = [];
          for (const [idx, absPath] of slotsToUpload) {
            const cPath = compressedMap.get(absPath) || absPath;
            const buf = fs.readFileSync(cPath);
            const isWebp = buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
            const ext = isWebp ? 'webp' : 'jpg';
            const contentType = isWebp ? 'image/webp' : 'image/jpeg';
            const storagePath = `sarees/${item.slug}-slot${idx}-${Date.now()}.${ext}`;
            const { error: upErr } = await supabase.storage
              .from('saree-images')
              .upload(storagePath, buf, {
                cacheControl: '31536000',
                upsert: false,
                contentType,
              });
            if (upErr) throw new Error(`Upload failed for ${storagePath}: ${upErr.message}`);
            const { data: pub } = supabase.storage.from('saree-images').getPublicUrl(storagePath);
            uploaded.push(pub.publicUrl);
          }

          const updatedImages = [...currentImages, ...uploaded];
          const { error: updErr } = await supabase
            .from('sarees')
            .update({ images: updatedImages })
            .eq('id', row.id);
          if (updErr) throw new Error(`DB update failed for ${row.name}: ${updErr.message}`);
          synced++;
          console.log(`[SYNCED] ${item.name} -> ${updatedImages.length} images`);
        })
      );
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  const remaining = catalog.filter((it) => {
    const r = byName.get(it.name.trim().toLowerCase());
    return !r || (r.images?.length || 0) < 3;
  }).length - synced;

  return { synced, remaining: Math.max(0, remaining) };
}

async function main() {
  if (!watchMode) {
    const res = await syncOnce();
    console.log('Sync complete:', res);
    return;
  }

  console.log('Watching generated-sarees/ and streaming new angles to Supabase every 15s...');
  while (true) {
    try {
      const res = await syncOnce();
      if (res.synced > 0) {
        console.log(`Batch synced ${res.synced} saree(s); ${res.remaining} remaining.`);
      }
      if (res.remaining === 0) {
        console.log('All 198 sarees now have 3 images in Supabase! Exiting watcher.');
        break;
      }
    } catch (err) {
      console.error('Sync cycle error:', err.message);
    }
    await new Promise((r) => setTimeout(r, 15000));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
