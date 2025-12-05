import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { login as apiLogin, register as apiRegister } from '../services/api';
import './LoginPage.css';

export default function LoginPage() {
  const { login } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = isRegister
        ? await apiRegister(username, password)
        : await apiLogin(username, password);
      
      login(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <h1>🎮 多人游戏平台</h1>
          <p>与好友一起在线对战</p>
        </div>

        <div className="card login-card">
          <h2>{isRegister ? '创建账号' : '登录'}</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="username">用户名</label>
              <input
                type="text"
                id="username"
                className="input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="输入密码"
                required
                minLength={4}
              />
            </div>

            {error && <p className="error-message">{error}</p>}

            <button
              type="submit"
              className="btn btn-primary login-btn"
              disabled={loading}
            >
              {loading ? '处理中...' : isRegister ? '注册' : '登录'}
            </button>
          </form>

          <div className="login-switch">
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
    </div>
  );
}
