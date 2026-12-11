// si las validaciones fallaron responde con el primer error
const { validationResult } = require('express-validator');

module.exports = (req, res, next) => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    return res.status(400).json({ error: errores.array()[0].msg });
  }
  next();
};
