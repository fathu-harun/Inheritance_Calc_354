import { useState } from "react";
import { CalculatorPage } from "./pages/CalculatorPage";
import { ReferencesPage } from "./pages/ReferencesPage";
import "./styles.css";

type Page = "calculator" | "references";

export default function App() {
  const [page, setPage] = useState<Page>("calculator");

  return (
    <div className="app-shell">
      <header className="site-header">
        <a
          className="brand"
          href="#calculator"
          onClick={(event) => {
            event.preventDefault();
            setPage("calculator");
          }}
          aria-label="Faraid home"
        >
          <span className="brand-mark" aria-hidden="true">F</span>
          <span>Faraid<span className="brand-light">Guide</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <button
            className={page === "calculator" ? "nav-link active" : "nav-link"}
            type="button"
            aria-current={page === "calculator" ? "page" : undefined}
            onClick={() => setPage("calculator")}
          >
            Calculator
          </button>
          <button
            className={page === "references" ? "nav-link active" : "nav-link"}
            type="button"
            aria-current={page === "references" ? "page" : undefined}
            onClick={() => setPage("references")}
          >
            References
          </button>
        </nav>
        <span className="header-badge">BETA</span>
      </header>
      {page === "calculator" ? <CalculatorPage /> : <ReferencesPage />}
      <footer className="site-footer">
        <span>Faraid Guide</span>
        <span>Educational interface · Not a religious ruling</span>
      </footer>
    </div>
  );
}
