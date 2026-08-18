const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const { GameManager, ROLE_DEFINITIONS } = require('./gameManager');

const app = express();
app.use(cors());
app.use(express.json());

// Serve built React client if available
app.use(express.static(path.join(__dirname, '../client/dist')));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const gameManager = new GameManager();

// Helper to sanitize room state for broadcast (removes secret roles from public view!)
function getPublicRoomState(room) {
  if (!room) return null;

  // Create sanitized players list (hide role unless phase is 'reveal')
  const publicPlayers = room.players.map(p => ({
    id: p.id,
    name: p.name,
    avatar: p.avatar,
    score: p.score,
    isHost: p.isHost,
    connected: p.connected,
    role: room.phase === 'reveal' ? room.roles[p.id] : undefined
  }));

  return {
    code: room.code,
    hostId: room.hostId,
    players: publicPlayers,
    phase: room.phase,
    round: room.round,
    settings: room.settings || { clueTimer: 60, votingTimer: 45 },
    clues: room.clues,
    votes: room.votes,
    policeGuess: room.policeGuess,
    lastResult: room.lastResult,
    timerSeconds: room.timerSeconds
  };
}

// Send private role notification to each player socket in room securely
function emitPrivateRoles(room) {
  if (!room || !room.roles) return;

  room.players.forEach(player => {
    const playerRoleKey = room.roles[player.id];
    if (playerRoleKey && ROLE_DEFINITIONS[playerRoleKey]) {
      const roleDetails = {
        roleKey: playerRoleKey,
        ...ROLE_DEFINITIONS[playerRoleKey]
      };
      io.to(player.id).emit('your_role', roleDetails);
    }
  });
}

io.on('connection', (socket) => {
  console.log(`[Socket Connected] Socket ID: ${socket.id}`);

  // Create Room
  socket.on('create_room', ({ playerName, avatar }) => {
    const room = gameManager.createRoom(socket.id, playerName, avatar);
    socket.join(room.code);
    
    socket.emit('room_created', { code: room.code });
    io.to(room.code).emit('room_state', getPublicRoomState(room));
    console.log(`[Room Created] Code: ${room.code} by ${playerName} (${socket.id})`);
  });

  // Join Room
  socket.on('join_room', ({ code, playerName, avatar }) => {
    const result = gameManager.joinRoom(code, socket.id, playerName, avatar);
    if (result.error) {
      socket.emit('error_message', result.error);
      return;
    }

    const { room } = result;
    socket.join(room.code);

    socket.emit('joined_successfully', { code: room.code });
    io.to(room.code).emit('room_state', getPublicRoomState(room));

    // If reconnecting during active game, re-emit private role
    if (result.reconnected && room.roles[socket.id]) {
      const roleKey = room.roles[socket.id];
      socket.emit('your_role', { roleKey, ...ROLE_DEFINITIONS[roleKey] });
    }

    console.log(`[Player Joined] ${playerName} joined room ${room.code}`);
  });

  // Update House Rules / Room Settings
  socket.on('update_settings', ({ clueTimer, votingTimer }) => {
    const room = gameManager.getRoomBySocketId(socket.id);
    if (!room) return;

    const updatedRoom = gameManager.updateSettings(room.code, socket.id, { clueTimer, votingTimer });
    if (updatedRoom) {
      io.to(room.code).emit('room_state', getPublicRoomState(updatedRoom));
    }
  });

  // Start Round
  socket.on('start_round', () => {
    const room = gameManager.getRoomBySocketId(socket.id);
    if (!room) return;

    if (room.hostId !== socket.id) {
      socket.emit('error_message', 'Only the room host can start the round!');
      return;
    }

    const updatedRoom = gameManager.startRound(room.code);
    if (updatedRoom.error) {
      socket.emit('error_message', updatedRoom.error);
      return;
    }

    // Broadcast state & private roles
    io.to(room.code).emit('room_state', getPublicRoomState(updatedRoom));
    emitPrivateRoles(updatedRoom);
    console.log(`[Round Started] Room ${room.code} - Round ${room.round}`);
  });

  // Submit Clue
  socket.on('submit_clue', ({ clueText }) => {
    const room = gameManager.getRoomBySocketId(socket.id);
    if (!room) return;

    const newClue = gameManager.addClue(room.code, socket.id, clueText);
    if (newClue) {
      io.to(room.code).emit('clue_posted', newClue);
      io.to(room.code).emit('room_state', getPublicRoomState(room));
    }
  });

  // Start Voting Phase
  socket.on('start_voting', () => {
    const room = gameManager.getRoomBySocketId(socket.id);
    if (!room) return;

    const updatedRoom = gameManager.startVoting(room.code);
    if (updatedRoom) {
      io.to(room.code).emit('room_state', getPublicRoomState(updatedRoom));
    }
  });

  // Cast Vote
  socket.on('cast_vote', ({ suspectSocketId }) => {
    const room = gameManager.getRoomBySocketId(socket.id);
    if (!room) return;

    const updatedRoom = gameManager.castVote(room.code, socket.id, suspectSocketId);
    if (updatedRoom) {
      io.to(room.code).emit('vote_update', { voterId: socket.id, suspectId: suspectSocketId });
      io.to(room.code).emit('room_state', getPublicRoomState(updatedRoom));
    }
  });

  // Start Police Decision Phase
  socket.on('start_police_guess', () => {
    const room = gameManager.getRoomBySocketId(socket.id);
    if (!room) return;

    const updatedRoom = gameManager.startPoliceGuess(room.code);
    if (updatedRoom) {
      io.to(room.code).emit('room_state', getPublicRoomState(updatedRoom));
    }
  });

  // Police Official Guess
  socket.on('police_guess', ({ suspectSocketId }) => {
    const room = gameManager.getRoomBySocketId(socket.id);
    if (!room) return;

    const updatedRoom = gameManager.makePoliceGuess(room.code, socket.id, suspectSocketId);
    if (updatedRoom?.error) {
      socket.emit('error_message', updatedRoom.error);
      return;
    }

    if (updatedRoom) {
      io.to(room.code).emit('round_result', updatedRoom.lastResult);
      io.to(room.code).emit('room_state', getPublicRoomState(updatedRoom));
      console.log(`[Police Guess] Room ${room.code} - Result: Correct = ${updatedRoom.lastResult.isCorrect}`);
    }
  });

  // Next Round
  socket.on('next_round', () => {
    const room = gameManager.getRoomBySocketId(socket.id);
    if (!room) return;

    if (room.hostId !== socket.id) {
      socket.emit('error_message', 'Only the room host can start the next round!');
      return;
    }

    const updatedRoom = gameManager.startRound(room.code);
    if (updatedRoom?.error) {
      socket.emit('error_message', updatedRoom.error);
      return;
    }

    io.to(room.code).emit('room_state', getPublicRoomState(updatedRoom));
    emitPrivateRoles(updatedRoom);
  });

  // Handle Disconnect
  socket.on('disconnect', () => {
    console.log(`[Socket Disconnected] Socket ID: ${socket.id}`);
    const room = gameManager.handleDisconnect(socket.id);
    if (room) {
      io.to(room.code).emit('room_state', getPublicRoomState(room));
    }
  });
});

// Fallback route for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`✨ Thief and Police Game Server running on port ${PORT}`);
});

