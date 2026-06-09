const Joi = require('joi');
const { validateUrl } = require('../../shared/utils/urlValidator');

const createLinkSchema = Joi.object({
  url: Joi.string().required().messages({
    'string.empty': 'URL is required',
    'any.required': 'URL is required',
  }),
  title: Joi.string().max(500).allow('', null),
  customSlug: Joi.string().allow(null, ''),
});

function validateCreateLink(input) {
  const { error: schemaError, value } = createLinkSchema.validate(input, {
    stripUnknown: true,
  });

  if (schemaError) {
    return {
      valid: false,
      error: schemaError.details[0].message,
    };
  }

  const urlValidation = validateUrl(value.url);
  if (!urlValidation.valid) {
    return urlValidation;
  }

  return {
    valid: true,
    data: {
      originalUrl: urlValidation.url,
      title: value.title || null,
    },
  };
}

const updateLinkSchema = Joi.object({
  title: Joi.string().max(500).allow(null, ''),
  status: Joi.string().valid('active', 'inactive', 'archived'),
});

function validateUpdateLink(input) {
  const { error, value } = updateLinkSchema.validate(input, {
    stripUnknown: true,
  });

  if (error) {
    return { valid: false, error: error.details[0].message };
  }

  return { valid: true, data: value };
}

module.exports = { validateCreateLink, validateUpdateLink };
