import { Router } from 'express';
import healthRouter from './health';
import analyzeRouter from './analyze';
import notifyRouter from './notify';
import devicesRouter from './devices';
import verifyRouter from './verify';

const router = Router();

router.use('/health', healthRouter);
router.use('/analyze', analyzeRouter);
router.use('/notify', notifyRouter);
router.use('/devices', devicesRouter);
router.use('/verify', verifyRouter);

export default router;
