import { NotificationsModel } from '../models/notifications.model.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const NotificationsController = {
  listMine: asyncHandler(async (req, res) => {
    const data = await NotificationsModel.listForUser(req.user.id);
    return sendSuccess(res, { message: 'Notifications fetched', data });
  }),

  markRead: asyncHandler(async (req, res) => {
    await NotificationsModel.markRead({
      userId: req.user.id,
      notificationId: Number(req.params.id)
    });
    return sendSuccess(res, { message: 'Notification marked as read' });
  }),

  markAllRead: asyncHandler(async (req, res) => {
    await NotificationsModel.markAllRead(req.user.id);
    return sendSuccess(res, { message: 'All notifications marked as read' });
  })
};
