/**
 * Standardized REST API response helpers.
 */
export function sendSuccess(
  res,
  { statusCode = 200, message = 'Success', data = null, meta = null } = {}
) {
  const payload = {
    success: true,
    message,
    ...(data !== null ? { data } : {}),
    ...(meta !== null ? { meta } : {})
  };
  return res.status(statusCode).json(payload);
}

export function sendCreated(res, { message = 'Created', data = null } = {}) {
  return sendSuccess(res, { statusCode: 201, message, data });
}

export function sendPaginated(
  res,
  { message = 'Success', data = [], page = 1, limit = 20, total = 0 } = {}
) {
  return sendSuccess(res, {
    statusCode: 200,
    message,
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1
    }
  });
}

export function sendError(
  res,
  { statusCode = 500, message = 'Internal server error', details = null } = {}
) {
  return res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {})
  });
}
