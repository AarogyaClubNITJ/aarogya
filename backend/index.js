const express = require('express');
const http = require('http');
const path = require('path');
const cors = require('cors');
const connectDB = require('./config/db');

// Resolve backend/.env regardless of cwd
require('dotenv').config({ path: path.join(__dirname, '.env') });

require('./cloudinary');
const socketModule = require('./utils/socket');
const gameState = require('./utils/gameState');

const adminRoutes = require('./routes/adminRoutes');
const quizRoutes = require('./routes/quizRoutes');
const galleryRoutes = require('./routes/galleryRoutes');
const adminGalleryRoutes = require('./routes/adminGalleryRoutes');
const alumniRoutes = require('./routes/alumniRoutes');
const adminAlumniRoutes = require('./routes/adminAlumniRoutes');
const hallOfFameRoutes = require('./routes/hallOfFameRoutes');
const adminHallOfFameRoutes = require('./routes/adminHallOfFameRoutes');
const popupRoutes = require('./routes/popupRoutes');
const adminPopupRoutes = require('./routes/adminPopupRoutes');
const linkRoutes = require('./routes/linkRoutes');
const adminLinkRoutes = require('./routes/adminLinkRoutes');
const teamRoutes = require('./routes/teamRoutes');
const adminTeamRoutes = require('./routes/adminTeamRoutes');

const app = express();
app.set('trust proxy', 1); // Trust first proxy (Render)
const server = http.createServer(app);

// Initialize Socket.IO for orientation quiz
const io = socketModule.init(server);

const corsOptions = {
  origin: [
    'http://aarogya-vert.vercel.app',
    'https://aarogya-vert.vercel.app',
    'http://localhost:5173',
    'http://localhost:5174',
    'https://www.aarogyanitj.in',
    'https://aarogyanitj.in',
  ],
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  credentials: true,
};
app.use(cors(corsOptions));

const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many requests from this IP, please try again after 15 minutes',
});
app.use(limiter);
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/admin', adminRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/admin/gallery', adminGalleryRoutes);
app.use('/api/alumni', alumniRoutes);
app.use('/api/admin/alumni', adminAlumniRoutes);
app.use('/api/hall-of-fame', hallOfFameRoutes);
app.use('/api/admin/hall-of-fame', adminHallOfFameRoutes);
app.use('/api/popup', popupRoutes);
app.use('/api/admin/popups', adminPopupRoutes);
app.use('/api/links', linkRoutes);
app.use('/api/admin/links', adminLinkRoutes);
app.use('/api/team', teamRoutes);
app.use('/api/admin/team', adminTeamRoutes);

// Socket connection
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  const currentQRToken = gameState.getCurrentQRToken();
  if (currentQRToken) {
    socket.emit('qr_updated', { token: currentQRToken });
  }
  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

app.use((error, _req, res, _next) => {
  console.error('API error:', error);
  if (error?.code === 11000) return res.status(409).json({ message: 'A duplicate value was submitted.' });
  if (error?.name === 'ValidationError') return res.status(400).json({ message: Object.values(error.errors).map((item) => item.message).join(' ') });
  if (error?.statusCode) return res.status(error.statusCode).json({ message: error.message });
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

const PORT = process.env.PORT || 5001;

connectDB()
  .then(() => server.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  });
