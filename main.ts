import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const [name] = readdirSync(inputDir);
const data = readFileSync(inputDir + '/' + name);

// Only the six ASCII bracket bytes and LF matter. Every other byte of the
// UTF-8 text (including continuation bytes, NUL, BOM and separator
// characters) is ignored, so a single byte scan is exact.
// A line is at most 1,000,000 bytes, so a fixed stack of that size never
// grows and deep nests (10,800 open at once) cost no call stack.
const stack = new Uint8Array(1000000);
let depth = 0;
const out: string[] = [];
let ok = true;

for (let i = 0; i < data.length; i++) {
  const b = data[i];
  if (b === 10) { // LF ends the line, and nothing else does
    out.push(ok && depth === 0 ? 'true\n' : 'false\n');
    depth = 0;
    ok = true;
  } else if (b === 40) stack[depth++] = 41; // ( expects )
  else if (b === 91) stack[depth++] = 93; // [ expects ]
  else if (b === 123) stack[depth++] = 125; // { expects }
  else if (b === 41 || b === 93 || b === 125) {
    if (depth === 0 || stack[--depth] !== b) ok = false;
  }
}
if (data.length > 0 && data[data.length - 1] !== 10) {
  out.push(ok && depth === 0 ? 'true\n' : 'false\n');
}

writeFileSync(outputDir + '/' + name.slice(0, -3) + '.out', out.join(''));
