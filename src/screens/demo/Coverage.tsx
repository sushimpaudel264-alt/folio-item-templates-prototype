import { Block, StaticTable } from "../../components/ui";
import { REQUIREMENTS, type CoverageStatus, type Requirement } from "../../domain/requirements";

const ORDER: readonly CoverageStatus[] = ["Demonstrated", "Represented only", "Cannot be shown in a prototype", "Phase 2, not built"];
const CLASS: Record<CoverageStatus, string> = {
  "Demonstrated": "st-demo", "Represented only": "st-rep", "Cannot be shown in a prototype": "st-no", "Phase 2, not built": "st-p2",
};

const COLUMNS = [
  { key: "id", title: "ID" }, { key: "text", title: "Requirement" }, { key: "priority", title: "Priority" }, { key: "phase", title: "Phase" },
  { key: "status", title: "Status" }, { key: "where", title: "Where to see it" }, { key: "tests", title: "Tests" },
] as const;

/** Generated from src/domain/requirements.ts, the same source as docs/requirements-coverage.md. */
export function Coverage() {
  return (
    <>
      <Block title="Summary">
        <ul className="counts">
          {ORDER.map((st) => (
            <li key={st}><span className={`status ${CLASS[st]}`}>{st}</span> {REQUIREMENTS.filter((r) => r.status === st).length}</li>
          ))}
        </ul>
        <p className="fieldhint">
          Demonstrated means the behaviour can be seen in this prototype and at least one passing automated test checks it.
          Unit tests check the rules in src/domain; end-to-end tests drive the built page in a browser. Test names are listed so they can be found in the code.
        </p>
      </Block>
      <Block title="R1 to R19">
        <StaticTable<Requirement> label="Requirements R1 to R19" rows={REQUIREMENTS} columns={COLUMNS} cell={(r, key) => {
          switch (key) {
            case "id": return <b>{r.id}</b>;
            case "text": return <>{r.text}{r.note && <div className="fieldhint">{r.note}</div>}</>;
            case "priority": return r.priority;
            case "phase": return r.phase;
            case "status": return <span className={`status ${CLASS[r.status]}`}>{r.status}</span>;
            case "where": return r.where;
            default: return <><TestList label="unit" names={r.tests} /><TestList label="end-to-end" names={r.e2e} /></>;
          }
        }} />
      </Block>
    </>
  );
}

function TestList({ label, names }: { label: string; names: readonly string[] }) {
  if (names.length === 0) return <div className="fieldhint">No {label} tests</div>;
  return (
    <details>
      <summary>{names.length} {label}</summary>
      <ul className="plain small">{names.map((t) => <li key={t}><code>{t}</code></li>)}</ul>
    </details>
  );
}
