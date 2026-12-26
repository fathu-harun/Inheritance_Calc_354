# Faraid Calculator

Starter architecture for a Faraid web calculator.

## Source layout

- `src/engine/` contains framework-independent TypeScript contracts and the
  future inheritance rules/calculation implementation.
- `src/data/` holds the heir labels and parses `references.csv` into the
  Dalil number, English and Arabic Ayat/Hukum, source, and page/line fields.
- `src/components/` contains reusable UI placeholders.
- `src/pages/` contains the calculator and searchable references table.
- `src/App.tsx` is the navigation shell.

The calculator currently distributes shares only when sons and/or daughters
are present and all parent and sibling counts are zero. When sons and daughters
are both present, each son receives twice the units of each daughter. Other
heir combinations are not implemented. Reference rows are displayed as
recorded in the CSV. Verify source content and interpretations with qualified
scholarship before using the app to guide real inheritance decisions.