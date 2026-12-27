import { useGame } from '../context/GameContext';

export default function ReplicantHuntMenu() {
  const {
    gameState,
    activeReplicantHunt,
    replicantBountiesCollected,
    credits,
    createReplicantHunt,
    completeReplicantHunt,
  } = useGame();

  const hunt = activeReplicantHunt;
  const turnsLeft = hunt ? Math.max(0, hunt.deadline - (gameState.turn || 1)) : 0;

  return (
    <div className="menu-panel">
      <h3>Replicant-Jagd (Kopfgeld)</h3>
      <p className="bounties">Gesammelte Belohnungen: {(replicantBountiesCollected || 0).toLocaleString('de-DE')} CR</p>

      {hunt ? (
        <section className="hunt-active">
          <h4>Aktive Mission: {hunt.targetName}</h4>
          <p>Zielkolonie: {hunt.colonyId}</p>
          <p>Belohnung: {hunt.reward.toLocaleString('de-DE')} CR</p>
          <p>Verbleibende Turns: {turnsLeft}</p>
          <div className="btn-group">
            <button
              onClick={() => completeReplicantHunt(true)}
              className="btn btn-success"
            >
              Erfolgreich abgeschlossen
            </button>
            <button
              onClick={() => completeReplicantHunt(false)}
              className="btn btn-danger"
            >
              Mission abgebrochen
            </button>
          </div>
        </section>
      ) : (
        <div className="btn-group">
          <button
            onClick={() => createReplicantHunt()}
            className="btn"
            disabled={credits < 1000}
          >
            Neue Kopfgeld-Mission starten (1.000 CR)
          </button>
        </div>
      )}
      <p className="hint">Tipp: Nutze „Warte“, um Turns verstreichen zu lassen. Abgelaufene Missionen schlagen automatisch fehl.</p>
    </div>
  );
}