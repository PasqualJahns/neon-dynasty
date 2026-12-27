import { useGame } from '../context/GameContext';
import { getUntestedEmployees, getDetectedReplicants, VOIGHT_KAMPFF_COST } from '../services/voightKampffActions';

export default function VoightKampffMenu() {
  const {
    employees,
    employeeReplicantStatus,
    credits,
    voightKampffTest,
    addLog,
  } = useGame();

  const untested = getUntestedEmployees(employees, employeeReplicantStatus || {});
  const replicants = getDetectedReplicants(employees, employeeReplicantStatus || {});
  const canAfford = (credits || 0) >= VOIGHT_KAMPFF_COST;

  if (!employees || employees.length === 0) {
    return (
      <div className="menu-panel">
        <h3>Voight-Kampff-Test</h3>
        <p>Keine Mitarbeiter eingestellt. Stelle zuerst Mitarbeiter im Syndikat-Menü ein.</p>
      </div>
    );
  }

  return (
    <div className="menu-panel">
      <h3>Voight-Kampff-Test</h3>
      <p className="cost">Kosten pro Test: {VOIGHT_KAMPFF_COST.toLocaleString('de-DE')} CR</p>
      <p className="credits">Verfügbar: {(credits || 0).toLocaleString('de-DE')} CR</p>

      {untested.length > 0 && (
        <section>
          <h4>Noch nicht getestet ({untested.length})</h4>
          <ul>
            {untested.map((emp) => (
              <li key={emp.id} className="employee-row">
                <span>{emp.name}</span>
                <span className="role">({emp.role})</span>
                <span className="attr">Diskretion: {emp.discretion}</span>
                <button
                  disabled={!canAfford}
                  onClick={() => voightKampffTest(emp.id)}
                  className={!canAfford ? 'btn-disabled' : 'btn'}
                >
                  Testen
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {replicants.length > 0 && (
        <section className="replicant-alert">
          <h4>⚠️ Enttarnte Replicants</h4>
          <ul>
            {replicants.map((emp) => (
              <li key={emp.id} className="employee-row replicant">
                <span>{emp.name}</span>
                <span className="badge">REPLICANT</span>
                <button onClick={() => addLog(`${emp.name} wurde als Replicant identifiziert.`)} className="btn">
                                              Hinweis protokollieren
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {untested.length === 0 && replicants.length === 0 && (
        <p>Alle Mitarbeiter wurden getestet.</p>
      )}
    </div>
  );
}