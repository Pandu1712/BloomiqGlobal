import { z } from 'zod';

export const healthQuerySchema = {
  query: z.object({
    verbose: z.enum(['true', 'false']).optional()
  })
};
