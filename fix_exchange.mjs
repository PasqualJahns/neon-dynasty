import fs from 'fs';
const path = 'c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx';
let content = fs.readFileSync(path, 'utf8');

const exchangeStart = "{isInColony && activeBuilding === 'exchange' && (";
const exchangeEnd = "          )}\n\n          {isInColony && activeBuilding === 'depot' && (";

const esi = content.indexOf(exchangeStart);
const eei = content.indexOf(exchangeEnd, esi);

if (esi === -1 || eei === -1) {
  console.log('Exchange-Depot Block nicht gefunden');
  console.log('esi:', esi, 'eei:', eei);
  process.exit(1);
}

const newExchange = `{isInColony && activeBuilding === 'exchange' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="text-lg font-semibold text-cyan-300">Handelsbörse: {currentColony.name}</h2>
                <button onClick={() => setActiveBuilding(null)} className="text-xs text-slate-400 hover:text-cyan-400 underline">← Zurück zu {currentColony.name}</button>
              </div>
              <p className="text-xs text-slate-400 mb-4">{currentColony.desc}</p>
              <div className="space-y-2">
                {GOODS.map((good) => {
                  const price = getPrice(currentColony, good);
                  const marketPressure = market[currentColony.id]?.[good.id] || 0;
                  const owned = cargo[good.id] || 0;
                  return (
                    <div key={good.id} className="flex flex-wrap items-center justify-between bg-slate-950/90 p-3 rounded-lg border border-slate-800 gap-2">
                      <div>
                        <div className="font-medium text-slate-200">{good.name}</div>
                        <div className="text-xs text-slate-400">
                          Preis: <span className="text-emerald-400 font-mono">{price} CR</span> · Bestand:{' '}
                          <span className="text-cyan-300 font-mono">{owned}</span>
                        </div>
                        {marketPressure !== 0 && (
                          <div className={\`text-[10px] \${marketPressure > 0 ? 'text-rose-400' : 'text-emerald-400'} font-mono mt-0.5\`}>
                            {marketPressure > 0 ? '↑ Knapp' : '↓ Überschuss'} ({\Math.abs(Math.round(marketPressure * 100))}%)
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleBuy(good, 1)} className="px-3 py-1 bg-emerald-600/20 border border-emerald-500/50 text-emerald-300 rounded text-xs hover:bg-emerald-600/30">+1 Kaufen</button>
                        <button onClick={() => handleBuy(good, 5)} className="px-3 py-1 bg-emerald-600/20 border border-emerald-500/50 text-emerald-300 rounded text-xs hover:bg-emerald-600/30">+5</button>
                        <button onClick={() => handleSell(good, 1)} className="px-3 py-1 bg-amber-600/20 border border-amber-500/50 text-amber-300 rounded text-xs hover:bg-amber-600/30">-1 Verkaufen</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}`;

content = content.substring(0, esi) + newExchange + content.substring(eei);

fs.writeFileSync(path, content, 'utf8');
console.log('Exchange-View neu geschrieben');