import type { NoirEvent } from '../types/game';

interface EventPanelProps {
  event: NoirEvent;
  onRespond: (choiceIndex: number) => void;
  onClose: () => void;
}

export function EventPanel({ event, onRespond, onClose }: EventPanelProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-sm">
      <div className="bg-slate-900 border border-rose-500/50 rounded-xl p-6 shadow-2xl shadow-rose-900/20 max-w-md w-full m-4">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-lg font-black text-rose-400 uppercase tracking-wider">{event.title}</h3>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-200 transition"
            title="Event schließen"
          >
            ✕
          </button>
        </div>
        <p className="text-slate-300 mb-6 leading-relaxed">{event.text}</p>
        <div className="space-y-3">
          {event.choices.map((choice, index) => {
            const isRisk = choice.risk ? ' (Risiko)' : '';
            const cost = choice.creditDelta !== undefined ? ` ${choice.creditDelta > 0 ? '+' : ''}${choice.creditDelta} CR` : '';
            return (
              <button
                key={index}
                onClick={() => onRespond(index)}
                className={`w-full py-3 px-4 rounded-lg border text-left font-bold text-sm uppercase tracking-wider transition-all shadow-lg ${
                  choice.risk
                    ? 'bg-rose-950/40 border-rose-500/50 text-rose-300 hover:bg-rose-900/60 hover:border-rose-400'
                    : choice.creditDelta !== undefined && choice.creditDelta < 0
                      ? 'bg-slate-800/50 border-slate-600 text-slate-300 hover:bg-slate-700'
                      : 'bg-cyan-950/30 border-cyan-500/50 text-cyan-300 hover:bg-cyan-900/60 hover:border-cyan-400'
                }`}
              >
                {choice.label}{isRisk}
                {cost}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}