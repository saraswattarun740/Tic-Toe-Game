import React, { useState, useEffect, useRef } from "react";
import Board from "./components/Board";
import { motion } from "framer-motion";
import "./App.css";
import clickSoundFile from "./sounds/mixkit-sci-fi-click-900.wav";
import winSoundFile from "./sounds/preview.mp3";
import drawSoundFile from "./sounds/preview (1).mp3";

function App() {
  const [squares, setSquares] = useState(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  const [vsAI, setVsAI] = useState(true);
  const [score, setScore] = useState({ x: 0, o: 0, draw: 0 });

  const clickSound = useRef(new Audio(clickSoundFile));
  const winSound = useRef(new Audio(winSoundFile));
  const drawSound = useRef(new Audio(drawSoundFile));

  const winner = calculateWinner(squares);
  const isDraw = !winner && !squares.includes(null);

  const playSound = (type) => {
    if (type === "click") clickSound.current.play();
    if (type === "win") winSound.current.play();
    if (type === "draw") drawSound.current.play();
  };

  const handleClick = (i) => {
    if (winner || squares[i]) return;
    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? "X" : "O";
    setSquares(nextSquares);
    setXIsNext(!xIsNext);
    playSound("click");
  };

  // ✅ AI auto-play logic
  useEffect(() => {
    if (vsAI && !xIsNext && !winner && !isDraw) {
      const timer = setTimeout(() => {
        const bestMove = getBestMove(squares);
        if (bestMove !== -1) {
          const nextSquares = squares.slice();
          nextSquares[bestMove] = "O";
          setSquares(nextSquares);
          setXIsNext(true);
          playSound("click");
        }
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [xIsNext, squares, vsAI, winner, isDraw]);

  // ✅ Scoreboard + win/draw sounds
  useEffect(() => {
    if (winner) {
      playSound("win");
      setScore((prev) => ({
        ...prev,
        x: prev.x + (winner === "X" ? 1 : 0),
        o: prev.o + (winner === "O" ? 1 : 0),
      }));
    } else if (isDraw) {
      playSound("draw");
      setScore((prev) => ({ ...prev, draw: prev.draw + 1 }));
    }
  }, [winner, isDraw]);

  const resetGame = () => {
    setSquares(Array(9).fill(null));
    setXIsNext(true);
  };

  const resetScore = () => {
    setScore({ x: 0, o: 0, draw: 0 });
    resetGame();
  };

  const status = winner
    ? `🎉 Winner: ${winner}`
    : isDraw
    ? "😄 It's a Draw!"
    : `Next Player: ${xIsNext ? "X" : "O"}`;

  return (
    <motion.div
      className="game-container"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
    >
      <motion.h1
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        Tic Tac Toe 🎵
      </motion.h1>

      <div className="mode-toggle">
        <label>
          <input
            type="checkbox"
            checked={vsAI}
            onChange={(e) => setVsAI(e.target.checked)}
          />
          vs AI Mode
        </label>
      </div>

      <Board squares={squares} onClick={handleClick} />

      <motion.div
        className="status"
        key={status}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {status}
      </motion.div>

      <div className="scoreboard">
        <p>🧑 You (X): {score.x}</p>
        <p>🤖 AI (O): {score.o}</p>
        <p>🤝 Draw: {score.draw}</p>
      </div>

      <div className="btns">
        <button onClick={resetGame}>Restart Game</button>
        <button onClick={resetScore}>Reset Score</button>
      </div>
    </motion.div>
  );
}

// ✅ Winner logic
function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let [a, b, c] of lines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}

// 🧠 Simple AI logic
function getBestMove(squares) {
  const emptyIndices = squares
    .map((v, i) => (v === null ? i : null))
    .filter((v) => v !== null);

  for (let i of emptyIndices) {
    const copy = squares.slice();
    copy[i] = "O";
    if (calculateWinner(copy) === "O") return i;
  }

  for (let i of emptyIndices) {
    const copy = squares.slice();
    copy[i] = "X";
    if (calculateWinner(copy) === "X") return i;
  }

  if (emptyIndices.length > 0) {
    return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  }

  return -1;
}

export default App;
