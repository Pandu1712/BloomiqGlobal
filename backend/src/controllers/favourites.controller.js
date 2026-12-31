import { z } from 'zod';
import { FavouritesModel } from '../models/favourites.model.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../utils/apiResponse.js';

export const favouriteSchema = {
  body: z.object({
    entity_type: z.enum(['country', 'university', 'course']),
    entity_id: z.coerce.number().int().positive()
  })
};

export const FavouritesController = {
  list: asyncHandler(async (req, res) => {
    const favourites = await FavouritesModel.listByUser(req.user.id);
    return sendSuccess(res, { message: 'Favourites fetched', data: { favourites } });
  }),

  add: asyncHandler(async (req, res) => {
    await FavouritesModel.add({
      userId: req.user.id,
      entityType: req.body.entity_type,
      entityId: req.body.entity_id
    });
    return sendCreated(res, { message: 'Saved to favourites' });
  }),

  remove: asyncHandler(async (req, res) => {
    await FavouritesModel.remove({
      userId: req.user.id,
      entityType: req.params.entityType,
      entityId: Number(req.params.entityId)
    });
    return sendSuccess(res, { message: 'Removed from favourites' });
  })
};
