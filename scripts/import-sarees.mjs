import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { createClient } from '@supabase/supabase-js';

const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');
const publishOnline = args.includes('--publish');
const manifestArg = args.find((a) => !a.startsWith('--')) || 'raw-sarees/pilot-5.json';
const manifestPath = path.resolve(process.cwd(), manifestArg);

if (!fs.existsSync(manifestPath)) {
  console.error(`Manifest not found: ${manifestPath}`);
  process.exit(1);
}

const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
const serviceKey = (process.env.SUPABASE_SERVICE_KEY || '').trim();
const hasValidServiceKey =
  Boolean(serviceKey) &&
  !serviceKey.includes('your-supabase-service-role-key') &&
  !serviceKey.includes('MY_');

if (!isDryRun && (!supabaseUrl || !hasValidServiceKey)) {
  console.error(
    'Missing valid SUPABASE_SERVICE_KEY in .env (required to bypass RLS for batch Storage upload + DB insert).\n' +
    'Add SUPABASE_SERVICE_KEY to .env and re-run, or pass --dry-run to validate local files and payloads.'
  );
  process.exit(1);
}

const supabase = !isDryRun ? createClient(supabaseUrl, serviceKey) : null;

/**
 * Resize/compress a list of images on Windows to max 1200px JPEG (quality 85)
 * in a single PowerShell process, matching AdminConsoleView.tsx's compressImage().
 */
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

function osTmp() {
  return process.env.TMPDIR || '/tmp';
}

async function run() {
  const items = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  console.log(`Loaded ${items.length} saree(s) from ${manifestArg}${isDryRun ? ' [DRY RUN]' : ''}`);

  let existingNames = new Set();
  if (!isDryRun) {
    const { data: existing, error } = await supabase.from('sarees').select('name');
    if (error) throw error;
    existingNames = new Set((existing || []).map((r) => r.name.trim().toLowerCase()));
  }

  const toProcess = [];
  for (const item of items) {
    const missing = (item.source_images || []).filter((p) => !fs.existsSync(path.resolve(process.cwd(), p)));
    if (missing.length > 0) {
      throw new Error(`Missing image files for ${item.slug}: ${missing.join(', ')}`);
    }
    if (!isDryRun && existingNames.has(item.name.trim().toLowerCase())) {
      console.log(`Skipping "${item.name}" — already exists in public.sarees.`);
      continue;
    }
    toProcess.push(item);
  }

  const tmpDir = path.join(process.env.TEMP || osTmp(), `bzh-sarees-${Date.now()}`);
  const allAbsInputs = [];
  for (const item of toProcess) {
    for (const p of item.source_images) {
      allAbsInputs.push(path.resolve(process.cwd(), p));
    }
  }

  console.log(`Compressing ${allAbsInputs.length} image(s) for ${toProcess.length} saree(s)...`);
  const compressedMap = compressBatchToJpeg([...new Set(allAbsInputs)], tmpDir);

  let insertedCount = 0;
  try {
    const CONCURRENCY = 5;
    for (let i = 0; i < toProcess.length; i += CONCURRENCY) {
      const chunk = toProcess.slice(i, i + CONCURRENCY);
      await Promise.all(
        chunk.map(async (item) => {
          const uploadedUrls = [];
          for (let idx = 0; idx < item.source_images.length; idx++) {
            const absImg = path.resolve(process.cwd(), item.source_images[idx]);
            const compressedPath = compressedMap.get(absImg) || absImg;
            const jpegBuf = fs.readFileSync(compressedPath);
            const kb = Math.round(jpegBuf.length / 1024);

            if (isDryRun) {
              uploadedUrls.push(`https://example.invalid/sarees/${item.slug}-slot${idx}.jpg`);
              console.log(`  [dry-run] ${item.slug} slot ${idx} (${kb} KB)`);
              continue;
            }

            const storagePath = `sarees/${item.slug}-slot${idx}-${Date.now()}.jpg`;
            const { error: uploadErr } = await supabase.storage
              .from('saree-images')
              .upload(storagePath, jpegBuf, {
                cacheControl: '31536000',
                upsert: false,
                contentType: 'image/jpeg',
              });

            if (uploadErr) {
              throw new Error(`Storage upload failed for ${storagePath}: ${uploadErr.message}`);
            }

            const { data: pub } = supabase.storage.from('saree-images').getPublicUrl(storagePath);
            uploadedUrls.push(pub.publicUrl);
          }

          const dbPayload = {
            name: item.name,
            price: Number(item.price),
            original_price: item.original_price != null ? Number(item.original_price) : null,
            rating: 4.9,
            reviews_count: 0,
            images: uploadedUrls,
            collection_id: item.collection_id || null,
            colors: item.colors || [],
            zari_type: item.zari_type === 'Pure Gold Zari' || !item.zari_type ? 'Gold Zari' : item.zari_type,
            weaving_technique: item.weaving_technique || 'Kadwa Weave',
            material: item.material || '100% Pure Mulberry Katan Silk',
            artisan_id: item.artisan_id || null,
            description: item.description,
            drape_recommendation: item.drape_recommendation || null,
            is_bestseller: Boolean(item.is_bestseller),
            is_featured: Boolean(item.is_featured),
            is_new: Boolean(item.is_new ?? false),
            is_active: true,
            stock_quantity: Number(item.stock_quantity ?? 1),
            spec_length: item.spec_length || '5.5 Meters',
            spec_width: item.spec_width || '45 Inches',
            spec_blouse: item.spec_blouse || '80 cm unstitched',
            spec_wash_care: item.spec_wash_care || 'Strictly Dry Clean Only',
            spec_origin: item.spec_origin || 'Varanasi, Uttar Pradesh, India',
            sell_online: publishOnline ? true : Boolean(item.sell_online),
          };

          if (isDryRun) {
            console.log(`  [dry-run] Validated "${dbPayload.name}" (₹${dbPayload.price})`);
          } else {
            const { data: inserted, error: insertErr } = await supabase
              .from('sarees')
              .insert(dbPayload)
              .select('id, name')
              .single();
            if (insertErr) {
              throw new Error(`DB insert failed for "${item.name}": ${insertErr.message}`);
            }
            insertedCount++;
            console.log(`[${insertedCount}/${toProcess.length}] Inserted ${inserted.name} (${inserted.id})`);
          }
        })
      );
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  console.log(`\nDone! Processed ${toProcess.length} saree(s).`);
}

run().catch((err) => {
  console.error('\nImport failed:', err.message);
  process.exit(1);
});
