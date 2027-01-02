const fs = require('fs');
const content = fs.readFileSync('c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx', 'utf8');
const lines = content.split('\n');
// Check line 470 (1-indexed), index 469
const line = lines[469];
console.log('Line 470 length:', line.length);
for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    const code = line.charCodeAt(i);
    if (code > 127 || (code < 32 && code !== 9 && code !== 10 && code !== 13)) {
        console.log(`  Pos ${i}: U+${code.toString(16).toUpperCase().padStart(4, '0')} '${ch}'`);
    }
}
// Show characters around the backtick
const btPos = line.indexOf('`');
console.log('Backtick at position:', btPos);
if (btPos >= 0) {
    for (let i = Math.max(0, btPos - 5); i <= Math.min(line.length - 1, btPos + 5); i++) {
        const code = line.charCodeAt(i);
        console.log(`  Pos ${i}: U+${code.toString(16).toUpperCase().padStart(4, '0')} '${line[i]}'`);
    }
}