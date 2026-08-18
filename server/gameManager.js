const redisStore = require('./redisStore');

const ROLE_DEFINITIONS = {
  king: { title: 'King', points: 1000, color: '#F2A623', badge: '👑', description: 'The Ruler. Holds supreme authority and collects 1000 pts.' },
  queen: { title: 'Queen', points: 800, color: '#F2A623', badge: '👸', description: 'The Royalty. Holds royal wisdom and collects 800 pts.' },
  police: { title: 'Police', points: 500, color: '#3FA089', badge: '⭐', description: 'The Investigator. Must identify the Thief! Earns 500 pts if correct.' },
  thief: { title: 'Thief', points: 500, color: '#E2645A', badge: '🎭', description: 'The Mastermind. Must blend in and evade the Police! Earns 500 pts if uncaptured.' },
  soldier: { title: 'Soldier', points: 300, color: '#8FAFC4', badge: '🛡️', description: 'The Guard. Protects the realm and collects 300 pts.' }
};

class GameManager {
  constructor() {
    this.rooms = new Map();
  }

  generateRoomCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let code = '';
    do {
      code = '';
      for (let i = 0; i < 4; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
    } while (this.rooms.has(code));
    return code;
  }

  getRoom(code) {
    return this.rooms.get(code?.toUpperCase());
  }

  getRoomBySocketId(socketId) {
    for (const [code, room] of this.rooms.entries()) {
      if (room.players.some(p => p.id === socketId)) {
        return room;
      }
    }
    return null;
  }

  createRoom(socketId, name, avatar) {
    const code = this.generateRoomCode();
    const room = {
      code,
      hostId: socketId,
      players: [
        {
          id: socketId,
          name: name.trim() || 'Player 1',
          avatar: avatar || { emoji: '👑', bg: '#FDE68A' },
          score: 0,
          isHost: true,
          connected: true
        }
      ],
      phase: 'lobby', // lobby, clues, voting, police_guess, reveal
      round: 0,
      settings: {
        clueTimer: 60, // 30, 45, 60, 90
        votingTimer: 45 // 30, 45, 60
      },
      roles: {}, // socketId -> role string
      clues: [], // list of { id, senderId, senderName, text, timestamp }
      votes: {}, // voterSocketId -> suspectSocketId
      policeGuess: null,
      lastResult: null,
      timerSeconds: 0
    };

    this.rooms.set(code, room);
    redisStore.saveRoom(code, room);
    return room;
  }

  updateSettings(code, hostSocketId, newSettings) {
    const room = this.getRoom(code);
    if (!room || room.hostId !== hostSocketId || room.phase !== 'lobby') return null;

    if (newSettings.clueTimer) {
      room.settings.clueTimer = Math.max(15, Math.min(180, Number(newSettings.clueTimer)));
    }
    if (newSettings.votingTimer) {
      room.settings.votingTimer = Math.max(15, Math.min(120, Number(newSettings.votingTimer)));
    }
    redisStore.saveRoom(code, room);
    return room;
  }

  joinRoom(code, socketId, name, avatar) {
    const room = this.getRoom(code);
    if (!room) {
      return { error: 'Room not found' };
    }

    if (room.phase !== 'lobby') {
      // Check if this is a reconnecting player by name/avatar or if room is full
      const existingPlayer = room.players.find(p => p.name.toLowerCase() === name.trim().toLowerCase());
      if (existingPlayer && !existingPlayer.connected) {
        existingPlayer.id = socketId;
        existingPlayer.connected = true;
        return { room, reconnected: true };
      }
      return { error: 'Game already in progress' };
    }

    if (room.players.length >= 10) {
      return { error: 'Room is full (max 10 players)' };
    }

    const newPlayer = {
      id: socketId,
      name: name.trim() || `Player ${room.players.length + 1}`,
      avatar: avatar || { emoji: '🦊', bg: '#FED7AA' },
      score: 0,
      isHost: room.players.length === 0,
      connected: true
    };

    room.players.push(newPlayer);
    if (newPlayer.isHost) {
      room.hostId = socketId;
    }

    redisStore.saveRoom(code, room);
    return { room, player: newPlayer };
  }

  startRound(code) {
    const room = this.getRoom(code);
    if (!room) return null;

    if (room.players.length < 4) {
      return { error: 'At least 4 players required to start!' };
    }

    room.round += 1;
    room.phase = 'clues';
    room.clues = [];
    room.votes = {};
    room.policeGuess = null;
    room.lastResult = null;
    room.timerSeconds = 60; // 60s clue phase timer

    // Assign roles randomly
    const playerIds = room.players.map(p => p.id);
    const shuffled = [...playerIds].sort(() => Math.random() - 0.5);

    const rolesMap = {};
    rolesMap[shuffled[0]] = 'king';
    rolesMap[shuffled[1]] = 'queen';
    rolesMap[shuffled[2]] = 'police';
    rolesMap[shuffled[3]] = 'thief';

    for (let i = 4; i < shuffled.length; i++) {
      rolesMap[shuffled[i]] = 'soldier';
    }

    room.roles = rolesMap;
    room.timerSeconds = room.settings?.clueTimer || 60;
    redisStore.saveRoom(code, room);
    return room;
  }

  addClue(code, socketId, clueText) {
    const room = this.getRoom(code);
    if (!room || room.phase !== 'clues') return null;

    const player = room.players.find(p => p.id === socketId);
    if (!player) return null;

    const clueObj = {
      id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
      senderId: socketId,
      senderName: player.name,
      senderAvatar: player.avatar,
      text: clueText.trim().substring(0, 140),
      timestamp: new Date().toISOString()
    };

    room.clues.push(clueObj);
    redisStore.saveRoom(code, room);
    return clueObj;
  }

  startVoting(code) {
    const room = this.getRoom(code);
    if (!room) return null;
    room.phase = 'voting';
    room.votes = {};
    room.timerSeconds = room.settings?.votingTimer || 45;
    redisStore.saveRoom(code, room);
    return room;
  }

  castVote(code, voterSocketId, suspectSocketId) {
    const room = this.getRoom(code);
    if (!room || room.phase !== 'voting') return null;

    // Record vote
    room.votes[voterSocketId] = suspectSocketId;
    redisStore.saveRoom(code, room);
    return room;
  }

  startPoliceGuess(code) {
    const room = this.getRoom(code);
    if (!room) return null;
    room.phase = 'police_guess';
    redisStore.saveRoom(code, room);
    return room;
  }

  makePoliceGuess(code, policeSocketId, suspectSocketId) {
    const room = this.getRoom(code);
    if (!room || (room.phase !== 'police_guess' && room.phase !== 'voting')) return null;

    // Verify socket is police
    if (room.roles[policeSocketId] !== 'police') {
      return { error: 'Only the Police player can make the official guess!' };
    }

    room.policeGuess = suspectSocketId;

    // Evaluate Round
    let thiefSocketId = null;
    let policePlayer = null;
    let thiefPlayer = null;
    let guessedPlayer = null;

    for (const [sId, role] of Object.entries(room.roles)) {
      if (role === 'thief') thiefSocketId = sId;
    }

    policePlayer = room.players.find(p => p.id === policeSocketId);
    thiefPlayer = room.players.find(p => p.id === thiefSocketId);
    guessedPlayer = room.players.find(p => p.id === suspectSocketId);

    const isCorrect = (suspectSocketId === thiefSocketId);

    // Calculate round points breakdown
    const roundScores = {};

    room.players.forEach(p => {
      const role = room.roles[p.id];
      let points = 0;

      if (role === 'king') {
        points = ROLE_DEFINITIONS.king.points;
      } else if (role === 'queen') {
        points = ROLE_DEFINITIONS.queen.points;
      } else if (role === 'soldier') {
        points = ROLE_DEFINITIONS.soldier.points;
      } else if (role === 'police') {
        points = isCorrect ? ROLE_DEFINITIONS.police.points : 0;
      } else if (role === 'thief') {
        points = isCorrect ? 0 : ROLE_DEFINITIONS.thief.points;
      }

      roundScores[p.id] = {
        role,
        points,
        previousTotal: p.score
      };

      p.score += points;
    });

    room.phase = 'reveal';
    room.lastResult = {
      isCorrect,
      police: { id: policeSocketId, name: policePlayer?.name || 'Police', avatar: policePlayer?.avatar },
      thief: { id: thiefSocketId, name: thiefPlayer?.name || 'Thief', avatar: thiefPlayer?.avatar },
      guessed: { id: suspectSocketId, name: guessedPlayer?.name || 'Guessed', avatar: guessedPlayer?.avatar },
      roundScores,
      roles: room.roles
    };

    redisStore.saveRoom(code, room);
    return room;
  }

  handleDisconnect(socketId) {
    const room = this.getRoomBySocketId(socketId);
    if (!room) return null;

    const playerIndex = room.players.findIndex(p => p.id === socketId);
    if (playerIndex !== -1) {
      if (room.phase === 'lobby') {
        // Remove player in lobby
        room.players.splice(playerIndex, 1);
        if (room.players.length === 0) {
          this.rooms.delete(room.code);
          redisStore.deleteRoom(room.code);
          return null;
        } else if (room.hostId === socketId) {
          // Reassign host
          room.players[0].isHost = true;
          room.hostId = room.players[0].id;
        }
      } else {
        // Mark player disconnected during active game
        room.players[playerIndex].connected = false;
      }
    }
    redisStore.saveRoom(room.code, room);
    return room;
  }
}

module.exports = { GameManager, ROLE_DEFINITIONS };
