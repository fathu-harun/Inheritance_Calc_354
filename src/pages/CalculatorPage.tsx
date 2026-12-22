import { useState } from "react";
import { HeirInputs } from "../components/HeirInputs";
import { ResultsTable } from "../components/ResultsTable";
import { EMPTY_HEIR_COUNTS, type StarterHeirId } from "../data/heirs";

export function CalculatorPage() {
  const [counts, setCounts] = useState(EMPTY_HEIR_COUNTS);

  function handleCountChange(heirId: StarterHeirId, count: number) {
    setCounts((currentCounts) => ({ ...currentCounts, [heirId]: count }));
  }

  return (
    <main className="page-content">
      <header className="page-header">
        <span className="eyebrow">INHERITANCE PLANNING</span>
        <h1>Faraid Calculator</h1>
        <p>
          A clear starting point for exploring inheritance distribution.
          Select the inheritors below to prepare a share breakdown.
        </p>
      </header>
      <HeirInputs counts={counts} onCountChange={handleCountChange} />
      <ResultsTable counts={counts} />
      <p className="disclaimer">
        This interface is a work in progress and does not provide a religious
        ruling or calculate inheritance shares.
      </p>
    </main>
  );
}
