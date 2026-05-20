import { Router, Request, Response } from 'express';

interface DeviceEntry {
  parentId: string;
  fcmToken: string;
  registeredAt: number;
}

// In-memory store for MVP (would be database in production)
const deviceStore = new Map<string, DeviceEntry>();

const router = Router();

router.post('/register', (req: Request, res: Response) => {
  const { parentId, fcmToken } = req.body || {};

  if (!parentId || typeof parentId !== 'string' || parentId.trim().length === 0) {
    res.status(400).json({ error: 'parentId and fcmToken required' });
    return;
  }
  if (!fcmToken || typeof fcmToken !== 'string' || fcmToken.trim().length === 0) {
    res.status(400).json({ error: 'parentId and fcmToken required' });
    return;
  }

  deviceStore.set(parentId, { parentId, fcmToken, registeredAt: Date.now() });
  res.status(201).json({ status: 'ok', message: 'Device registered' });
});

router.post('/unregister', (req: Request, res: Response) => {
  const { parentId } = req.body || {};

  if (!parentId || typeof parentId !== 'string' || parentId.trim().length === 0) {
    res.status(400).json({ error: 'parentId required' });
    return;
  }

  deviceStore.delete(parentId);
  res.json({ status: 'ok', message: 'Device unregistered' });
});

router.get('/:parentId', (req: Request, res: Response) => {
  const device = deviceStore.get(req.params.parentId);
  if (!device) {
    res.status(404).json({ error: 'Device not found' });
    return;
  }
  // Note: never expose fcmToken in GET response
  res.json({
    status: 'ok',
    device: { parentId: device.parentId, registeredAt: device.registeredAt },
  });
});

export default router;
