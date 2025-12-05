const API_BASE = '/api';

// 获取存储的 token
export function getToken() {
  return localStorage.getItem('token');
}

// 设置 token
export function setToken(token) {
  localStorage.setItem('token', token);
}

// 清除 token
export function clearToken() {
  localStorage.removeItem('token');
}

// 获取存储的用户信息
export function getStoredUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

// 存储用户信息
export function setStoredUser(user) {
  localStorage.setItem('user', JSON.stringify(user));
}

// 清除用户信息
export function clearStoredUser() {
  localStorage.removeItem('user');
}

// 通用请求方法
async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || '请求失败');
  }

  return data;
}

// 用户注册
export async function register(username, password) {
  const data = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  });
  setToken(data.token);
  setStoredUser(data.user);
  return data;
}

// 用户登录
export async function login(username, password) {
  const data = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  });
  setToken(data.token);
  setStoredUser(data.user);
  return data;
}

// 获取用户信息
export async function getProfile() {
  return request('/auth/profile');
}

// 获取排行榜
export async function getLeaderboard() {
  return request('/leaderboard');
}

// 登出
export function logout() {
  clearToken();
  clearStoredUser();
}
