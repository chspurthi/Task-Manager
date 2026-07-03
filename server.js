require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const { errorHandler, notFound } = require('./middleware/errorHandler');

connectDB();

const app = express();
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',');

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

// REST routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use(notFound);
app.use(errorHandler);

// ---- HTTP + Socket.io server ----
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: allowedOrigins },
});

// Authenticate socket connections using the same JWT issued at login.
// Client should connect with: io(URL, { auth: { token } })
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error('Authentication required'));

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.id;
    next();
  } catch (err) {
    next(new Error('Invalid or expired token'));
  }
});

io.on('connection', (socket) => {
  // Each user gets a private room so task events only reach their own devices/tabs
  socket.join(`user:${socket.userId}`);

  socket.on('disconnect', () => {
    // no-op, room cleanup is automatic
  });
});

// Make io accessible inside controllers via req.app.get('io')
app.set('io', io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Clean shutdown - important for mongodb-memory-server to release resources
process.on('SIGINT', async () => {
  console.log('\nShutting down...');
  await connectDB.closeDB();
  server.close(() => process.exit(0));
});
