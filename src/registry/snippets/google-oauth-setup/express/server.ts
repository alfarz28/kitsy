import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { googleAuthRouter } from './auth.google';

const app = express();
app.set('trust proxy', 1); // behind a proxy, so Secure cookies work over HTTPS
app.use(cookieParser());
app.use(cors({ origin: process.env.APP_URL, credentials: true }));
app.use('/api', googleAuthRouter);

app.listen(3000, () => console.log('API on http://localhost:3000'));
