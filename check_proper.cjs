const fs = require('fs');
const content = fs.readFileSync('c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx', 'utf8');
const lines = content.split('\n');

// States: NORMAL, IN_SINGLE_QUOTE, IN_DOUBLE_QUOTE, IN_TEMPLATE
// When IN_TEMPLATE and we see ${, we enter IN_INTERPOLATION with a brace depth
let state = 'NORMAL';
let templateStartLine = 0;
let interpolationDepth = 0;

for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (let j = 0; j < line.length; j++) {
        const ch = line[j];
        
        if (state === 'IN_SINGLE_QUOTE') {
            if (ch === "'") state = 'NORMAL';
            continue;
        }
        if (state === 'IN_DOUBLE_QUOTE') {
            if (ch === '"') state = 'NORMAL';
            continue;
        }
        if (state === 'IN_TEMPLATE') {
            if (interpolationDepth > 0) {
                if (ch === '{') interpolationDepth++;
                else if (ch === '}') interpolationDepth--;
                continue;
            }
            if (ch === '$' && j + 1 < line.length && line[j + 1] === '{') {
                interpolationDepth = 1;
                j++; // skip {
                continue;
            }
            if (ch === '`') {
                state = 'NORMAL';
                continue;
            }
            continue;
        }
        
        // NORMAL state
        if (ch === "'") { state = 'IN_SINGLE_QUOTE'; continue; }
        if (ch === '"') { state = 'IN_DOUBLE_QUOTE'; continue; }
        if (ch === '`') { state = 'IN_TEMPLATE'; templateStartLine = i + 1; continue; }
    }
    
    if (state !== 'NORMAL') {
        console.log(`Line ${i+1}: STATE=${state} (template started at line ${templateStartLine})`);
    }
}

console.log('Final state: ' + state);
if (state === 'IN_TEMPLATE') {
    console.log('UNTERMINATED TEMPLATE STARTED AT LINE ' + templateStartLine);
}
console.log('Done');