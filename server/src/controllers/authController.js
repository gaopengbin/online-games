import User from '../models/User.js';
import { generateToken } from '../middleware/auth.js';

// 用户注册
export function register(req, res) {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: '用户名和密码不能为空' });
  }

  if (username.length < 2 || username.length > 20) {
    return res.status(400).json({ error: '用户名长度应为 2-20 个字符' });
  }

  if (password.length < 4) {
    return res.status(400).json({ error: '密码长度至少为 4 个字符' });
  }

  try {
    const user = User.create(username, password);
    const token = generateToken(user);
    res.json({ 
      message: '注册成功',
      user: { id: user.id, username: user.username },
      token 
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

// 用户登录
export function login(req, res) {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: '用户名和密码不能为空' });
  }

  const user = User.findByUsername(username);

  if (!user) {
    return res.status(401).json({ error: '用户名或密码错误' });
  }

  if (!User.verifyPassword(password, user.password)) {
    return res.status(401).json({ error: '用户名或密码错误' });
  }

  const token = generateToken(user);
  res.json({
    message: '登录成功',
    user: { 
      id: user.id, 
      username: user.username,
      wins: user.wins,
      losses: user.losses,
      draws: user.draws
    },
    token
  });
}

// 获取当前用户信息
export function getProfile(req, res) {
  const user = User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ error: '用户不存在' });
  }
  res.json({ user });
}

// 获取排行榜
export function getLeaderboard(req, res) {
  const leaderboard = User.getLeaderboard(20);
  res.json({ leaderboard });
}
