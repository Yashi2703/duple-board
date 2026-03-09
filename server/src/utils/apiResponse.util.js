/**
 * Consistent API response formatter
 */

class ApiResponse {
  /**
   * Success response
   */
  static success(res, { statusCode = 200, message = 'Success', data = null, meta = null }) {
    const response = {
      success: true,
      message,
    };

    if (data !== null) {
      response.data = data;
    }

    if (meta !== null) {
      response.meta = meta;
    }

    return res.status(statusCode).json(response);
  }

  /**
   * Paginated success response
   */
  static paginated(res, { message = 'Success', data, page, limit, total }) {
    return res.status(200).json({
      success: true,
      message,
      data,
      meta: {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  }

  /**
   * Error response
   */
  static error(res, { statusCode = 500, message = 'Internal Server Error', errors = [] }) {
    return res.status(statusCode).json({
      success: false,
      message,
      errors,
    });
  }
}

module.exports = ApiResponse;
