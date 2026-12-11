// mide la fuerza de una clave: debil | intermedio | fuerte
function fuerzaClave(clave) {
  let puntos = 0;
  if (clave.length >= 8) puntos++;
  if (/[a-z]/.test(clave) && /[A-Z]/.test(clave)) puntos++;
  if (/[0-9]/.test(clave)) puntos++;
  if (/[^a-zA-Z0-9]/.test(clave)) puntos++;
  if (puntos <= 2) return 'debil';
  if (puntos === 3) return 'intermedio';
  return 'fuerte';
}
module.exports = { fuerzaClave };
