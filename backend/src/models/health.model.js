import { checkDatabaseConnection } from '../config/db.js';

export const HealthModel = {
  async checkDatabase() {
    return checkDatabaseConnection();
  }
};
