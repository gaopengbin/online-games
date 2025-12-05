import { useState, useEffect, useCallback } from 'react';
import { connectSocket, getSocket, disconnectSocket } from '../services/socket';

export function useSocket() {
  const [connected, setConnected] = useState(false);
  const [onlineCount, setOnlineCount] = useState(0);

  useEffect(() => {
    try {
      const socket = connectSocket();
      
      socket.on('connect', () => {
        setConnected(true);
      });

      socket.on('disconnect', () => {
        setConnected(false);
      });

      socket.on('online:count', (count) => {
        setOnlineCount(count);
      });

      return () => {
        // 不在这里断开，让其他组件可以继续使用
      };
    } catch (error) {
      console.error('Socket 连接失败:', error);
    }
  }, []);

  const emit = useCallback((event, data, callback) => {
    const socket = getSocket();
    if (socket) {
      socket.emit(event, data, callback);
    }
  }, []);

  const on = useCallback((event, handler) => {
    const socket = getSocket();
    if (socket) {
      socket.on(event, handler);
      return () => socket.off(event, handler);
    }
    return () => {};
  }, []);

  const off = useCallback((event, handler) => {
    const socket = getSocket();
    if (socket) {
      socket.off(event, handler);
    }
  }, []);

  return { connected, onlineCount, emit, on, off };
}
