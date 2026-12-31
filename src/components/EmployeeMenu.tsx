import { sound } from '../utils/soundEngine';
import { useGame } from '../context/GameContext';
import { EMPLOYEE_TEMPLATES } from '../data/employees';
import type { EmployeeRole } from '../types/state';

const ROLE_LABELS: Record<EmployeeRole, string> = {
  trader: 'Händler',
  spy: 'Spion',
  smuggler: 'Schmuggler',
  bodyguard: 'Bodyguard',
  technician: 'Techniker',
};

export default function EmployeeMenu({
  setActiveBuilding,
}: {
  setActiveBuilding: (id: string | null) => void;
}) {
  const {
    hireEmployee,
    fireEmployee,
    credits,
    employees = [],
    employeeSlots,
    employeeReplicantStatus,
  } = useGame();

  const totalWages = employees.reduce((sum: number, e: { wagePerTurn: number }) => sum + e.wagePerTurn, 0);
  const canHire = employees.length < (employeeSlots || 0);

  const handleHire = (role: EmployeeRole) => {
    const cost = EMPLOYEE_TEMPLATES[role].hireCost;
    if (!canHire || credits < cost) {
      sound.playError();
      return;
    }
    sound.playTrade('buy');
    hireEmployee(role);
  };

  const handleFire = (id: string) => {
    sound.playTrade('sell');
    fireEmployee(id);
  };

  return (
    <div className="relative rounded-xl overflow-hidden shadow-lg border border-cyan-500/30 space-y-0">
      <div className="relative z-10 p-3 md:p-4 text-[#d8e2ef] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h2 className="text-base md:text-lg font-black tracking-widest text-cyan-400 drop-shadow-md uppercase italic">
            Syndikat · Mitarbeiter
          </h2>
          <button
            onClick={() => setActiveBuilding(null)}
            className="text-xs font-bold text-slate-400 underline decoration-cyan-500/40 hover:text-cyan-300 transition-colors"
          >
            ← Zurück zur Kolonie
          </button>
        </div>
        <p className="text-[10px] text-slate-500 font-mono tracking-wider">
          Neon Dynasty » Syndikat-Hauptquartier » Personal
        </p>

        {/* Mitarbeiter-Liste */}
        <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
          <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
            Angestellte ({employees.length} / {employeeSlots})
          </h3>
          {employees.length === 0 ? (
            <p className="text-[10px] text-slate-500 text-center py-4">Keine Mitarbeiter angestellt.</p>
          ) : (
            <div className="space-y-2">
              {employees.map((emp: { id: string; name: string; role: string; wagePerTurn: number; discretion: number; combat: number; trade: number; tech: number }) => {
                const status = employeeReplicantStatus?.[emp.id];
                const statusLabel = status === 'human' ? 'Menschlich' : status === 'replicant' ? 'REPLICANT' : 'Ungetestet';
                const statusColor = status === 'human' ? 'text-emerald-400' : status === 'replicant' ? 'text-rose-400' : 'text-slate-400';
                return (
                  <div key={emp.id} className="flex items-center justify-between bg-slate-950/50 rounded p-2 border border-slate-800/50">
                    <div>
                      <div className="text-sm font-bold text-slate-200">{emp.name}</div>
                      <div className="text-[10px] text-slate-400">
                        {ROLE_LABELS[emp.role as EmployeeRole]} · Gehalt: {emp.wagePerTurn.toLocaleString('de-DE')} CR/Monat
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        Diskretion {emp.discretion} · Kampf {emp.combat} · Handel {emp.trade} · Technik {emp.tech}
                      </div>
                      <div className={`text-[10px] font-bold mt-0.5 ${statusColor}`}>Voight-Kampff: {statusLabel}</div>
                    </div>
                    <button
                      onClick={() => handleFire(emp.id)}
                      className="text-xs font-bold text-amber-400 hover:text-amber-300 underline decoration-amber-500/40 transition-colors"
                    >
                      Entlassen
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Neue Mitarbeiter einstellen */}
        <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
          <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
            Neue Mitarbeiter einstellen
          </h3>
          <p className="text-[10px] text-slate-500 mb-3">
            Kosten sind Einmalkosten. Gehalt wird pro Turn abgezogen.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {(Object.keys(EMPLOYEE_TEMPLATES) as EmployeeRole[]).map((role) => {
              const t = EMPLOYEE_TEMPLATES[role];
              const disabled = !canHire || credits < t.hireCost;
              return (
                <button
                  key={role}
                  onClick={() => handleHire(role)}
                  disabled={disabled}
                  className={`w-full flex flex-col items-center p-2 rounded border transition-all ${
                    disabled
                      ? 'bg-slate-900/30 border-slate-700/30 text-slate-500 cursor-not-allowed'
                      : 'bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer'
                  }`}
                >
                  <div className="text-xs font-bold mb-1">{ROLE_LABELS[role]}</div>
                  <div className="text-[10px] text-slate-400 mb-1">{t.hireCost.toLocaleString('de-DE')} CR</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{t.wagePerTurn.toLocaleString('de-DE')} CR/Monat</div>
                </button>
              );
            })}
          </div>
          {!canHire && (
            <p className="text-[10px] text-amber-400 mt-2 text-center">
              Maximale Mitarbeiter-Anzahl erreicht ({employeeSlots}).
            </p>
          )}
        </div>

        {/* Kosten-Übersicht */}
        <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
          <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
            Lohn-Übersicht
          </h3>
          <div className="flex justify-between text-[10px] text-slate-400 mb-1">
            <span>Gesamte Löhne pro Turn:</span>
            <span className="font-mono text-amber-400">{totalWages.toLocaleString('de-DE')} CR</span>
          </div>
          <div className="flex justify-between text-[10px] text-slate-400">
            <span>Verfügbare Credits:</span>
            <span className="font-mono text-slate-200">{credits.toLocaleString('de-DE')} CR</span>
          </div>
        </div>

        <p className="mt-2 text-[10px] text-slate-500 font-mono tracking-wider text-center">
          Neon Dynasty » Syndikat » Personal
        </p>
      </div>
    </div>
  );
}