// Entry program for the make.fun GoBull quote-post bounty (Node 22, standard library only).
// The entry itself is the public X quote post named in POST.json. This program validates
// that POST.json names an X status URL, then copies it to the output directory, where
// the gate reads it and scores the post's public engagement (likes + reposts + quotes).
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for
// /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POST_URL_PATTERN = /^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;

function readPostUrl(dir: string): string {
  const raw = readFileSync(join(dir, 'POST.json'), 'utf8');
  const parsed = JSON.parse(raw) as { url?: unknown };
  if (typeof parsed.url !== 'string' || !POST_URL_PATTERN.test(parsed.url)) {
    throw new Error('POST.json must hold {"url": "https://x.com/<handle>/status/<id>"}');
  }
  return parsed.url;
}

function main(): void {
  const url = readPostUrl(BOT_DIR);
  mkdirSync(OUTPUT_DIR, { recursive: true });
  copyFileSync(join(BOT_DIR, 'POST.json'), join(OUTPUT_DIR, 'POST.json'));
  const copied = readPostUrl(OUTPUT_DIR);
  if (copied !== url) {
    throw new Error(`copied POST.json names ${copied}, expected ${url}`);
  }
  console.log(`entry post: ${url}`);
}

try {
  main();
} catch (err) {
  console.error(`entry failed: ${(err as Error).message}`);
  process.exit(1);
}
