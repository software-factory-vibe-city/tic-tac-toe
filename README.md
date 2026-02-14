# Tic Tac Toe

A simple, polished browser implementation of the classic Tic Tac Toe game. Players can choose between local two-player mode and playing against an AI with two difficulty levels (Easy and Normal). The game features score tracking with persistence via `localStorage`, full accessibility support, and a responsive design.

## Features

- Play against a friend locally or against the computer (AI)
- Two AI difficulty settings:
  - **Easy**: Random moves
  - **Normal**: Strategic (blocks winning moves, tries to win, prioritizes center and corners)
- Score tracking (X wins, O wins, draws) with persistence across sessions
- Option to choose who plays X or O when playing against AI
- Game mode and settings persisted between sessions
- "Play Again" button starts a new round (alternating starting player) while preserving the score
- "Reset" button clears the score and board
- Full keyboard accessibility (arrow keys, Enter/Space to place marks)
- Visual feedback for winning lines
- Accessible markup with ARIA labels and live region for game status

## Installation and Usage

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open your browser to the provided localhost URL (e.g., `http://localhost:5174`)

## Running Tests

The project includes a comprehensive test suite using Vitest, @testing-library/react, and jsdom.

To run all tests:
```bash
npm run test
```

To run tests with type checking:
```bash
npm run typecheck
```

## Project Structure

- `src/App.tsx`: Main application component. Contains the game logic, state management, AI move calculation, and user interface.
- `src/main.tsx`: Entry point that renders the App component.
- `tests/`: Directory containing unit and integration tests for game logic, AI behavior, UI components, and localStorage persistence.
- `vite.config.ts`: Vite build configuration.
- `package.json`: Project dependencies and scripts.

## Design Notes

The application is built with React and TypeScript, using Vite for fast development. The architecture follows a component-based pattern with internal state managing the game board, players, mode, difficulty, and scores. Utility functions handle AI moves and win detection. The UI is built with inline styles for simplicity. All game settings and scores are persisted using `localStorage` for a seamless return experience.

## Screenshots

![Initial view with local mode](docs/initial-view.png)
![AI mode with settings selected](docs/ai-mode.png)