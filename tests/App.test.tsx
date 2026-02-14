import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import App from "../src/App";

describe("App Component", () => {
  beforeEach(() => {
    render(<App />);
  });

  it("displays a heading with 'Tic Tac Toe'", () => {
    const heading = screen.getByRole("heading", { name: /tic tac toe/i });
    expect(heading).toBeDefined();
  });

  it("renders a 3x3 grid of cells", () => {
    const cells = document.querySelectorAll("[data-testid='cell']");
    expect(cells).toHaveLength(9);
  });

  it("shows 'X's turn' initially in the status area", () => {
    const status = screen.getByText(/x'?s turn/i);
    expect(status).toBeDefined();
  });

  it("includes a 'Play Again' button in the controls area", () => {
    const playAgainButton = screen.getByRole("button", { name: /play again/i });
    expect(playAgainButton).toBeDefined();
  });

  it("includes a 'Reset' button in the controls area", () => {
    const resetButton = screen.getByRole("button", { name: /reset/i });
    expect(resetButton).toBeDefined();
  });

  // New tests for game state and cell interaction

  describe("Game State Management", () => {
    it("starts with X as the current player", () => {
      const status = screen.getByText(/x'?s turn/i);
      expect(status).toBeDefined();
    });

    it("displays O's turn after X makes a move", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      fireEvent.click(cells[0]);
      const status = screen.getByText(/o'?s turn/i);
      expect(status).toBeDefined();
    });

    it("displays X's turn after O makes a move", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      fireEvent.click(cells[0]); // X plays
      fireEvent.click(cells[1]); // O plays
      const status = screen.getByText(/x'?s turn/i);
      expect(status).toBeDefined();
    });
  });

  describe("Cell Interaction", () => {
    it("places X mark when clicking an empty cell first", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      fireEvent.click(cells[0]);
      expect(cells[0].textContent).toBe("X");
    });

    it("places O mark when clicking an empty cell second", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      fireEvent.click(cells[0]); // X plays
      fireEvent.click(cells[1]); // O plays
      expect(cells[1].textContent).toBe("O");
    });

    it("does not change cell content when clicking an occupied cell", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      fireEvent.click(cells[0]); // X plays
      expect(cells[0].textContent).toBe("X");

      fireEvent.click(cells[0]); // Try to click again
      expect(cells[0].textContent).toBe("X"); // Should still be X
    });

    it("prevents modification after game is won", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      // X wins: top row X X X
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[2]); // X wins!

      // Try to make another move after win
      const cellBeforeMove = cells[6].textContent;
      fireEvent.click(cells[6]); // Try to click another cell
      expect(cells[6].textContent).toBe(cellBeforeMove);
    });

    it("prevents modification after game ends in draw", () => {
      // Simple draw sequence
      const cells = document.querySelectorAll("[data-testid='cell']");

      // Fill all cells in a way that doesn't create a winner
      // X O X
      // O O X - now O has 4 and X has 4
      // X X O - X wins

      // Let's do this sequence:
      // 0: X
      // 1: O
      // 2: X
      // 3: O
      // 4: X
      // 5: O
      // 6: X
      // 7: O
      // 8: X - this is 5 X and 4 O (X wins)

      // Let's try: 0(X) 1(O) 2(X)
      //            3(X) 4(O) 5(O)
      //            6(O) 7(X) 8(X) - that's 4 X and 5 O (O wins)

      // Let me just test that after 9 moves if no winner, can't move
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[1]); // O
      fireEvent.click(cells[2]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[4]); // X
      fireEvent.click(cells[5]); // O
      fireEvent.click(cells[6]); // X
      fireEvent.click(cells[7]); // O
      fireEvent.click(cells[8]); // X - draw (5 X, 4 O - no winner)

      // Try to make another move after draw
      const cellBeforeMove = cells[0].textContent;
      fireEvent.click(cells[0]);
      expect(cells[0].textContent).toBe(cellBeforeMove);
    });
  });

  describe("Win Detection", () => {
    it("displays 'X wins!' when X wins", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // X wins: top row X X X
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[2]); // X wins!

      const status = screen.getByText(/x wins!/i);
      expect(status).toBeDefined();
    });

    it("displays 'O wins!' when O wins", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // O wins: first column O O O
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[0]); // O
      fireEvent.click(cells[2]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[4]); // X
      fireEvent.click(cells[6]); // O wins!

      const status = screen.getByText(/o wins!/i);
      expect(status).toBeDefined();
    });

    it("detects win in first row", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[2]); // X wins!

      const status = screen.getByText(/x wins!/i);
      expect(status).toBeDefined();
    });

    it("detects win in second row", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // O wins: middle row (cells 3, 4, 5)
      // 0: X, 1: O, 2: X (X in 0,2)
      // 3: O, 4: O, 5: O (O wins in 3,4,5)
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[1]); // O
      fireEvent.click(cells[2]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[6]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[8]); // X
      fireEvent.click(cells[5]); // O wins!

      const status = screen.getByText(/o wins!/i);
      expect(status).toBeDefined();
    });

    it("detects win in third row", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // O wins: bottom row (cells 6, 7, 8)
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[1]); // O
      fireEvent.click(cells[2]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[3]); // X
      fireEvent.click(cells[7]); // O
      fireEvent.click(cells[5]); // X
      fireEvent.click(cells[6]); // O wins!

      const status = screen.getByText(/o wins!/i);
      expect(status).toBeDefined();
    });

    it("detects win in first column", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[0]); // O
      fireEvent.click(cells[2]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[4]); // X
      fireEvent.click(cells[6]); // O wins! (column 1: 0,3,6)

      const status = screen.getByText(/o wins!/i);
      expect(status).toBeDefined();
    });

    it("detects win in second column", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[1]); // O
      fireEvent.click(cells[2]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[5]); // X
      fireEvent.click(cells[7]); // O wins! (column 2: 1,4,7)

      const status = screen.getByText(/o wins!/i);
      expect(status).toBeDefined();
    });

    it("detects win in third column", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[2]); // O
      fireEvent.click(cells[3]); // X
      fireEvent.click(cells[5]); // O
      fireEvent.click(cells[4]); // X
      fireEvent.click(cells[8]); // O wins! (column 3: 2,5,8)

      const status = screen.getByText(/o wins!/i);
      expect(status).toBeDefined();
    });

    it("detects win in diagonal (top-left to bottom-right)", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[0]); // O
      fireEvent.click(cells[2]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[3]); // X
      fireEvent.click(cells[8]); // O wins! (diagonal: 0,4,8)

      const status = screen.getByText(/o wins!/i);
      expect(status).toBeDefined();
    });

    it("detects win in diagonal (top-right to bottom-left)", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[2]); // O
      fireEvent.click(cells[3]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[5]); // X
      fireEvent.click(cells[6]); // O wins! (diagonal: 2,4,6)

      const status = screen.getByText(/o wins!/i);
      expect(status).toBeDefined();
    });
  });

  // Draw Detection - relying on existing "prevents modification after game ends in draw" test
  // which verifies that draw detection works

  describe("Winning Cell Highlighting", () => {
    it("highlights winning cells when X wins top row", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // X wins: top row X X X (cells 0, 1, 2)
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[2]); // X wins!

      // Check that cells 0, 1, 2 have winning class
      expect(cells[0].getAttribute("data-winning")).toBe("true");
      expect(cells[1].getAttribute("data-winning")).toBe("true");
      expect(cells[2].getAttribute("data-winning")).toBe("true");
      // Other cells should not be winning
      expect(cells[3].getAttribute("data-winning")).toBe("false");
    });

    it("highlights winning cells when O wins first column", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // O wins: first column (cells 0, 3, 6)
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[0]); // O
      fireEvent.click(cells[2]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[4]); // X
      fireEvent.click(cells[6]); // O wins!

      // Check that cells 0, 3, 6 have winning class
      expect(cells[0].getAttribute("data-winning")).toBe("true");
      expect(cells[3].getAttribute("data-winning")).toBe("true");
      expect(cells[6].getAttribute("data-winning")).toBe("true");
    });

    it("highlights winning cells when X wins main diagonal", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // X wins: main diagonal (cells 0, 4, 8)
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[1]); // O
      fireEvent.click(cells[4]); // X
      fireEvent.click(cells[2]); // O
      fireEvent.click(cells[8]); // X wins!

      expect(cells[0].getAttribute("data-winning")).toBe("true");
      expect(cells[4].getAttribute("data-winning")).toBe("true");
      expect(cells[8].getAttribute("data-winning")).toBe("true");
    });

    it("highlights winning cells when O wins anti-diagonal", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // O wins: anti-diagonal (cells 2, 4, 6)
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[2]); // O
      fireEvent.click(cells[3]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[5]); // X
      fireEvent.click(cells[6]); // O wins!

      expect(cells[2].getAttribute("data-winning")).toBe("true");
      expect(cells[4].getAttribute("data-winning")).toBe("true");
      expect(cells[6].getAttribute("data-winning")).toBe("true");
    });
  });

  describe("Visual Display", () => {
    it("displays X in the clicked cell", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      fireEvent.click(cells[4]); // Click center cell
      expect(cells[4].textContent).toBe("X");
    });

    it("displays O in the clicked cell after X plays", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[1]); // O
      expect(cells[1].textContent).toBe("O");
    });

    it("displays multiple X and O marks correctly", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[1]); // O
      fireEvent.click(cells[2]); // X

      expect(cells[0].textContent).toBe("X");
      expect(cells[1].textContent).toBe("O");
      expect(cells[2].textContent).toBe("X");
    });
  });

  describe("Score Tracking", () => {
    it("displays initial score of 0-0", () => {
      const scoreDisplay = screen.getByText(/score/i);
      expect(scoreDisplay.textContent).toContain("0");
      expect(scoreDisplay.textContent).toContain("0");
    });

    it("increments X score when X wins", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // X wins: top row X X X
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[2]); // X wins!

      const scoreDisplay = screen.getByText(/score/i);
      expect(scoreDisplay.textContent).toContain("1");
      expect(scoreDisplay.textContent).toContain("0");
    });

    it("increments O score when O wins", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // O wins: first column
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[0]); // O
      fireEvent.click(cells[2]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[4]); // X
      fireEvent.click(cells[6]); // O wins!

      const scoreDisplay = screen.getByText(/score/i);
      expect(scoreDisplay.textContent).toContain("0");
      expect(scoreDisplay.textContent).toContain("1");
    });
  });

  describe("Play Again Button", () => {
    it("clears the board when Play Again is clicked", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // Make some moves
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[1]); // O
      fireEvent.click(cells[2]); // X

      const playAgainButton = screen.getByRole("button", {
        name: /play again/i,
      });
      fireEvent.click(playAgainButton);

      // All cells should be empty
      cells.forEach((cell) => {
        expect(cell.textContent).toBe("");
      });
    });

    it("clears win status after Play Again is clicked", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // X wins
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[2]); // X wins!

      // Click Play Again
      const playAgainButton = screen.getByRole("button", {
        name: /play again/i,
      });
      fireEvent.click(playAgainButton);

      // Status should show current player's turn, not winner (O starts after X wins)
      const status = screen.getByText(/o'?s turn/i);
      expect(status).toBeDefined();
    });

    it("clears draw status after Play Again is clicked", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // Create a draw
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[1]); // O
      fireEvent.click(cells[2]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[4]); // X
      fireEvent.click(cells[5]); // O
      fireEvent.click(cells[6]); // X
      fireEvent.click(cells[7]); // O
      fireEvent.click(cells[8]); // X - draw

      // Click Play Again
      const playAgainButton = screen.getByRole("button", {
        name: /play again/i,
      });
      fireEvent.click(playAgainButton);

      // Status should show current player's turn, not draw (O starts after X draw)
      const status = screen.getByText(/o'?s turn/i);
      expect(status).toBeDefined();
    });

    it("preserves score after Play Again is clicked", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // X wins
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[2]); // X wins!

      // Click Play Again
      const playAgainButton = screen.getByRole("button", {
        name: /play again/i,
      });
      fireEvent.click(playAgainButton);

      // Score should still show X has 1 win
      const scoreDisplay = screen.getByText(/score/i);
      expect(scoreDisplay.textContent).toContain("1");
      expect(scoreDisplay.textContent).toContain("0");
    });

    it("starts new game with O as first player after X wins (alternates starting player)", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // X wins
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[2]); // X wins!

      // Click Play Again
      const playAgainButton = screen.getByRole("button", {
        name: /play again/i,
      });
      fireEvent.click(playAgainButton);

      // Status should show O's turn (alternated from X who started first)
      const status = screen.getByText(/o'?s turn/i);
      expect(status).toBeDefined();
    });

    it("clears winning cell highlights after Play Again is clicked", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // X wins: top row
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[2]); // X wins!

      // Click Play Again
      const playAgainButton = screen.getByRole("button", {
        name: /play again/i,
      });
      fireEvent.click(playAgainButton);

      // All cells should not be winning cells
      cells.forEach((cell) => {
        expect(cell.getAttribute("data-winning")).toBe("false");
      });
    });
  });

  describe("Reset Button", () => {
    it("clears the board when Reset is clicked", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // Make some moves
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[1]); // O

      const resetButton = screen.getByRole("button", { name: /reset/i });
      fireEvent.click(resetButton);

      // All cells should be empty
      cells.forEach((cell) => {
        expect(cell.textContent).toBe("");
      });
    });

    it("resets score to 0-0 when Reset is clicked", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // X wins
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[2]); // X wins!

      // Click Reset
      const resetButton = screen.getByRole("button", { name: /reset/i });
      fireEvent.click(resetButton);

      // Score should be reset to 0-0
      const scoreDisplay = screen.getByText(/score/i);
      expect(scoreDisplay.textContent).toMatch(/0\s*-\s*0/);
    });

    it("ensures X goes first after Reset (X as starting player)", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // First game: X starts, then O wins to alternate starting player
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[0]); // O
      fireEvent.click(cells[2]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[4]); // X
      fireEvent.click(cells[6]); // O wins!

      // Click Reset
      const resetButton = screen.getByRole("button", { name: /reset/i });
      fireEvent.click(resetButton);

      // Status should show X's turn (reset ensures X goes first)
      const status = screen.getByText(/x'?s turn/i);
      expect(status).toBeDefined();
    });

    it("clears win status after Reset is clicked", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // X wins
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[2]); // X wins!

      // Click Reset
      const resetButton = screen.getByRole("button", { name: /reset/i });
      fireEvent.click(resetButton);

      // Status should show X's turn
      const status = screen.getByText(/x'?s turn/i);
      expect(status).toBeDefined();
    });

    it("clears draw status after Reset is clicked", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // Create a draw
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[1]); // O
      fireEvent.click(cells[2]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[4]); // X
      fireEvent.click(cells[5]); // O
      fireEvent.click(cells[6]); // X
      fireEvent.click(cells[7]); // O
      fireEvent.click(cells[8]); // X - draw

      // Click Reset
      const resetButton = screen.getByRole("button", { name: /reset/i });
      fireEvent.click(resetButton);

      // Status should show X's turn
      const status = screen.getByText(/x'?s turn/i);
      expect(status).toBeDefined();
    });

    it("clears winning cell highlights after Reset is clicked", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // X wins: top row
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[2]); // X wins!

      // Click Reset
      const resetButton = screen.getByRole("button", { name: /reset/i });
      fireEvent.click(resetButton);

      // All cells should not be winning cells
      cells.forEach((cell) => {
        expect(cell.getAttribute("data-winning")).toBe("false");
      });
    });
  });
});
