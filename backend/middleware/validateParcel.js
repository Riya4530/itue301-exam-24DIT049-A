const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (typeof destinationCity !== 'string' || !destinationCity.trim()) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity is required and must be a non-empty string',
    });
  }

  const parsedWeight = Number(weightKg);
  if (weightKg === undefined || weightKg === null || weightKg === '' || Number.isNaN(parsedWeight)) {
    return res.status(400).json({
      success: false,
      message: 'weightKg is required and must be a valid number',
    });
  }

  if (parsedWeight < 0.1 || parsedWeight > 30) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be between 0.1 and 30 kg',
    });
  }

  if (!['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: 'serviceType must be either standard or express',
    });
  }

  next();
};

module.exports = validateParcel;
