# Faraid Calculator

Starter architecture for a Faraid web calculator.

## Source layout

- `src/engine/` contains framework-independent TypeScript contracts and the
  future inheritance rules/calculation implementation.
- `src/data/` holds the heir labels and Quran/Hadith reference summaries.
- `src/components/` contains reusable UI placeholders.
- `src/pages/` contains the calculator and references screen placeholders.
- `src/App.tsx` is the navigation shell.

The UI is a scaffold: heir counts are editable, but share calculation is not
implemented. The references are paraphrased navigation summaries, not
translations. Verify citations and source interpretations with qualified
scholarship before using the app to guide real inheritance decisions.