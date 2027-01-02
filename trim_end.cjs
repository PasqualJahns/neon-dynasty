const fs = require('fs');
let c = fs.readFileSync('c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx', 'utf8');
// Remove trailing whitespace and extra blank lines
c = c.replace(/\n\s*\n\s*$/, '\n');
fs.writeFileSync('c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx', c, 'utf8');
console.log('Trimmed end');