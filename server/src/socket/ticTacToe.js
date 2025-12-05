// 井字棋游戏逻辑

export const TicTacToe = {
  // 创建初始游戏状态
  createGameState(player1, player2) {
    return {
      board: Array(9).fill(null), // 3x3 棋盘
      currentPlayer: player1.id,  // 当前玩家
      players: {
        X: player1,  // X 先手
        O: player2   // O 后手
      },
      winner: null,
      isDraw: false,
      moves: []
    };
  },

  // 执行移动
  makeMove(gameState, playerId, position) {
    // 验证是否轮到该玩家
    if (gameState.currentPlayer !== playerId) {
      return { error: '还没轮到你' };
    }

    // 验证位置是否有效
    if (position < 0 || position > 8) {
      return { error: '无效的位置' };
    }

    // 验证位置是否已被占用
    if (gameState.board[position] !== null) {
      return { error: '此位置已被占用' };
    }

    // 验证游戏是否已结束
    if (gameState.winner || gameState.isDraw) {
      return { error: '游戏已结束' };
    }

    // 确定当前玩家的符号
    const symbol = gameState.players.X.id === playerId ? 'X' : 'O';

    // 执行移动
    gameState.board[position] = symbol;
    gameState.moves.push({ playerId, position, symbol, time: Date.now() });

    // 检查胜负
    const winner = this.checkWinner(gameState.board);
    if (winner) {
      gameState.winner = winner === 'X' ? gameState.players.X : gameState.players.O;
    } else if (this.checkDraw(gameState.board)) {
      gameState.isDraw = true;
    } else {
      // 切换玩家
      gameState.currentPlayer = 
        gameState.players.X.id === playerId 
          ? gameState.players.O.id 
          : gameState.players.X.id;
    }

    return { success: true, gameState };
  },

  // 检查胜者
  checkWinner(board) {
    const winPatterns = [
      [0, 1, 2], // 横向
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6], // 纵向
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8], // 对角线
      [2, 4, 6]
    ];

    for (const pattern of winPatterns) {
      const [a, b, c] = pattern;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return board[a];
      }
    }
    return null;
  },

  // 检查平局
  checkDraw(board) {
    return board.every(cell => cell !== null);
  },

  // 获取游戏结果
  getResult(gameState) {
    if (gameState.winner) {
      return {
        status: 'finished',
        winner: gameState.winner,
        loser: gameState.winner.id === gameState.players.X.id 
          ? gameState.players.O 
          : gameState.players.X
      };
    }
    if (gameState.isDraw) {
      return {
        status: 'draw',
        players: [gameState.players.X, gameState.players.O]
      };
    }
    return { status: 'playing' };
  }
};

export default TicTacToe;
