/**
 * Reads the first *.in file from MAKEFUN_INPUT_DIR (default `/input`), counts
 * a-z words, and writes the top 10 as `word count` lines to <id>.out in
 * MAKEFUN_OUTPUT_DIR (default `/output`), sorted by count desc then word asc.
 */
const fs = require('node:fs');
const path = require('node:path');

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function countWords(data: Buffer): Map<string, number> {
  const counts = new Map<string, number>();
  let start = -1;
  const n = data.length;

  for (let i = 0; i <= n; i++) {
    const c = i < n ? data[i] : -1;
    const isLetter = c >= 97 && c <= 122; // a-z
    if (isLetter) {
      if (start === -1) start = i;
      continue;
    }
    if (start !== -1) {
      const word = data.subarray(start, i).toString('latin1');
      counts.set(word, (counts.get(word) || 0) + 1);
      start = -1;
    }
  }

  return counts;
}

const inputFiles = fs.readdirSync(inputDir).filter((f: string) => f.endsWith('.in')).sort();
if (inputFiles.length === 0) {
  throw new Error('No .in files found in ' + inputDir);
}

const inputFile = inputFiles[0];
if (typeof inputFile !== 'string' || !inputFile.endsWith('.in')) {
  throw new Error('Invalid input file selection');
}
const id = path.basename(inputFile, '.in');
const data: Buffer = fs.readFileSync(path.join(inputDir, inputFile));

const entries = Array.from(countWords(data).entries());
entries.sort((a, b) => (b[1] - a[1]) || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));

const topEntries = entries.slice(0, 10);
const out = topEntries.map(([word, count]) => `${word} ${count}`).join('\n') + (topEntries.length ? '\n' : '');

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, id + '.out'), out);
