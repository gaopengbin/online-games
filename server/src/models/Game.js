import db from './database.js';

export const Game = {
  // 创建游戏记录
  create(roomId, player1Id, gameType = 'tictactoe') {
    const stmt = db.prepare(`
      INSERT INTO games (room_id, player1_id, game_type, status) 
      VALUES (?, ?, ?, 'waiting')
    `);
    const result = stmt.run(roomId, player1Id, gameType);
    return { id: result.lastInsertRowid, roomId, player1Id, gameType };
  },

  // 玩家加入游戏
  joinGame(gameId, player2Id) {
    const stmt = db.prepare(`
      UPDATE games SET player2_id = ?, status = 'playing' WHERE id = ?
    `);
    stmt.run(player2Id, gameId);
  },

  // 结束游戏
  finishGame(gameId, winnerId, gameData) {
    const stmt = db.prepare(`
      UPDATE games 
      SET winner_id = ?, game_data = ?, status = 'finished', finished_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    stmt.run(winnerId, JSON.stringify(gameData), gameId);
  },

  // 根据房间 ID 查找游戏
  findByRoomId(roomId) {
    const stmt = db.prepare('SELECT * FROM games WHERE room_id = ? ORDER BY created_at DESC LIMIT 1');
    return stmt.get(roomId);
  },

  // 获取用户游戏历史
  getUserHistory(userId, limit = 20) {
    const stmt = db.prepare(`
      SELECT g.*, 
             u1.username as player1_name,
             u2.username as player2_name,
             w.username as winner_name
      FROM games g
      LEFT JOIN users u1 ON g.player1_id = u1.id
      LEFT JOIN users u2 ON g.player2_id = u2.id
      LEFT JOIN users w ON g.winner_id = w.id
      WHERE g.player1_id = ? OR g.player2_id = ?
      ORDER BY g.created_at DESC
      LIMIT ?
    `);
    return stmt.all(userId, userId, limit);
  }
};

export default Game;
