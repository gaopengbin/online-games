# 多人在线游戏平台

一个支持多人实时对战的游戏平台，目前包含井字棋(Tic-Tac-Toe)游戏。

## 功能特性

- 🎮 **多人实时对战** - 基于 Socket.IO 的实时通信
- 👥 **游客模式** - 无需登录即可开始游戏
- 👤 **用户系统** - 注册、登录、战绩统计（可选）
- 🏠 **房间系统** - 创建房间、加入房间、房间列表
- 🎯 **井字棋游戏** - 经典的双人对战游戏
- 📊 **排行榜** - 玩家战绩排名
- 💾 **数据持久化** - SQLite 轻量级数据库

## 技术栈

### 后端
- Node.js + Express
- Socket.IO (实时通信)
- SQLite + better-sqlite3 (数据库)
- JWT (身份认证)
- bcryptjs (密码加密)

### 前端
- React 18
- Vite (构建工具)
- Socket.IO Client
- CSS3 (样式)

## 快速开始

### 1. 安装依赖

```bash
# 安装后端依赖
cd server
npm install

# 安装前端依赖
cd ../client
npm install
```

### 2. 启动服务器

```bash
# 启动后端服务器 (端口 3000)
cd server
npm run dev

# 在新的终端窗口中启动前端开发服务器 (端口 5173)
cd client
npm run dev
```

### 3. 访问游戏

打开浏览器访问 http://localhost:5173

**注意**：
- 无需登录即可以游客身份开始游戏
- 如果想保存战绩数据，可点击右上角“登录/注册”按钮
- 推荐使用两个浏览器窗口或隐身模式测试双人对战功能

## 项目结构

```
online-games/
├── server/                 # 后端服务器
│   ├── src/
│   │   ├── models/        # 数据模型 (User, Game, Database)
│   │   ├── controllers/   # 业务控制器
│   │   ├── socket/        # Socket.IO 事件处理
│   │   ├── middleware/    # 中间件 (认证)
│   │   └── utils/         # 工具函数
│   ├── data/              # SQLite 数据库文件
│   ├── package.json
│   └── server.js          # 服务器入口
├── client/                 # 前端应用
│   ├── src/
│   │   ├── components/    # React 组件
│   │   ├── pages/         # 页面组件
│   │   ├── services/      # API 和 Socket 服务
│   │   ├── hooks/         # 自定义 Hooks
│   │   └── utils/         # 工具函数
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## API 接口

### REST API

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/auth/register | 用户注册 |
| POST | /api/auth/login | 用户登录 |
| GET | /api/auth/profile | 获取用户信息 |
| GET | /api/leaderboard | 获取排行榜 |

### Socket.IO 事件

#### 客户端 → 服务器
- `room:list` - 获取房间列表
- `room:create` - 创建房间
- `room:join` - 加入房间
- `room:leave` - 离开房间
- `game:move` - 游戏操作
- `game:rematch` - 再来一局

#### 服务器 → 客户端
- `online:count` - 在线人数更新
- `room:list:update` - 房间列表更新
- `room:player:joined` - 玩家加入房间
- `room:player:left` - 玩家离开房间
- `game:start` - 游戏开始
- `game:state:update` - 游戏状态更新
- `game:end` - 游戏结束
- `game:opponent:left` - 对手离开

## 游戏规则

### 井字棋 (Tic-Tac-Toe)

1. 两名玩家轮流在 3×3 的棋盘上放置自己的符号（❌ 或 ⭕）
2. 先在横、竖或对角线上连成三个相同符号的玩家获胜
3. 如果棋盘填满且没有获胜者，则为平局

## 扩展游戏

该平台设计支持扩展更多游戏类型，只需：

1. 在 `server/src/socket/` 添加新游戏逻辑
2. 在 `client/src/components/` 添加新游戏 UI 组件
3. 在房间创建时指定游戏类型

## 许可证

MIT License
