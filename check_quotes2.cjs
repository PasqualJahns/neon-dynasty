const fs = require('fs');
const content = fs.readFileSync('c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx', 'utf8');
const lines = content.split('\n');

for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let inSingleQuote = false;
    let inDoubleQuote = false;
    let inTemplate = false;
    let escaped = false;
    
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
        if (inSingleQuote && ch === "'") inSingleQuote = false;
        else if (!inSingleQuote && !inDoubleQuote && !inTemplate && ch === "'") inSingleQuote = true;
        else if (inDoubleQuote && ch === '"') inDoubleQuote = false;
        else if (!inSingleQuote && !inDoubleQuote && !inTemplate && ch === '"') inDoubleQuote = true;
        else if (inTemplate && ch === '`') inTemplate = false;
        else if (!inSingleQuote && !inDoubleQuote && !inTemplate && ch === '`') inTemplate = true;
    }
    
    if (inSingleQuote || inDoubleQuote || inTemplate) {
        console.log(`Line ${i+1}: UNTERMINATED - inSingleQuote=${inSingleQuote} inDoubleQuote=${inDoubleQuote} inTemplate=${inTemplate}`);
        console.log(`  Content: ${line.substring(0, 100)}`);
    }
}
console.log('Done checking');