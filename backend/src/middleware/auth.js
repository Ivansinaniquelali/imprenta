// revisa que venga un token valido
const jwt = require('jsonwebtoken');

function auth(req, res, next) {
  const cab = req.headers.authorization || '';
  const token = cab.replace('Bearer ', '');
  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (e) {
    res.status(401).json({ error: 'No autorizado' });
  }
}

// solo deja pasar a ciertos roles
function soloRol(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.usuario.rol)) {
      return res.status(403).json({ error: 'No tienes permiso' });
    }
    next();
  };
  // 10.esta conectodo capcha ay un error no lo entiedo buscar solucion
  // ya lo resolvi pero no lo entendi estudiar esa parte
}

module.exports = { auth, soloRol };
