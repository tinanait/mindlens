import { Router, Request, Response } from 'express';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  res.json({
    status: 'ok' as const,
    version: '0.1.0',
    uptime: process.uptime(),
  });
});

export default router;
