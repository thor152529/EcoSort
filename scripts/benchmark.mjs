import { performance } from 'node:perf_hooks';
import fs from 'node:fs';
import path from 'node:path';
import { WASTE_CATALOG, classifyWasteByMetadata, createDemoWasteAnalysis } from '../src/firebase/ai.ts';

console.log('=== EcoSort Classification & Bundle Benchmark ===');

const labeledQueries = [
  { file: 'pet_plastic_bottle_01.jpg', size: 184320, expectedCategory: 'plastic', expectedBin: 'Blue Bin' },
  { file: 'banana_peel_kitchen.png', size: 94200, expectedCategory: 'wet', expectedBin: 'Green Bin' },
  { file: 'food_scraps_compost.webp', size: 120400, expectedCategory: 'wet', expectedBin: 'Green Bin' },
  { file: 'cardboard_shipping_box.jpg', size: 245000, expectedCategory: 'dry', expectedBin: 'Blue Bin' },
  { file: 'old_smartphone_cracked.jpg', size: 312000, expectedCategory: 'e-waste', expectedBin: 'E-waste Collection' },
  { file: 'usb_charger_cable.png', size: 78100, expectedCategory: 'e-waste', expectedBin: 'E-waste Collection' },
  { file: 'aluminium_soda_can.jpg', size: 112000, expectedCategory: 'dry', expectedBin: 'Blue Bin' },
  { file: 'glass_jam_jar.png', size: 158000, expectedCategory: 'dry', expectedBin: 'Blue Bin' },
];

let exactMatches = 0;
for (const q of labeledQueries) {
  const pred = classifyWasteByMetadata(q.file, q.size);
  const ok = pred.category === q.expectedCategory && pred.bin === q.expectedBin;
  if (ok) exactMatches += 1;
  console.log(`[SAMPLE] ${q.file} -> ${pred.item} (${pred.category}, ${pred.bin}, +${pred.points} pts)`);
}
console.log(`[EVAL] Labeled metadata suite accuracy: ${exactMatches}/${labeledQueries.length} (${((exactMatches / labeledQueries.length) * 100).toFixed(1)}%)`);

// Throughput benchmark over 20,000 classifications
const N = 20_000;
const tStart = performance.now();
const dist = new Map();
for (let i = 0; i < N; i++) {
  const item = i % 2 === 0
    ? classifyWasteByMetadata(labeledQueries[i % labeledQueries.length].file, i * 13)
    : createDemoWasteAnalysis(`IMG_${i}.jpg:${i * 17}`);
  dist.set(item.category, (dist.get(item.category) || 0) + 1);
}
const elapsedMs = performance.now() - tStart;
console.log(
  `[BENCH] Classifier throughput (${N} items): ${elapsedMs.toFixed(2)} ms (${((N / elapsedMs) * 1000).toFixed(0)} items/s)`
);
console.log('[BENCH] Category distribution:', Object.fromEntries(dist));
console.log(`[INFO] Catalog items: ${WASTE_CATALOG.length}`);

const distDir = path.resolve(import.meta.dirname, '../dist/assets');
if (fs.existsSync(distDir)) {
  const files = fs.readdirSync(distDir);
  const totalBytes = files.reduce((sum, f) => sum + fs.statSync(path.join(distDir, f)).size, 0);
  console.log(`[BUILD] dist/assets files=${files.length}, totalSizeKB=${(totalBytes / 1024).toFixed(1)} KB`);
}
