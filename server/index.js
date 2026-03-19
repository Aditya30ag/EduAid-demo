const express = require('express');
const { Server } = require('socket.io');
const http = require('http');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// In-memory data store for sessions
const sessions = {};

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Create or join a session as Host
  socket.on('create_session', ({ sessionCode }) => {
    sessions[sessionCode] = {
      host: socket.id,
      participants: [],
      currentQuestionIndex: 0,
      status: 'waiting'
    };
    socket.join(sessionCode);
    console.log(`Host created session ${sessionCode}`);
  });

  // Participant joins a session
  socket.on('join_session', ({ sessionCode, name }) => {
    const session = sessions[sessionCode];
    if (session) {
      socket.join(sessionCode);
      const participant = {
        id: socket.id,
        name,
        score: 0,
        answered: false
      };
      session.participants.push(participant);
      
      // Notify host and participants
      io.to(sessionCode).emit('leaderboard_update', session.participants);
      socket.emit('join_success', { sessionId: sessionCode });
      console.log(`${name} joined session ${sessionCode}`);
    } else {
      socket.emit('error', 'Session not found');
    }
  });

  // Host starts quiz
  socket.on('start_quiz', ({ sessionCode }) => {
    const session = sessions[sessionCode];
    if (session && session.host === socket.id) {
      session.status = 'active';
      io.to(sessionCode).emit('quiz_started');
      console.log(`Quiz started for session ${sessionCode}`);
    }
  });

  // Host broadcasts next question
  socket.on('next_question', ({ sessionCode, questionData }) => {
    const session = sessions[sessionCode];
    if (session && session.host === socket.id) {
      // Reset answered status for all participants
      session.participants.forEach(p => p.answered = false);
      io.to(sessionCode).emit('question_broadcast', questionData);
      // Also update leaderboard to show everyone as unanswered
      io.to(sessionCode).emit('leaderboard_update', session.participants);
      console.log(`Next question broadcast for session ${sessionCode}`);
    }
  });

  // Participant submits answer
  socket.on('submit_answer', ({ sessionCode, isCorrect, points }) => {
    const session = sessions[sessionCode];
    if (session) {
      const participant = session.participants.find(p => p.id === socket.id);
      if (participant && !participant.answered) {
        participant.answered = true;
        if (isCorrect) {
          participant.score += points;
        }
        
        // Sort participants by score descending before broadcasting
        const sortedLeaderboard = [...session.participants].sort((a, b) => b.score - a.score);
        io.to(sessionCode).emit('leaderboard_update', sortedLeaderboard);
        console.log(`Participant ${participant.name} answered in session ${sessionCode}`);
      }
    }
  });

  // Host ends session
  socket.on('end_session', ({ sessionCode }) => {
    const session = sessions[sessionCode];
    if (session && session.host === socket.id) {
      io.to(sessionCode).emit('session_ended');
      delete sessions[sessionCode];
      console.log(`Session ${sessionCode} ended`);
    }
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    // Clean up if a participant disconnects
    for (const [code, session] of Object.entries(sessions)) {
      const pIndex = session.participants.findIndex(p => p.id === socket.id);
      if (pIndex !== -1) {
        session.participants.splice(pIndex, 1);
        io.to(code).emit('leaderboard_update', session.participants);
      }
    }
  });
});

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`Socket.IO mock server running on port ${PORT}`);
});
