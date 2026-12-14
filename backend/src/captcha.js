// captcha simple: suma de dos numeros guardada en memoria
const crypto = require('crypto');
const guardados = new Map(); // id -> { respuesta, expira }

function nuevo() {
  const a = Math.floor(Math.random() * 9) + 1;
  const b = Math.floor(Math.random() * 9) + 1;
  const id = crypto.randomBytes(8).toString('hex');
  guardados.set(id, { respuesta: a + b, expira: Date.now() + 5 * 60 * 1000 });
  return { id, pregunta: `${a} + ${b} = ?` };
}

// sirve una sola vez
function verificar(id, respuesta) {
  const c = guardados.get(id);
  guardados.delete(id);
  if (!c || c.expira < Date.now()) return false;
  return Number(respuesta) === c.respuesta;
}
//10.El captcha es una suma que sirve una sola vez
//el login entrega un token con el rol 
// y solo Rol impide que un operario haga cosas del dueño
// solo es una medida de seguridad mas 
module.exports = { nuevo, verificar };
