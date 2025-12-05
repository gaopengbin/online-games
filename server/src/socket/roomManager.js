import { v4 as uuidv4 } from 'uuid';

// 内存中存储房间信息（实时状态不需要持久化）
const rooms = new Map();

export const RoomManager = {
  // 创建房间
  createRoom(hostUser, gameType = 'tictactoe') {
    const roomId = uuidv4().slice(0, 8);
    const room = {
      id: roomId,
      host: hostUser,
      players: [hostUser],
      gameType,
      status: 'waiting', // waiting, playing, finished
      createdAt: Date.now(),
      gameState: null
    };
    rooms.set(roomId, room);
    return room;
  },

  // 加入房间
  joinRoom(roomId, user) {
    const room = rooms.get(roomId);
    if (!room) {
      return { error: '房间不存在' };
    }
    if (room.status !== 'waiting') {
      return { error: '游戏已开始或已结束' };
    }
    if (room.players.length >= 2) {
      return { error: '房间已满' };
    }
    if (room.players.some(p => p.id === user.id)) {
      return { error: '你已在此房间中' };
    }
    room.players.push(user);
    return { room };
  },

  // 离开房间
  leaveRoom(roomId, userId) {
    const room = rooms.get(roomId);
    if (!room) return null;

    room.players = room.players.filter(p => p.id !== userId);
    
    // 如果房间空了，删除房间
    if (room.players.length === 0) {
      rooms.delete(roomId);
      return { deleted: true };
    }

    // 如果房主离开，转移房主
    if (room.host.id === userId && room.players.length > 0) {
      room.host = room.players[0];
    }

    return { room };
  },

  // 获取房间
  getRoom(roomId) {
    return rooms.get(roomId);
  },

  // 更新房间状态
  updateRoom(roomId, updates) {
    const room = rooms.get(roomId);
    if (room) {
      Object.assign(room, updates);
    }
    return room;
  },

  // 获取所有可加入的房间
  getAvailableRooms() {
    const availableRooms = [];
    for (const room of rooms.values()) {
      if (room.status === 'waiting' && room.players.length < 2) {
        availableRooms.push({
          id: room.id,
          host: room.host.username,
          gameType: room.gameType,
          playerCount: room.players.length,
          createdAt: room.createdAt
        });
      }
    }
    return availableRooms;
  },

  // 删除房间
  deleteRoom(roomId) {
    rooms.delete(roomId);
  },

  // 通过用户 ID 查找用户所在的房间
  findUserRoom(userId) {
    for (const room of rooms.values()) {
      if (room.players.some(p => p.id === userId)) {
        return room;
      }
    }
    return null;
  }
};

export default RoomManager;
