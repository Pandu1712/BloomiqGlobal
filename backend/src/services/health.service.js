import { env } from '../config/env.js';
import { HealthModel } from '../models/health.model.js';

export const HealthService = {
  async getSystemHealth() {
    const database = await HealthModel.checkDatabase();
    return {
      service: 'BloomIQ Global API',
      environment: env.NODE_ENV,
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      database
    };
  }
};
