const fs = require('fs');
const content = fs.readFileSync('c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx', 'utf8');
const lines = content.split('\n');
console.log('Line count:', lines.length);
console.log('--- Last 5 lines ---');
for (let i = Math.max(0, lines.length - 5); i < lines.length; i++) {
    console.log(`Line ${i+1}: "${lines[i]}"`);
}
// Check for unterminated strings properly, handling ${} interpolation
let inSingleQuote = false;
let inDoubleQuote = false;
let inTemplate = false;
let inInterpolation = false; // inside ${} within template
let braceDepth = 0;
let escaped = false;

for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (let j = 0; j < line.length; j++) {
        const ch = line[j];
        if (escaped) {
            escaped = false;
            continue;
        }
        if (ch === '\\') {
            escaped = true;
            continue;
        }
        if (inSingleQuote) {
            if (ch === "'") inSingleQuote = false;
            continue;
        }
        if (inDoubleQuote) {
            if (ch === '"') inDoubleQuote = false;
            continue;
        }
        if (inTemplate) {
            if (inInterpolation) {
                if (ch === '{') braceDepth++;
                else if (ch === '}') {
                    braceDepth--;
                    if (braceDepth === 0) inInterpolation = false;
                }
                continue;
            }
            if (ch === '$' && line[j+1] === '{') {
                inInterpolation = true;
                braceDepth = 1;
                j++; // skip the {
                continue;
            }
            if (ch === '`') inTemplate = false;
            continue;
        }
        if (!inSingleQuote && !inDoubleQuote && !inTemplate && ch === "'") inSingleQuote = true;
        else if (!inSingleQuote && !inDoubleQuote && !inTemplate && ch === '"') inDoubleQuote = true;
        else if (!inSingleQuote && !inDoubleQuote && !inTemplate && ch === '`') inTemplate = true;
    }
    if (inSingleQuote || inDoubleQuote || inTemplate) {
        console.log(`Line ${i+1}: UNTERMINATED - s=${inSingleQuote} d=${inDoubleQuote} t=${inTemplate} interp=${inInterpolation}`);
    }
}
console.log('Final state: s=' + inSingleQuote + ' d=' + inDoubleQuote + ' t=' + inTemplate + ' interp=' + inInterpolation);
console.log('Done');