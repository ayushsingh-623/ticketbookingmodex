import { Router } from 'express';
import { z } from 'zod';
import { createShow, listShows } from '../services/showService';

const createShowSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  startTime: z.string().refine(
    (val) => {
      const date = new Date(val);
      return !isNaN(date.getTime());
    },
    { message: 'Invalid date format. Use YYYY-MM-DDTHH:mm format (e.g., 2025-12-01T00:30)' }
  ),
  venue: z.string().optional(),
  totalRows: z.number().int().positive(),
  seatsPerRow: z.number().int().positive(),
  priceCents: z.number().int().positive(),
});

export const adminRouter = Router();

adminRouter.post('/shows', async (req, res) => {
  const parse = createShowSchema.safeParse(req.body);
  if (!parse.success) {
    const errorMessages = parse.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
    return res.status(400).json({ error: `Validation error: ${errorMessages}` });
  }

  try {
    const show = await createShow(parse.data);
    res.status(201).json(show);
  } catch (error: any) {
    console.error('Failed to create show', error);
    res.status(500).json({ error: error.message || 'Failed to create show' });
  }
});

adminRouter.get('/shows', async (_req, res) => {
  try {
    const shows = await listShows();
    res.json(shows);
  } catch (error) {
    console.error('Failed to list shows', error);
    res.status(500).json({ error: 'Failed to list shows' });
  }
});


