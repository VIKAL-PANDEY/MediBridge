const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);

// WebSockets Setup
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',') : ['http://localhost:5173', 'http://localhost:3000'],
    methods: ['GET', 'POST'],
    credentials: true,
  }
});

app.use((req, res, next) => {
  req.io = io; // Inject socket.io into routes
  next();
});

io.on('connection', (socket) => {
  console.log('⚡ Socket connected:', socket.id);
  
  socket.on('join_doctor_room', (doctorId) => {
    socket.join(`doctor_${doctorId}`);
  });

  socket.on('disconnect', () => {
    console.log('🔌 Socket disconnected:', socket.id);
  });
});

app.use(cors({
  origin: process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',') : ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Core Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/user', require('./routes/userRoutes'));
app.use('/api/doctor', require('./routes/doctorRoutes'));
app.use('/api/patient', require('./routes/patientRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/records', require('./routes/recordRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));
app.use('/api/payment', require('./routes/paymentRoutes'));

// New Feature Routes (Mocked Real-Time Implementations)
app.use('/api/emergency', require('./routes/emergencyRoutes'));
app.use('/api/insurance', require('./routes/insuranceRoutes'));
app.use('/api/pharmacy', require('./routes/pharmacyRoutes'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'MediBridge API' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🏥 MediBridge server running on port ${PORT}`);
});

// Handle nodemon restarts so ports and Mongo memory servers don't hang
const stopMongo = async () => {
  if (global.__MONGO_SERVER) {
    await global.__MONGO_SERVER.stop();
  }
  process.exit();
};
process.once('SIGUSR2', stopMongo);
process.once('SIGINT', stopMongo);
process.once('SIGTERM', stopMongo);
