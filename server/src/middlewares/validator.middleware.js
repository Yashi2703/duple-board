const ApiError = require('../utils/apiError.util');

/**
 * Generic validation middleware using Joi schemas.
 * @param {Object} schema - Joi schema with optional keys: body, query, params
 */
const validate = (schema) => {
  return (req, _res, next) => {
    const errors = [];

    for (const key of ['body', 'query', 'params']) {
      if (schema[key]) {
        const { error, value } = schema[key].validate(req[key], {
          abortEarly: false,
          stripUnknown: true,
          allowUnknown: false,
        });

        if (error) {
          error.details.forEach((detail) => {
            errors.push({
              field: detail.path.join('.'),
              message: detail.message.replace(/"/g, ''),
            });
          });
        } else {
          req[key] = value; // Replace with sanitized values
        }
      }
    }

    if (errors.length > 0) {
      return next(ApiError.badRequest('Validation Error', errors));
    }

    next();
  };
};

module.exports = validate;
