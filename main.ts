/**
 * Reads the first *.in file from MAKEFUN_INPUT_DIR (default `/input`), counts
 * a-z words, and writes the top 10 as `word count` lines to <id>.out in
 * MAKEFUN_OUTPUT_DIR (default `/output`), sorted by count desc then word asc.
 */
// Word frequency counter for make.fun
const fs = require('node:fs');
const path = require('node:path');

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const files = fs.readdirSync(inputDir).filter((f: string) => f.endsWith('.in'));
const inputFile = files[0];
const id = inputFile.slice(0, -3);
const data = fs.readFileSync(path.join(inputDir, inputFile));

const counts = new Map<string, number>();
let start = -1;
const n = data.length;
for (let i = 0; i <= n; i++) {
  const c = i < n ? data[i] : 0; // 0 is separator
  const isLetter = c >= 97 && c <= 122; // a-z
  if (isLetter) {
    if (start === -1) start = i;
  } else {
    if (start !== -1) {
      const word = data.toString('latin1', start, i);
      const prev = counts.get(word);
      counts.set(word, prev === undefined ? 1 : prev + 1);
      start = -1;
    }
  }
}

const entries = Array.from(counts);
entries.sort((a: [string, number], b: [string, number]) => {
  if (b[1] !== a[1]) return b[1] - a[1];
  return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0;
});

const top = entries.slice(0, 10);
let out = '';
for (const [w, c] of top) {
  out += w + ' ' + c + '\n';
}

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, id + '.out'), out);