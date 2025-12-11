import express from 'express';
import cors from 'cors';
import { config } from './config';
import { adminRouter } from './routes/adminRoutes';
import { showRouter } from './routes/showRoutes';
import { bookingRouter } from './routes/bookingRoutes';

const app = express();

// CORS configuration - allow all origins for development
app.use(
  cors({
    origin: true, // Allow all origins
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);
app.use(express.json());

app.use('/admin', adminRouter);
app.use('/shows', showRouter);
app.use('/bookings', bookingRouter);

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

export { app };


