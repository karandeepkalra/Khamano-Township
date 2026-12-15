import {
  getInventory,
  getPlotById,
  updatePlotStatus,
  appendInteractionLog,
} from '../services/googleSheetsService.js';

function handleControllerError(res, err) {
  const status =
    err.statusCode ||
    (err.code === 'SHEETS_NOT_CONFIGURED' ? 503 : 500);
  return res.status(status).json({
    ok: false,
    error: err.message || 'Internal server error',
    code: err.code || 'INTERNAL_ERROR',
  });
}

export async function listInventory(req, res) {
  try {
    const forceRefresh = req.query.refresh === 'true';
    const data = await getInventory({ forceRefresh });
    return res.json({ ok: true, ...data });
  } catch (err) {
    return handleControllerError(res, err);
  }
}

export async function getPlot(req, res) {
  try {
    const forceRefresh = req.query.refresh === 'true';
    const { plot, updatedAt, cached } = await getPlotById(req.params.plotId, {
      forceRefresh,
    });

    if (!plot) {
      return res.status(404).json({
        ok: false,
        error: `Plot "${req.params.plotId}" not found in inventory.`,
        code: 'PLOT_NOT_FOUND',
      });
    }

    return res.json({ ok: true, plot, updatedAt, cached });
  } catch (err) {
    return handleControllerError(res, err);
  }
}

export async function logInteraction(req, res) {
  try {
    const { timestamp, visitorId, sessionId, block, plotNumber, plotId, eventType } =
      req.body || {};

    if (!plotId || !visitorId || !sessionId) {
      return res.status(400).json({
        ok: false,
        error: 'plotId, visitorId, and sessionId are required.',
        code: 'INVALID_PAYLOAD',
      });
    }

    const result = await appendInteractionLog({
      timestamp,
      visitorId,
      sessionId,
      block,
      plotNumber,
      plotId,
      eventType: eventType || 'PLOT_CLICKED',
    });

    return res.status(201).json(result);
  } catch (err) {
    return handleControllerError(res, err);
  }
}

export async function updateStatus(req, res) {
  try {
    const { status } = req.body || {};
    const updated = await updatePlotStatus(req.params.plotId, status);
    return res.json({ ok: true, plot: updated });
  } catch (err) {
    return handleControllerError(res, err);
  }
}
