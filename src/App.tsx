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

function App() {
  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Tic Tac Toe</h1>
      <div style={styles.board} data-testid="board">
        {CELL_IDS.map((id) => (
          <div key={id} data-testid="cell" style={styles.cell} />
        ))}
      </div>
      <div style={styles.status} data-testid="status">
        X&apos;s turn
      </div>
      <div style={styles.controls} data-testid="controls">
        <button type="button" style={styles.button}>
          Play Again
        </button>
        <button type="button" style={styles.button}>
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
  status: {
    fontSize: "1.5rem",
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
