import express from 'express';
import cors from 'cors';
import { sheetsConfig, isSheetsConfigured } from './config/sheetsConfig.js';
import plotInventoryRoutes from './routes/plotInventoryRoutes.js';

const app = express();

const allowedOrigins = sheetsConfig.corsOrigin
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.includes('*') ? '*' : allowedOrigins,
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    sheetsConfigured: isSheetsConfigured(),
    inventorySheet: sheetsConfig.inventorySheetName,
    logsSheet: sheetsConfig.logsSheetName,
  });
});

app.use('/api', plotInventoryRoutes);

app.listen(sheetsConfig.port, () => {
  console.log(`[backend] Plot Inventory API running on http://localhost:${sheetsConfig.port}`);
});
