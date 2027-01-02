import fs from 'fs';
const files = [
  'src/components/submenus/HabitationMenu.tsx',
  'src/components/submenus/DepotSubmenu.tsx',
  'src/components/submenus/GroundMenu.tsx',
  'src/components/submenus/OfficeSubmenu.tsx',
  'src/components/submenus/FleetMenu.tsx',
  'src/components/submenus/AtmosphericMenu.tsx',
];
for (const f of files) {
  const data = fs.readFileSync(f, 'utf8');
  const lines = data.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let inTpl = false;
    let exprCount = 0;
    let startPos = -1;
    for (let j = 0; j < line.length; j++) {
      if (line[j] === '`') {
        if (!inTpl) {
          inTpl = true;
          exprCount = 0;
          startPos = j;
        } else {
          inTpl = false;
          if (exprCount > 1) {
            console.log(f, 'line', i + 1, ':', exprCount, 'expressions:', line.substring(startPos, j + 1));
          }
        }
      }
      if (inTpl && line[j] === '$' && line[j + 1] === '{') {
        exprCount++;
        j++;
      }
    }
  }
}