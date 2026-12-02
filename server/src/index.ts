import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/env.js';
import { adminRouter } from './routes/admin.js';
import { authRouter } from './routes/auth.js';
import { chatRouter } from './routes/chat.js';
import { checkinRouter } from './routes/checkin.js';
import { idCardsRouter } from './routes/idCards.js';
import { judgingRouter } from './routes/judging.js';
import { participantRouter } from './routes/participant.js';
import { publicRouter } from './routes/public.js';
import { registrationRouter } from './routes/registration.js';
import { verifyRouter } from './routes/verify.js';

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.method === 'GET' && req.path === '/me',
});

app.use('/uploads', express.static(env.uploadsDir));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'kec-hackathon-api', timestamp: new Date().toISOString() });
});

app.use('/api/public', publicRouter);
app.use('/api/auth', authLimiter, authRouter);
app.use('/api/registrations', authLimiter, registrationRouter);
app.use('/api/verify', verifyRouter);
app.use('/api/id-cards', idCardsRouter);
app.use('/api/participant', participantRouter);
app.use('/api/checkin', checkinRouter);
app.use('/api/judging', judgingRouter);
app.use('/api/admin', adminRouter);
app.use('/api/chat', chatRouter);

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error('[API:ERROR]', err);
    res.status(500).json({ error: err.message || 'Internal server error.' });
  }
);

app.listen(env.port, () => {
  console.log(`[API] KEC Hackathon Server listening on http://localhost:${env.port}`);
});
