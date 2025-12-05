import db from './database.js';
import bcrypt from 'bcryptjs';

export const User = {
  // 创建新用户
  create(username, password) {
    const hashedPassword = bcrypt.hashSync(password, 10);
    const stmt = db.prepare('INSERT INTO users (username, password) VALUES (?, ?)');
    try {
      const result = stmt.run(username, hashedPassword);
      return { id: result.lastInsertRowid, username };
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        throw new Error('用户名已存在');
      }
      throw error;
    }
  },

  // 根据用户名查找用户
  findByUsername(username) {
    const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
    return stmt.get(username);
  },

  // 根据 ID 查找用户
  findById(id) {
    const stmt = db.prepare('SELECT id, username, wins, losses, draws, created_at FROM users WHERE id = ?');
    return stmt.get(id);
  },

  // 验证密码
  verifyPassword(plainPassword, hashedPassword) {
    return bcrypt.compareSync(plainPassword, hashedPassword);
  },

  // 更新用户统计
  updateStats(userId, result) {
    const field = result === 'win' ? 'wins' : result === 'loss' ? 'losses' : 'draws';
    const stmt = db.prepare(`UPDATE users SET ${field} = ${field} + 1 WHERE id = ?`);
    stmt.run(userId);
  },

  // 获取排行榜
  getLeaderboard(limit = 10) {
    const stmt = db.prepare(`
      SELECT id, username, wins, losses, draws, 
             (wins * 3 + draws) as score
      FROM users 
      ORDER BY score DESC 
      LIMIT ?
    `);
    return stmt.all(limit);
  }
};

export default User;
