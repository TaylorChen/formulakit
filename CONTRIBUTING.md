# Contributing to FormulaKit

Thank you for your interest in contributing! We want to make FormulaKit the standard for open-source math editing.

## How to Contribute

1.  **Fork the repo** on GitHub.
2.  **Clone** the project to your own machine.
3.  **Create a branch** (`git checkout -b feature/AmazingFeature`).
4.  **Commit** changes to your own branch.
5.  **Push** your work back up to your fork.
6.  Submit a **Pull Request** so that we can review your changes.

## Development Setup

```bash
npm install
npm start
```

## Code Style

*   Use **TypeScript** for all logic.
*   Use **Tailwind CSS** for styling.
*   Keep components small and focused.
*   Ensure the Native Bridge logic remains backward compatible.

## adding Symbols

To add new LaTeX symbols, simply edit `constants.ts`. Ensure you add them to the correct `SymbolCategory`.
