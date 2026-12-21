import { Card } from "../../components/ui";
import { REQUIREMENTS, type CoverageStatus } from "../../domain/requirements";

const ORDER: readonly CoverageStatus[] = ["Demonstrated", "Represented only", "Cannot be shown in a prototype", "Phase 2, not built"];
const CLASS: Record<CoverageStatus, string> = {
  "Demonstrated": "st-demo", "Represented only": "st-rep", "Cannot be shown in a prototype": "st-no", "Phase 2, not built": "st-p2",
};

/** Generated from src/domain/requirements.ts, the same source as docs/requirements-coverage.md. */
export function Coverage() {
  return (
    <>
      <Card title="Summary">
        <ul className="counts">
          {ORDER.map((st) => (
            <li key={st}><span className={`status ${CLASS[st]}`}>{st}</span> {REQUIREMENTS.filter((r) => r.status === st).length}</li>
          ))}
        </ul>
        <p className="hint">
          Demonstrated means the behaviour can be seen in this prototype and at least one passing automated test checks it.
          Test names are listed so they can be found in the code.
        </p>
      </Card>
      <Card title="R1 to R19">
        <div className="tablewrap">
          <table className="dense">
            <thead>
              <tr>
                <th scope="col">ID</th><th scope="col">Requirement</th><th scope="col">Priority</th><th scope="col">Phase</th>
                <th scope="col">Status</th><th scope="col">Where to see it</th><th scope="col">Tests</th>
              </tr>
            </thead>
            <tbody>
              {REQUIREMENTS.map((r) => (
                <tr key={r.id}>
                  <th scope="row">{r.id}</th>
                  <td>{r.text}{r.note && <div className="hint">{r.note}</div>}</td>
                  <td>{r.priority}</td>
                  <td>{r.phase}</td>
                  <td><span className={`status ${CLASS[r.status]}`}>{r.status}</span></td>
                  <td>{r.where}</td>
                  <td className="nowrap">
                    {r.tests.length === 0 ? <span className="hint">None</span> : (
                      <details>
                        <summary>{r.tests.length} {r.tests.length === 1 ? "test" : "tests"}</summary>
                        <ul className="plain small">{r.tests.map((t) => <li key={t}><code>{t}</code></li>)}</ul>
                      </details>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
