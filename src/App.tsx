import { useState, type ReactElement } from "react";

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

function App(): ReactElement {
  // Game state
  const [board, setBoard] = useState<CellValue[]>(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<Player>("X");
  const [winner, setWinner] = useState<Player | null>(null);
  const [winningLine, setWinningLine] = useState<WinningLine>(null);
  const [gameStatus, setGameStatus] = useState<GameStatus>("ongoing");

  // Score state
  const [xScore, setXScore] = useState<number>(0);
  const [oScore, setOScore] = useState<number>(0);
  const [drawScore, setDrawScore] = useState<number>(0);

  // Track who starts each game (for alternating starting player in Play Again)
  const [startingPlayer, setStartingPlayer] = useState<Player>("X");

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
      <div style={styles.board} data-testid="board">
        {CELL_IDS.map((id, index) => (
          <button
            key={id}
            data-testid="cell"
            data-winning={isWinningCell(index) ? "true" : "false"}
            style={{
              ...styles.cell,
              ...(isWinningCell(index) ? styles.winningCell : {}),
            }}
            type="button"
            onClick={() => handleCellClick(index)}
          >
            {board[index]}
          </button>
        ))}
      </div>
      <div style={styles.status} data-testid="status">
        {getStatusMessage()}
      </div>
      <div style={styles.score} data-testid="score">
        X: {xScore} | O: {oScore} | Draws: {drawScore}
      </div>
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
