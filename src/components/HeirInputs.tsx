import { STARTER_HEIRS, type HeirCounts, type StarterHeirId } from "../data/heirs";

interface HeirInputsProps {
  counts: HeirCounts;
  onCountChange: (heirId: StarterHeirId, count: number) => void;
}

const countOptions = Array.from({ length: 21 }, (_, count) => count);

export function HeirInputs({ counts, onCountChange }: HeirInputsProps) {
  return (
    <section className="panel" aria-labelledby="heir-inputs-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">STEP 1</span>
          <h2 id="heir-inputs-title">Who are the inheritors?</h2>
        </div>
        <p>Select how many of each heir are present.</p>
      </div>
      <div className="heir-grid">
        {STARTER_HEIRS.map((heir) => (
          <label className="heir-field" key={heir.id} htmlFor={`heir-${heir.id}`}>
            <span>{heir.label}</span>
            <select
              id={`heir-${heir.id}`}
              value={counts[heir.id]}
              onChange={(event) =>
                onCountChange(heir.id, Number(event.currentTarget.value))
              }
            >
              {countOptions.map((count) => (
                <option key={count} value={count}>
                  {count}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
    </section>
  );
}
