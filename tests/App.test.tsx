import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import App from "../src/App";

describe("App Component", () => {
  it("displays a heading with 'Tic Tac Toe'", () => {
    render(<App />);
    const heading = screen.getByRole("heading", { name: /tic tac toe/i });
    expect(heading).toBeDefined();
  });

  it("renders a 3x3 grid of cells", () => {
    render(<App />);
    // The board should have 9 cells (3x3 grid)
    const cells = document.querySelectorAll("[data-testid='cell']");
    expect(cells).toHaveLength(9);
  });

  it("shows 'X's turn' initially in the status area", () => {
    render(<App />);
    const status = screen.getByText(/x'?s turn/i);
    expect(status).toBeDefined();
  });

  it("includes a 'Play Again' button in the controls area", () => {
    render(<App />);
    const playAgainButton = screen.getByRole("button", { name: /play again/i });
    expect(playAgainButton).toBeDefined();
  });

  it("includes a 'Reset' button in the controls area", () => {
    render(<App />);
    const resetButton = screen.getByRole("button", { name: /reset/i });
    expect(resetButton).toBeDefined();
  });
});
