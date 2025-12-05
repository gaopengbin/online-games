import RoomManager from './roomManager.js';
import TicTacToe from './ticTacToe.js';
import User from '../models/User.js';
import Game from '../models/Game.js';

// 在线用户映射 (userId -> socketId)
const onlineUsers = new Map();

export function setupSocketHandlers(io) {
  io.on('connection', (socket) => {
    const user = socket.user;
    console.log(`用户连接: ${user.username} (${socket.id})`);
    
    // 记录用户在线状态
    onlineUsers.set(user.id, socket.id);
    
    // 广播在线用户数
    io.emit('online:count', onlineUsers.size);

    // 获取房间列表
    socket.on('room:list', (callback) => {
      const rooms = RoomManager.getAvailableRooms();
      callback({ rooms });
    });

    // 创建房间
    socket.on('room:create', (data, callback) => {
      const { gameType = 'tictactoe' } = data || {};
      
      // 检查用户是否已在房间中
      const existingRoom = RoomManager.findUserRoom(user.id);
      if (existingRoom) {
        return callback({ error: '你已在一个房间中' });
      }

      const room = RoomManager.createRoom(user, gameType);
      socket.join(room.id);
      
      // 创建游戏记录
      Game.create(room.id, user.id, gameType);
      
      callback({ room });
      
      // 通知所有人房间列表更新
      io.emit('room:list:update', RoomManager.getAvailableRooms());
    });

    // 加入房间
    socket.on('room:join', (data, callback) => {
      const { roomId } = data;
      
      if (!roomId) {
        return callback({ error: '请提供房间ID' });
      }

      const result = RoomManager.joinRoom(roomId, user);
      
      if (result.error) {
        return callback({ error: result.error });
      }

      socket.join(roomId);
      
      // 更新游戏记录
      const gameRecord = Game.findByRoomId(roomId);
      if (gameRecord) {
        Game.joinGame(gameRecord.id, user.id);
      }
      
      callback({ room: result.room });
      
      // 通知房间内的其他玩家
      socket.to(roomId).emit('room:player:joined', {
        player: { id: user.id, username: user.username }
      });

      // 如果房间已满，自动开始游戏
      if (result.room.players.length === 2) {
        startGame(io, result.room);
      }
      
      // 更新房间列表
      io.emit('room:list:update', RoomManager.getAvailableRooms());
    });

    // 离开房间
    socket.on('room:leave', (callback) => {
      const room = RoomManager.findUserRoom(user.id);
      
      if (!room) {
        return callback && callback({ error: '你不在任何房间中' });
      }

      const roomId = room.id;
      const wasPlaying = room.status === 'playing';
      
      socket.leave(roomId);
      const result = RoomManager.leaveRoom(roomId, user.id);
      
      if (result && !result.deleted) {
        // 通知房间内的其他玩家
        io.to(roomId).emit('room:player:left', {
          player: { id: user.id, username: user.username },
          room: result.room
        });
        
        // 如果游戏进行中，对方获胜
        if (wasPlaying) {
          io.to(roomId).emit('game:opponent:left', {
            message: `${user.username} 离开了游戏，你获胜了！`
          });
        }
      }
      
      callback && callback({ success: true });
      
      // 更新房间列表
      io.emit('room:list:update', RoomManager.getAvailableRooms());
    });

    // 游戏操作 (井字棋落子)
    socket.on('game:move', (data, callback) => {
      const { position } = data;
      const room = RoomManager.findUserRoom(user.id);
      
      if (!room) {
        return callback({ error: '你不在任何房间中' });
      }

      if (room.status !== 'playing') {
        return callback({ error: '游戏尚未开始' });
      }

      const result = TicTacToe.makeMove(room.gameState, user.id, position);
      
      if (result.error) {
        return callback({ error: result.error });
      }

      // 广播游戏状态更新
      io.to(room.id).emit('game:state:update', {
        gameState: room.gameState
      });

      // 检查游戏是否结束
      const gameResult = TicTacToe.getResult(room.gameState);
      if (gameResult.status !== 'playing') {
        handleGameEnd(io, room, gameResult);
      }

      callback({ success: true });
    });

    // 再来一局
    socket.on('game:rematch', (callback) => {
      const room = RoomManager.findUserRoom(user.id);
      
      if (!room || room.status !== 'finished') {
        return callback && callback({ error: '无法重新开始游戏' });
      }

      if (room.players.length !== 2) {
        return callback && callback({ error: '需要两名玩家' });
      }

      // 重置游戏
      startGame(io, room);
      callback && callback({ success: true });
    });

    // 断开连接
    socket.on('disconnect', () => {
      console.log(`用户断开: ${user.username}`);
      
      // 移除在线用户
      onlineUsers.delete(user.id);
      io.emit('online:count', onlineUsers.size);
      
      // 处理房间
      const room = RoomManager.findUserRoom(user.id);
      if (room) {
        const roomId = room.id;
        const wasPlaying = room.status === 'playing';
        
        RoomManager.leaveRoom(roomId, user.id);
        
        // 通知房间内的其他玩家
        socket.to(roomId).emit('room:player:left', {
          player: { id: user.id, username: user.username }
        });
        
        if (wasPlaying) {
          io.to(roomId).emit('game:opponent:left', {
            message: `${user.username} 断开连接，你获胜了！`
          });
        }
        
        // 更新房间列表
        io.emit('room:list:update', RoomManager.getAvailableRooms());
      }
    });
  });
}

// 开始游戏
function startGame(io, room) {
  const [player1, player2] = room.players;
  room.gameState = TicTacToe.createGameState(player1, player2);
  room.status = 'playing';
  
  RoomManager.updateRoom(room.id, {
    status: 'playing',
    gameState: room.gameState
  });

  io.to(room.id).emit('game:start', {
    gameState: room.gameState,
    message: '游戏开始！'
  });
}

// 处理游戏结束
function handleGameEnd(io, room, gameResult) {
  room.status = 'finished';
  RoomManager.updateRoom(room.id, { status: 'finished' });

  // 更新用户统计
  if (gameResult.status === 'finished') {
    User.updateStats(gameResult.winner.id, 'win');
    User.updateStats(gameResult.loser.id, 'loss');
    
    // 更新游戏记录
    const gameRecord = Game.findByRoomId(room.id);
    if (gameRecord) {
      Game.finishGame(gameRecord.id, gameResult.winner.id, room.gameState);
    }
  } else if (gameResult.status === 'draw') {
    gameResult.players.forEach(p => User.updateStats(p.id, 'draw'));
    
    // 更新游戏记录
    const gameRecord = Game.findByRoomId(room.id);
    if (gameRecord) {
      Game.finishGame(gameRecord.id, null, room.gameState);
    }
  }

  io.to(room.id).emit('game:end', {
    result: gameResult,
    gameState: room.gameState
  });
}
