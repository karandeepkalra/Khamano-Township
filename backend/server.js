import express from 'express';
import cors from 'cors';
import { sheetsConfig, isSheetsConfigured } from './config/sheetsConfig.js';
import plotInventoryRoutes from './routes/plotInventoryRoutes.js';

const app = express();

app.use(cors({ origin: sheetsConfig.corsOrigin }));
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
