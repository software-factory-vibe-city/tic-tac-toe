import {
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactElement,
} from "react";

const CELL_IDS = [
  "cell-0",
  "cell-1",
  "cell-2",
  "cell-3",
  "cell-4",
  "cell-5",
  "cell-6",
  "cell-7",
  "cell-8",
];

type Player = "X" | "O";
type CellValue = Player | null;
type GameStatus = "ongoing" | "won" | "draw";
type GameMode = "local" | "ai";
type AIDifficulty = "easy" | "normal";

// Winning line type
type WinningLine = number[] | null;

// Check for winner and return winner + winning line
function checkWinner(board: CellValue[]): {
  winner: Player | null;
  line: WinningLine;
} {
  const lines = [
    // Rows
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    // Columns
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    // Diagonals
    [0, 4, 8],
    [2, 4, 6],
  ];

  for (const line of lines) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  return { winner: null, line: null };
}

// Check for draw
function checkDraw(board: CellValue[]): boolean {
  return board.every((cell) => cell !== null);
}

// Get available moves (empty cells)
function getAvailableMoves(board: CellValue[]): number[] {
  return board
    .map((cell, index) => (cell === null ? index : -1))
    .filter((index) => index !== -1);
}

// Easy AI: Random move
function getEasyAIMove(board: CellValue[]): number {
  const availableMoves = getAvailableMoves(board);
  const randomIndex = Math.floor(Math.random() * availableMoves.length);
  return availableMoves[randomIndex];
}

// Normal AI: Strategic move (blocks and tries to win)
function getNormalAIMove(board: CellValue[], aiPlayer: Player): number {
  const humanPlayer: Player = aiPlayer === "X" ? "O" : "X";
  const availableMoves = getAvailableMoves(board);

  // Check if AI can win
  for (const move of availableMoves) {
    const testBoard = [...board];
    testBoard[move] = aiPlayer;
    if (checkWinner(testBoard).winner === aiPlayer) {
      return move;
    }
  }

  // Block human from winning
  for (const move of availableMoves) {
    const testBoard = [...board];
    testBoard[move] = humanPlayer;
    if (checkWinner(testBoard).winner === humanPlayer) {
      return move;
    }
  }

  // Take center if available
  if (board[4] === null) {
    return 4;
  }

  // Take a corner if available
  // Corners are prioritized because they are part of three potential winning lines (row, column, diagonal),
  // whereas edge cells are only part of two. This strategic advantage makes corners optimal second moves.
  const corners = [0, 2, 6, 8];
  const availableCorners = corners.filter((c) => board[c] === null);
  if (availableCorners.length > 0) {
    const randomCorner =
      availableCorners[Math.floor(Math.random() * availableCorners.length)];
    return randomCorner;
  }

  // Take any available move
  const randomIndex = Math.floor(Math.random() * availableMoves.length);
  return availableMoves[randomIndex];
}

// Get AI move based on difficulty
function getAIMove(
  board: CellValue[],
  difficulty: AIDifficulty,
  aiPlayer: Player,
): number {
  if (difficulty === "easy") {
    return getEasyAIMove(board);
  }
  return getNormalAIMove(board, aiPlayer);
}

// Helper to get row and column from index (0-based)
function getRowFromIndex(index: number): number {
  return Math.floor(index / 3);
}

function getColFromIndex(index: number): number {
  return index % 3;
}

// Helper to get cell index from row and column
function getIndexFromRowCol(row: number, col: number): number {
  return row * 3 + col;
}

// Get human-readable cell label
function getCellLabel(index: number, value: CellValue): string {
  const row = getRowFromIndex(index) + 1;
  const col = getColFromIndex(index) + 1;
  const cellValue = value === null ? "empty" : value;
  return `Row ${row}, Column ${col}, ${cellValue}`;
}

// localStorage keys
const STORAGE_KEYS = {
  gameMode: "tic-tac-toe-game-mode",
  aiDifficulty: "tic-tac-toe-ai-difficulty",
  playerChoice: "tic-tac-toe-player-choice",
  xScore: "tic-tac-toe-x-score",
  oScore: "tic-tac-toe-o-score",
  drawScore: "tic-tac-toe-draw-score",
} as const;

// Load value from localStorage with type coercion
function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const stored = localStorage.getItem(key);
    if (stored === null) {
      return defaultValue;
    }
    // Handle boolean, number, and string
    if (stored === "true") return true as T;
    if (stored === "false") return false as T;
    const parsed = Number(stored);
    if (!Number.isNaN(parsed)) return parsed as T;
    return stored as T;
  } catch {
    return defaultValue;
  }
}

// Save value to localStorage
function saveToStorage(key: string, value: string | number | boolean): void {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // Silently fail if localStorage is unavailable
  }
}

function App(): ReactElement {
  // Game state
  const [board, setBoard] = useState<CellValue[]>(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<Player>("X");
  const [winner, setWinner] = useState<Player | null>(null);
  const [winningLine, setWinningLine] = useState<WinningLine>(null);
  const [gameStatus, setGameStatus] = useState<GameStatus>("ongoing");

  // Score state - load from localStorage
  const [xScore, setXScore] = useState<number>(() =>
    loadFromStorage(STORAGE_KEYS.xScore, 0),
  );
  const [oScore, setOScore] = useState<number>(() =>
    loadFromStorage(STORAGE_KEYS.oScore, 0),
  );
  const [drawScore, setDrawScore] = useState<number>(() =>
    loadFromStorage(STORAGE_KEYS.drawScore, 0),
  );

  // Track who starts each game (for alternating starting player in Play Again)
  const [startingPlayer, setStartingPlayer] = useState<Player>("X");

  // Game mode state - load from localStorage
  const [gameMode, setGameMode] = useState<GameMode>(
    () => loadFromStorage(STORAGE_KEYS.gameMode, "local") as GameMode,
  );
  const [aiDifficulty, setAIDifficulty] = useState<AIDifficulty>(
    () => loadFromStorage(STORAGE_KEYS.aiDifficulty, "easy") as AIDifficulty,
  );
  const [playerChoice, setPlayerChoice] = useState<Player>(
    () => loadFromStorage(STORAGE_KEYS.playerChoice, "X") as Player,
  );

  // Refs for cell elements
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Save game mode to localStorage when it changes
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.gameMode, gameMode);
  }, [gameMode]);

  // Save AI difficulty to localStorage when it changes
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.aiDifficulty, aiDifficulty);
  }, [aiDifficulty]);

  // Save player choice to localStorage when it changes
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.playerChoice, playerChoice);
  }, [playerChoice]);

  // Save scores to localStorage when they change
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.xScore, xScore);
  }, [xScore]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.oScore, oScore);
  }, [oScore]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.drawScore, drawScore);
  }, [drawScore]);

  // Determine AI player based on player choice
  const aiPlayer: Player = playerChoice === "X" ? "O" : "X";

  // Reset game when mode changes
  const resetGame = useCallback(() => {
    // Clear board
    setBoard(Array(9).fill(null));
    // Clear win/draw indicators
    setWinner(null);
    setWinningLine(null);
    setGameStatus("ongoing");
    // Always start with X
    setStartingPlayer("X");
    setCurrentPlayer("X");
  }, []);

  // Handle game mode change
  function handleModeChange(mode: GameMode): void {
    setGameMode(mode);
    resetGame();
  }

  // Handle Play Again - starts new game with opposite starting player, preserves score
  function handlePlayAgain(): void {
    // Clear board
    setBoard(Array(9).fill(null));
    // Clear win/draw indicators
    setWinner(null);
    setWinningLine(null);
    setGameStatus("ongoing");
    // Alternate starting player
    const nextStartingPlayer = startingPlayer === "X" ? "O" : "X";
    setStartingPlayer(nextStartingPlayer);
    setCurrentPlayer(nextStartingPlayer);
  }

  // Handle Reset - clears score, starts new game with X as first player
  function handleReset(): void {
    // Clear board
    setBoard(Array(9).fill(null));
    // Clear win/draw indicators
    setWinner(null);
    setWinningLine(null);
    setGameStatus("ongoing");
    // Reset scores
    setXScore(0);
    setOScore(0);
    setDrawScore(0);
    // Always start with X
    setStartingPlayer("X");
    setCurrentPlayer("X");
  }

  // Handle cell click
  function handleCellClick(index: number): void {
    // Don't allow move if cell is already filled or game is over
    if (board[index] !== null || gameStatus !== "ongoing") {
      return;
    }

    // In AI mode, only allow player to make moves
    if (gameMode === "ai" && currentPlayer !== playerChoice) {
      return;
    }

    // Create new board with the current player's mark
    const newBoard = [...board];
    newBoard[index] = currentPlayer;
    setBoard(newBoard);

    // Check for winner
    const { winner: newWinner, line } = checkWinner(newBoard);
    if (newWinner) {
      setWinner(newWinner);
      setWinningLine(line);
      setGameStatus("won");
      // Update score
      if (newWinner === "X") {
        setXScore((prev) => prev + 1);
      } else {
        setOScore((prev) => prev + 1);
      }
    } else if (checkDraw(newBoard)) {
      setGameStatus("draw");
      setDrawScore((prev) => prev + 1);
    } else {
      // Switch to other player
      setCurrentPlayer(currentPlayer === "X" ? "O" : "X");
    }
  }

  // Handle keyboard navigation for cells
  function handleCellKeyDown(
    index: number,
    event: React.KeyboardEvent<HTMLButtonElement>,
  ): void {
    const currentRow = getRowFromIndex(index);
    const currentCol = getColFromIndex(index);

    let newIndex: number | null = null;

    switch (event.key) {
      case "ArrowRight":
        // Move to next column, wrap to next row
        if (currentCol < 2) {
          newIndex = getIndexFromRowCol(currentRow, currentCol + 1);
        }
        break;
      case "ArrowLeft":
        // Move to previous column, wrap to previous row
        if (currentCol > 0) {
          newIndex = getIndexFromRowCol(currentRow, currentCol - 1);
        }
        break;
      case "ArrowDown":
        // Move to next row
        if (currentRow < 2) {
          newIndex = getIndexFromRowCol(currentRow + 1, currentCol);
        }
        break;
      case "ArrowUp":
        // Move to previous row
        if (currentRow > 0) {
          newIndex = getIndexFromRowCol(currentRow - 1, currentCol);
        }
        break;
      case "Enter":
      case " ":
        // Place mark on Enter or Space
        event.preventDefault();
        handleCellClick(index);
        break;
    }

    // Move focus to new cell if valid
    if (newIndex !== null && cellRefs.current[newIndex]) {
      cellRefs.current[newIndex]?.focus();
    }
  }

  // AI makes move after player's turn
  useEffect(() => {
    // Only run AI logic in AI mode, when game is ongoing
    if (gameMode !== "ai" || gameStatus !== "ongoing") {
      return;
    }

    // Only make AI move when it's AI's turn
    if (currentPlayer !== aiPlayer) {
      return;
    }

    // Small delay to simulate thinking
    const timeoutId = setTimeout(() => {
      const aiMove = getAIMove(board, aiDifficulty, aiPlayer);
      const newBoard = [...board];
      newBoard[aiMove] = aiPlayer;
      setBoard(newBoard);

      // Check for winner after AI move
      const { winner: newWinner, line } = checkWinner(newBoard);
      if (newWinner) {
        setWinner(newWinner);
        setWinningLine(line);
        setGameStatus("won");
        if (newWinner === "X") {
          setXScore((prev) => prev + 1);
        } else {
          setOScore((prev) => prev + 1);
        }
      } else if (checkDraw(newBoard)) {
        setGameStatus("draw");
        setDrawScore((prev) => prev + 1);
      } else {
        // Switch back to player
        setCurrentPlayer(playerChoice);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [
    gameMode,
    gameStatus,
    currentPlayer,
    board,
    aiDifficulty,
    aiPlayer,
    playerChoice,
  ]);

  // Check if a cell is part of the winning line
  function isWinningCell(index: number): boolean {
    return winningLine?.includes(index) ?? false;
  }

  // Get status message
  function getStatusMessage(): string {
    if (gameStatus === "won") {
      return `${winner} wins!`;
    } else if (gameStatus === "draw") {
      return "Game ended in a draw!";
    } else {
      return `${currentPlayer}'s turn`;
    }
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Tic Tac Toe</h1>

      {/* Game Mode Selection */}
      <div
        style={styles.modeSelector}
        data-testid="mode-selector"
        role="radiogroup"
        aria-label="Game mode"
      >
        <label style={styles.modeLabel}>
          <input
            type="radio"
            name="gameMode"
            value="local"
            checked={gameMode === "local"}
            onChange={() => handleModeChange("local")}
          />
          Local
        </label>
        <label style={styles.modeLabel}>
          <input
            type="radio"
            name="gameMode"
            value="ai"
            checked={gameMode === "ai"}
            onChange={() => handleModeChange("ai")}
          />
          Vs AI
        </label>
      </div>

      {/* AI Mode Options */}
      {gameMode === "ai" && (
        <div style={styles.aiOptions} data-testid="ai-options">
          {/* Difficulty Selection */}
          <div
            style={styles.optionGroup}
            role="radiogroup"
            aria-label="AI difficulty"
          >
            <span style={styles.optionLabel}>Difficulty:</span>
            <label style={styles.optionLabel}>
              <input
                type="radio"
                name="aiDifficulty"
                value="easy"
                checked={aiDifficulty === "easy"}
                onChange={() => setAIDifficulty("easy")}
              />
              Easy
            </label>
            <label style={styles.optionLabel}>
              <input
                type="radio"
                name="aiDifficulty"
                value="normal"
                checked={aiDifficulty === "normal"}
                onChange={() => setAIDifficulty("normal")}
              />
              Normal
            </label>
          </div>

          {/* Player Choice */}
          <div
            style={styles.optionGroup}
            role="radiogroup"
            aria-label="Player choice"
          >
            <span style={styles.optionLabel}>Play as:</span>
            <label style={styles.optionLabel}>
              <input
                type="radio"
                name="playerChoice"
                value="X"
                checked={playerChoice === "X"}
                onChange={() => {
                  setPlayerChoice("X");
                  resetGame();
                }}
              />
              X
            </label>
            <label style={styles.optionLabel}>
              <input
                type="radio"
                name="playerChoice"
                value="O"
                checked={playerChoice === "O"}
                onChange={() => {
                  setPlayerChoice("O");
                  resetGame();
                }}
              />
              O
            </label>
          </div>
        </div>
      )}

      <fieldset
        style={styles.board}
        data-testid="board"
        aria-label="Game board"
      >
        {CELL_IDS.map((id, index) => (
          <button
            key={id}
            ref={(el) => {
              cellRefs.current[index] = el;
            }}
            data-testid="cell"
            data-winning={isWinningCell(index) ? "true" : "false"}
            style={{
              ...styles.cell,
              ...(isWinningCell(index) ? styles.winningCell : {}),
            }}
            type="button"
            tabIndex={0}
            aria-label={getCellLabel(index, board[index])}
            onClick={() => handleCellClick(index)}
            onKeyDown={(e) => handleCellKeyDown(index, e)}
          >
            {board[index]}
          </button>
        ))}
      </fieldset>
      <div
        style={styles.status}
        data-testid="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {getStatusMessage()}
      </div>
      <output style={styles.score} data-testid="score" aria-label="Score">
        X: {xScore} | O: {oScore} | Draws: {drawScore}
      </output>
      <div style={styles.controls} data-testid="controls">
        <button type="button" style={styles.button} onClick={handlePlayAgain}>
          Play Again
        </button>
        <button type="button" style={styles.button} onClick={handleReset}>
          Reset
        </button>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "100vh",
    fontFamily: "Arial, sans-serif",
    padding: "20px",
  },
  heading: {
    fontSize: "2.5rem",
    marginBottom: "20px",
    color: "#333",
  },
  modeSelector: {
    display: "flex",
    gap: "20px",
    marginBottom: "20px",
  },
  modeLabel: {
    fontSize: "1.1rem",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "5px",
  },
  aiOptions: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    marginBottom: "20px",
    padding: "15px",
    backgroundColor: "#f5f5f5",
    borderRadius: "5px",
  },
  optionGroup: {
    display: "flex",
    gap: "15px",
    alignItems: "center",
  },
  optionLabel: {
    fontSize: "1rem",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "5px",
  },
  board: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "5px",
    backgroundColor: "#333",
    padding: "5px",
    borderRadius: "5px",
    marginBottom: "20px",
  },
  cell: {
    width: "80px",
    height: "80px",
    backgroundColor: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "2rem",
    fontWeight: "bold",
    cursor: "pointer",
  },
  winningCell: {
    backgroundColor: "#90EE90", // Light green background for winning cells
  },
  status: {
    fontSize: "1.5rem",
    marginBottom: "20px",
    color: "#333",
  },
  score: {
    fontSize: "1.2rem",
    marginBottom: "20px",
    color: "#333",
  },
  controls: {
    display: "flex",
    gap: "10px",
  },
  button: {
    padding: "10px 20px",
    fontSize: "1rem",
    cursor: "pointer",
    backgroundColor: "#4CAF50",
    color: "white",
    border: "none",
    borderRadius: "5px",
  },
};

export default App;
