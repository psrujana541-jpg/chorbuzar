import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [roomState, setRoomState] = useState(null);
  const [myRole, setMyRole] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Determine socket backend URL (supports production environment variable VITE_SERVER_URL)
    const socketUrl = import.meta.env.VITE_SERVER_URL ||
      (window.location.origin.includes('localhost:5173')
        ? 'http://localhost:3000'
        : window.location.origin);

    const newSocket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });

    newSocket.on('connect', () => {
      console.log('Connected to server with Socket ID:', newSocket.id);
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
      setIsConnected(false);
    });

    newSocket.on('room_state', (state) => {
      console.log('Received room_state:', state);
      setRoomState(state);
    });

    newSocket.on('your_role', (role) => {
      console.log('Received private your_role:', role);
      setMyRole(role);
    });

    newSocket.on('error_message', (msg) => {
      setErrorMessage(msg);
      setTimeout(() => setErrorMessage(null), 4000);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  // Action helpers
  const createRoom = (playerName, avatar) => {
    if (!socket) return;
    setMyRole(null);
    socket.emit('create_room', { playerName, avatar });
  };

  const joinRoom = (code, playerName, avatar) => {
    if (!socket) return;
    setMyRole(null);
    socket.emit('join_room', { code: code.toUpperCase(), playerName, avatar });
  };

  const startRound = () => {
    if (!socket) return;
    socket.emit('start_round');
  };

  const updateSettings = ({ clueTimer, votingTimer }) => {
    if (!socket) return;
    socket.emit('update_settings', { clueTimer, votingTimer });
  };

  const submitClue = (clueText) => {
    if (!socket) return;
    socket.emit('submit_clue', { clueText });
  };

  const startVoting = () => {
    if (!socket) return;
    socket.emit('start_voting');
  };

  const castVote = (suspectSocketId) => {
    if (!socket) return;
    socket.emit('cast_vote', { suspectSocketId });
  };

  const startPoliceGuess = () => {
    if (!socket) return;
    socket.emit('start_police_guess');
  };

  const policeGuess = (suspectSocketId) => {
    if (!socket) return;
    socket.emit('police_guess', { suspectSocketId });
  };

  const nextRound = () => {
    if (!socket) return;
    socket.emit('next_round');
  };

  const me = roomState?.players?.find(p => p.id === socket?.id);
  const isHost = me?.isHost || false;

  return (
    <SocketContext.Provider
      value={{
        socket,
        socketId: socket?.id,
        isConnected,
        roomState,
        myRole,
        me,
        isHost,
        errorMessage,
        clearError: () => setErrorMessage(null),
        createRoom,
        joinRoom,
        startRound,
        updateSettings,
        submitClue,
        startVoting,
        castVote,
        startPoliceGuess,
        policeGuess,
        nextRound
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
