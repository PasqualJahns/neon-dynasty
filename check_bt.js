const fs = require('fs');
const BT = String.fromCharCode(96);
const files = fs.readdirSync('src/components', {withFileTypes: true})
  .filter(e => e.isFile() && e.name.endsWith('.tsx'))
  .map(e => 'src/components/' + e.name);
for (const f of files) {
  const data = fs.readFileSync(f, 'utf8');
  const btCount = (data.split(BT).length - 1);
  if (btCount > 0) {
    console.log(f, 'has', btCount, 'backticks');
  }
}