import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { requestLogger } from './middleware/requestLogger';
import { errorHandler } from './middleware/errorHandler';
import apiRoutes from './routes';

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(requestLogger);

app.use('/api/v1', apiRoutes);

// 404 handler for unmatched routes
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

app.use(errorHandler);

export default app;
