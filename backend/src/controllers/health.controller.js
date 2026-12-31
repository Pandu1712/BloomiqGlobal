import { HealthService } from '../services/health.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Returns API and MySQL health status for monitoring and readiness checks.
 */
export const getHealthStatus = asyncHandler(async (_req, res) => {
  const health = await HealthService.getSystemHealth();

  res.status(200).json({
    success: true,
    ...health
  });
});
