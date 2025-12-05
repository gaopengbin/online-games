import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';
import { getRoomList, createRoom, joinRoom } from '../services/socket';
import { login as apiLogin, register as apiRegister } from '../services/api';
import GameRoom from './GameRoom';
import './LobbyPage.css';

export default function LobbyPage() {
  const { user, login, logout } = useAuth();
  const { connected, onlineCount, on } = useSocket();
  const [rooms, setRooms] = useState([]);
  const [currentRoom, setCurrentRoom] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  // 获取房间列表
  useEffect(() => {
    if (connected) {
      getRoomList(({ rooms }) => {
        setRooms(rooms || []);
      });
    }
  }, [connected]);

  // 监听房间列表更新
  useEffect(() => {
    const unsubscribe = on('room:list:update', (updatedRooms) => {
      setRooms(updatedRooms || []);
    });
    return unsubscribe;
  }, [on]);

  // 创建房间
  const handleCreateRoom = () => {
    setLoading(true);
    setError('');
    
    createRoom('tictactoe', (response) => {
      setLoading(false);
      if (response.error) {
        setError(response.error);
      } else {
        setCurrentRoom(response.room);
      }
    });
  };

  // 加入房间
  const handleJoinRoom = (roomId) => {
    setLoading(true);
    setError('');
    
    joinRoom(roomId, (response) => {
      setLoading(false);
      if (response.error) {
        setError(response.error);
      } else {
        setCurrentRoom(response.room);
      }
    });
  };

  // 离开房间回调
  const handleLeaveRoom = () => {
    setCurrentRoom(null);
  };

  // 处理登录/注册
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoading(true);

    try {
      const data = isRegister
        ? await apiRegister(loginForm.username, loginForm.password)
        : await apiLogin(loginForm.username, loginForm.password);
      
      login(data.user);
      setShowLoginModal(false);
      setLoginForm({ username: '', password: '' });
      // 重新连接 socket 以更新用户信息
      window.location.reload();
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 如果在房间中，显示游戏房间
  if (currentRoom) {
    return <GameRoom room={currentRoom} onLeave={handleLeaveRoom} />;
  }

  return (
    <div className="lobby-page">
      <div className="container">
        {/* 顶部导航 */}
        <header className="lobby-header">
          <div className="header-left">
            <h1>🎮 游戏大厅</h1>
            <span className="online-badge">
              {connected ? `🟢 ${onlineCount} 人在线` : '🔴 连接中...'}
            </span>
          </div>
          <div className="header-right">
            {user ? (
              <>
                <span className="user-info">
                  👤 {user.username}
                  {user.wins !== undefined && (
                    <span className="user-stats">
                      ({user.wins}胜 {user.losses}负 {user.draws}平)
                    </span>
                  )}
                </span>
                <button className="btn btn-secondary" onClick={logout}>
                  退出登录
                </button>
              </>
            ) : (
              <button className="btn btn-primary" onClick={() => setShowLoginModal(true)}>
                登录/注册
              </button>
            )}
          </div>
        </header>

        {/* 错误提示 */}
        {error && <div className="error-banner">{error}</div>}

        {/* 创建房间 */}
        <div className="card create-room-card">
          <h2>开始游戏</h2>
          <p>创建一个新房间，等待其他玩家加入</p>
          <button
            className="btn btn-primary"
            onClick={handleCreateRoom}
            disabled={loading || !connected}
          >
            {loading ? '创建中...' : '创建房间'}
          </button>
        </div>

        {/* 房间列表 */}
        <div className="card rooms-card">
          <h2>可加入的房间</h2>
          {rooms.length === 0 ? (
            <div className="empty-rooms">
              <p>暂无可加入的房间</p>
              <p className="hint">创建一个房间开始游戏吧！</p>
            </div>
          ) : (
            <div className="room-list">
              {rooms.map((room) => (
                <div key={room.id} className="room-item">
                  <div className="room-info">
                    <span className="room-host">🏠 {room.host} 的房间</span>
                    <span className="room-game">井字棋</span>
                    <span className="room-players">{room.playerCount}/2 玩家</span>
                  </div>
                  <button
                    className="btn btn-primary"
                    onClick={() => handleJoinRoom(room.id)}
                    disabled={loading}
                  >
                    加入
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 登录/注册模态框 */}
        {showLoginModal && (
          <div className="modal-overlay" onClick={() => setShowLoginModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{isRegister ? '创建账号' : '登录'}</h2>
                <button className="modal-close" onClick={() => setShowLoginModal(false)}>×</button>
              </div>
              <form onSubmit={handleLoginSubmit}>
                <div className="form-group">
                  <label htmlFor="username">用户名</label>
                  <input
                    type="text"
                    id="username"
                    className="input"
                    value={loginForm.username}
                    onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                    placeholder="输入用户名"
                    required
                    minLength={2}
                    maxLength={20}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="password">密码</label>
                  <input
                    type="password"
                    id="password"
                    className="input"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    placeholder="输入密码"
                    required
                    minLength={4}
                  />
                </div>
                {loginError && <p className="error-message">{loginError}</p>}
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? '处理中...' : isRegister ? '注册' : '登录'}
                </button>
              </form>
              <div className="modal-footer">
                {isRegister ? (
                  <p>
                    已有账号？{' '}
                    <button onClick={() => setIsRegister(false)}>立即登录</button>
                  </p>
                ) : (
                  <p>
                    没有账号？{' '}
                    <button onClick={() => setIsRegister(true)}>注册账号</button>
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
