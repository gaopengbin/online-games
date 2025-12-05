import './TicTacToe.css';

export default function TicTacToe({ board, onCellClick, disabled, playerSymbol }) {
  const renderCell = (index) => {
    const value = board[index];
    const isEmpty = value === null;
    
    return (
      <button
        key={index}
        className={`cell ${value ? `cell-${value.toLowerCase()}` : ''} ${
          isEmpty && !disabled ? 'cell-clickable' : ''
        }`}
        onClick={() => isEmpty && !disabled && onCellClick(index)}
        disabled={!isEmpty || disabled}
      >
        {value && (
          <span className="cell-value">
            {value === 'X' ? '❌' : '⭕'}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="tictactoe">
      <div className="board">
        {Array(9).fill(null).map((_, index) => renderCell(index))}
      </div>
      {playerSymbol && (
        <div className="your-symbol">
          你的符号: {playerSymbol === 'X' ? '❌' : '⭕'}
        </div>
      )}
    </div>
  );
}
