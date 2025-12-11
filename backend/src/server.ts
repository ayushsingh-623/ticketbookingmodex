import { app } from './app';
import { prisma } from './prisma';
import { config } from './config';
import { startExpiryWorker } from './utils/expiryScheduler';

const PORT = config.port;

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});

startExpiryWorker(prisma);


