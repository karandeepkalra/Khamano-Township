import { Router } from 'express';
import { sheetsConfig } from '../config/sheetsConfig.js';
import {
  listInventory,
  getPlot,
  logInteraction,
  updateStatus,
} from '../controllers/plotInventoryController.js';

const router = Router();

function requireAdmin(req, res, next) {
  const configuredKey = sheetsConfig.adminApiKey;
  if (!configuredKey) {
    return res.status(403).json({
      ok: false,
      error: 'Administrative status updates are disabled (ADMIN_API_KEY not configured).',
      code: 'ADMIN_DISABLED',
    });
  }

  const providedKey = req.headers['x-admin-api-key'];
  if (!providedKey || providedKey !== configuredKey) {
    return res.status(401).json({
      ok: false,
      error: 'Unauthorized: valid admin credentials required.',
      code: 'UNAUTHORIZED',
    });
  }

  return next();
}

// Public read & visitor interaction logging routes
router.get('/plots', listInventory);
router.get('/plots/:plotId', getPlot);
router.post('/plots/interactions', logInteraction);

// Admin-only status update route
router.patch('/admin/plots/:plotId/status', requireAdmin, updateStatus);

export default router;
