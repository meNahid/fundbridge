import serialize from './serialize.js';

/** Success envelope shared by every endpoint. */
export function sendSuccess(res, data = {}, message = 'Operation completed successfully', statusCode = 200) {
  return res.status(statusCode).json({ success: true, message, data: serialize(data) });
}

export function sendPaginated(res, items, meta, message = 'Items retrieved successfully') {
  return res.status(200).json({
    success: true,
    message,
    data: serialize(items),
    meta,
  });
}
