import { Router } from 'express';
import { listShowsWithAvailability, listSeatsForShow } from '../services/showService';

export const showRouter = Router();

showRouter.get('/', async (_req, res) => {
  try {
    const shows = await listShowsWithAvailability();
    res.json(shows);
  } catch (error) {
    console.error('Failed to fetch shows', error);
    res.status(500).json({ error: 'Failed to fetch shows' });
  }
});

showRouter.get('/:showId/seats', async (req, res) => {
  try {
    const seats = await listSeatsForShow(req.params.showId);
    res.json(seats);
  } catch (error) {
    console.error('Failed to fetch seats', error);
    res.status(500).json({ error: 'Failed to fetch seats' });
  }
});


