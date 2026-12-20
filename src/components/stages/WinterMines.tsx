import React, { useState } from 'react';
import { Bomb, Snowflake, Flag, RotateCcw } from 'lucide-react';
import { sounds } from '../../utils/soundEffects';

interface Props {
  onComplete: () => void;
}

interface Cell {
  row: number;
  col: number;
  isMine: boolean;
  isOpen: boolean;
  isFlagged: boolean;
  neighbors: number;
}

const SIZE = 6;
const MINES_COUNT = 5;

function createBoard(): Cell[][] {
  const board: Cell[][] = Array.from({ length: SIZE }, (_, r) =>
    Array.from({ length: SIZE }, (_, c) => ({
      row: r,
      col: c,
      isMine: false,
      isOpen: false,
      isFlagged: false,
      neighbors: 0,
    }))
  );

  let placed = 0;
  while (placed < MINES_COUNT) {
    const r = Math.floor(Math.random() * SIZE);
    const c = Math.floor(Math.random() * SIZE);
    if (!board[r][c].isMine) {
      board[r][c].isMine = true;
      placed++;
    }
  }

  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c].isMine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc].isMine) {
            count++;
          }
        }
      }
      board[r][c].neighbors = count;
    }
  }

  return board;
}

export const WinterMines: React.FC<Props> = ({ onComplete }) => {
  const [board, setBoard] = useState<Cell[][]>(() => createBoard());
  const [gameOver, setGameOver] = useState(false);

  const revealCell = (r: number, c: number) => {
    if (gameOver || board[r][c].isOpen || board[r][c].isFlagged) return;

    const newBoard = board.map((row) => row.map((cell) => ({ ...cell })));

    if (newBoard[r][c].isMine) {
      sounds.playError();
      newBoard[r][c].isOpen = true;
      setBoard(newBoard);
      setGameOver(true);
      return;
    }

    const floodFill = (row: number, col: number) => {
      if (row < 0 || row >= SIZE || col < 0 || col >= SIZE) return;
      const cell = newBoard[row][col];
      if (cell.isOpen || cell.isMine || cell.isFlagged) return;
      cell.isOpen = true;
      if (cell.neighbors === 0) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            floodFill(row + dr, col + dc);
          }
        }
      }
    };

    floodFill(r, c);
    setBoard(newBoard);

    const safeOpened = newBoard.flat().filter((cell) => !cell.isMine && cell.isOpen).length;
    if (safeOpened === SIZE * SIZE - MINES_COUNT) {
      sounds.playSuccess();
      onComplete();
    } else {
      sounds.playClick();
    }
  };

  const toggleFlag = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (gameOver || board[r][c].isOpen) return;
    sounds.playClick();
    const newBoard = board.map((row) => row.map((cell) => ({ ...cell })));
    newBoard[r][c].isFlagged = !newBoard[r][c].isFlagged;
    setBoard(newBoard);
  };

  const reset = () => {
    sounds.playClick();
    setBoard(createBoard());
    setGameOver(false);
  };

  return (
    <div className="pixel-box p-6 space-y-5 text-center">
      <div className="flex items-center justify-between border-b-2 border-slate-700 pb-4">
        <div className="flex items-center gap-2 text-cyan-400 font-bold text-xl">
          <Snowflake className="w-6 h-6" />
          <span>Етап 4: Розчисти снігове поле</span>
        </div>
        <span className="text-sm text-amber-300">Мін: {MINES_COUNT} (ПКМ — прапорець)</span>
      </div>

      <p className="text-slate-300">
        Під снігом заховані міни. Відкрий усі безпечні клітинки, щоб підійти до стіни сейфа.
      </p>

      <div className="inline-grid grid-cols-6 gap-1.5 bg-slate-900 p-3 border-2 border-slate-700">
        {board.map((row, r) =>
          row.map((cell, c) => (
            <button
              key={`${r}-${c}`}
              onClick={() => revealCell(r, c)}
              onContextMenu={(e) => toggleFlag(e, r, c)}
              className={`w-11 h-11 sm:w-12 sm:h-12 font-bold text-lg flex items-center justify-center cursor-pointer ${
                cell.isOpen
                  ? cell.isMine
                    ? 'bg-red-600 text-white'
                    : 'bg-slate-800 border border-slate-700 text-cyan-300'
                  : 'pixel-btn bg-slate-600 hover:bg-slate-500'
              }`}
            >
              {cell.isOpen ? (
                cell.isMine ? (
                  <Bomb className="w-6 h-6" />
                ) : cell.neighbors > 0 ? (
                  cell.neighbors
                ) : (
                  ''
                )
              ) : cell.isFlagged ? (
                <Flag className="w-5 h-5 text-amber-400 fill-amber-400" />
              ) : null}
            </button>
          ))
        )}
      </div>

      {gameOver && (
        <div className="space-y-3 pt-2">
          <p className="text-red-400 font-bold text-lg">Бум! Ти наступив на міну(</p>
          <button
            onClick={reset}
            className="pixel-btn px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Спробувати ще раз</span>
          </button>
        </div>
      )}
    </div>
  );
};