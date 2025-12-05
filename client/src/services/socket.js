import { io } from 'socket.io-client';
import { getToken } from './api';

let socket = null;

// 连接 Socket（支持游客模式）
export function connectSocket() {
  if (socket?.connected) {
    return socket;
  }

  const token = getToken();

  socket = io('http://localhost:3000', {
    auth: { token: token || null },
    transports: ['websocket', 'polling']
  });

  socket.on('connect', () => {
    console.log('Socket 连接成功');
  });

  socket.on('connect_error', (error) => {
    console.error('Socket 连接错误:', error.message);
  });

  socket.on('disconnect', (reason) => {
    console.log('Socket 断开:', reason);
  });

  return socket;
}

// 断开 Socket
export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

// 获取 Socket 实例
export function getSocket() {
  return socket;
}

// 获取房间列表
export function getRoomList(callback) {
  if (!socket) return;
  socket.emit('room:list', callback);
}

// 创建房间
export function createRoom(gameType, callback) {
  if (!socket) return;
  socket.emit('room:create', { gameType }, callback);
}

// 加入房间
export function joinRoom(roomId, callback) {
  if (!socket) return;
  socket.emit('room:join', { roomId }, callback);
}

// 离开房间
export function leaveRoom(callback) {
  if (!socket) return;
  socket.emit('room:leave', callback);
}

// 游戏移动
export function makeMove(position, callback) {
  if (!socket) return;
  socket.emit('game:move', { position }, callback);
}

// 再来一局
export function requestRematch(callback) {
  if (!socket) return;
  socket.emit('game:rematch', callback);
}

export default {
  connectSocket,
  disconnectSocket,
  getSocket,
  getRoomList,
  createRoom,
  joinRoom,
  leaveRoom,
  makeMove,
  requestRematch
};
