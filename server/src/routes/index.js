import { commentSummary } from '../controllers/commentSummary.js';
import { Router } from 'express';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Mount feature routers here, e.g. router.use('/events', eventsRouter);

router.post('/events/:eventId/comments/summary', commentSummary);
export default router;
