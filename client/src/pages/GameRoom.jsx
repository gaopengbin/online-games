import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';
import { leaveRoom, makeMove, requestRematch } from '../services/socket';
import TicTacToe from '../components/TicTacToe';
import './GameRoom.css';

export default function GameRoom({ room, onLeave }) {
  const { user } = useAuth();
  const { on } = useSocket();
  const [gameState, setGameState] = useState(null);
  const [roomData, setRoomData] = useState(room);
  const [message, setMessage] = useState('等待玩家加入...');
  const [gameResult, setGameResult] = useState(null);

  // 监听游戏事件
  useEffect(() => {
    // 玩家加入
    const unsubJoin = on('room:player:joined', ({ player }) => {
      setMessage(`${player.username} 加入了房间`);
      setRoomData(prev => ({
        ...prev,
        players: [...prev.players, player]
      }));
    });

    // 玩家离开
    const unsubLeave = on('room:player:left', ({ player }) => {
      setMessage(`${player.username} 离开了房间`);
      setRoomData(prev => ({
        ...prev,
        players: prev.players.filter(p => p.id !== player.id)
      }));
    });

    // 游戏开始
    const unsubStart = on('game:start', ({ gameState, message }) => {
      setGameState(gameState);
      setGameResult(null);
      setMessage(message);
    });

    // 游戏状态更新
    const unsubUpdate = on('game:state:update', ({ gameState }) => {
      setGameState(gameState);
    });

    // 游戏结束
    const unsubEnd = on('game:end', ({ result, gameState }) => {
      setGameState(gameState);
      setGameResult(result);
      
      if (result.status === 'finished') {
        if (result.winner.id === user.id) {
          setMessage('🎉 恭喜你赢了！');
        } else {
          setMessage('😢 你输了，再接再厉！');
        }
      } else if (result.status === 'draw') {
        setMessage('🤝 平局！');
      }
    });

    // 对手离开
    const unsubOpponentLeft = on('game:opponent:left', ({ message }) => {
      setMessage(message);
      setGameResult({ status: 'opponent_left' });
    });

    return () => {
      unsubJoin();
      unsubLeave();
      unsubStart();
      unsubUpdate();
      unsubEnd();
      unsubOpponentLeft();
    };
  }, [on, user.id]);

  // 处理落子
  const handleMove = (position) => {
    if (!gameState || gameState.currentPlayer !== user.id) return;
    if (gameState.winner || gameState.isDraw) return;

    makeMove(position, (response) => {
      if (response.error) {
        console.error(response.error);
      }
    });
  };

  // 处理离开房间
  const handleLeave = () => {
    leaveRoom(() => {
      onLeave();
    });
  };

  // 处理再来一局
  const handleRematch = () => {
    requestRematch((response) => {
      if (response.error) {
        console.error(response.error);
      }
    });
  };

  // 获取当前玩家符号
  const getPlayerSymbol = () => {
    if (!gameState) return null;
    return gameState.players.X.id === user.id ? 'X' : 'O';
  };

  // 判断是否轮到当前玩家
  const isMyTurn = gameState && gameState.currentPlayer === user.id;

  return (
    <div className="game-room-page">
      <div className="container">
        <div className="game-room-header">
          <button className="btn btn-secondary" onClick={handleLeave}>
            ← 返回大厅
          </button>
          <div className="room-id">房间: {roomData.id}</div>
        </div>

        <div className="game-area">
          {/* 玩家信息 */}
          <div className="players-panel card">
            <h3>玩家</h3>
            <div className="player-list">
              {roomData.players.map((player, index) => (
                <div 
                  key={player.id} 
                  className={`player-item ${
                    gameState?.currentPlayer === player.id ? 'active' : ''
                  }`}
                >
                  <span className="player-symbol">
                    {gameState ? (index === 0 ? '❌' : '⭕') : '👤'}
                  </span>
                  <span className="player-name">
                    {player.username}
                    {player.id === user.id && ' (你)'}
                  </span>
                  {gameState?.currentPlayer === player.id && (
                    <span className="turn-indicator">思考中...</span>
                  )}
                </div>
              ))}
              {roomData.players.length < 2 && (
                <div className="player-item waiting">
                  <span className="player-symbol">⏳</span>
                  <span className="player-name">等待玩家...</span>
                </div>
              )}
            </div>
          </div>

          {/* 游戏区域 */}
          <div className="game-board-container card">
            <div className="game-status">
              <p className="status-message">{message}</p>
              {gameState && !gameResult && (
                <p className="turn-info">
                  {isMyTurn 
                    ? `轮到你了 (${getPlayerSymbol()})` 
                    : '等待对手...'}
                </p>
              )}
            </div>

            {gameState ? (
              <TicTacToe
                board={gameState.board}
                onCellClick={handleMove}
                disabled={!isMyTurn || gameResult !== null}
                playerSymbol={getPlayerSymbol()}
              />
            ) : (
              <div className="waiting-game">
                <div className="spinner"></div>
                <p>等待游戏开始...</p>
              </div>
            )}

            {/* 游戏结束操作 */}
            {gameResult && (
              <div className="game-over-actions">
                <button className="btn btn-primary" onClick={handleRematch}>
                  再来一局
                </button>
                <button className="btn btn-secondary" onClick={handleLeave}>
                  返回大厅
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
