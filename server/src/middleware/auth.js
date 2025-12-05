import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// 生成 JWT Token
export function generateToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// 验证 JWT Token
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

// Express 中间件 - 验证请求
export function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: '未提供认证令牌' });
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);

  if (!decoded) {
    return res.status(401).json({ error: '无效的认证令牌' });
  }

  req.user = decoded;
  next();
}

// Socket.IO 中间件 - 验证连接（支持游客模式）
export function socketAuthMiddleware(socket, next) {
  const token = socket.handshake.auth.token;

  if (!token) {
    // 没有 token，作为游客用户
    socket.user = {
      id: `guest_${socket.id}`,
      username: `游客${Math.floor(Math.random() * 10000)}`,
      isGuest: true
    };
    return next();
  }

  const decoded = verifyToken(token);

  if (!decoded) {
    // token 无效，也作为游客用户
    socket.user = {
      id: `guest_${socket.id}`,
      username: `游客${Math.floor(Math.random() * 10000)}`,
      isGuest: true
    };
    return next();
  }

  socket.user = { ...decoded, isGuest: false };
  next();
}
