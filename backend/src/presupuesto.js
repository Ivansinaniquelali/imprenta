// calcula el presupuesto: precio base x cantidad x factor del material
const PRECIOS = { tarjetas: 0.5, volantes: 0.3, afiches: 4, banners: 25, libros: 18 };
const FACTOR = { 'papel bond': 1, 'papel couche': 1.4, 'cartulina': 1.7, 'vinil': 2.2 };

function calcular(tipo, material, cantidad) {
  const base = PRECIOS[tipo];
  const f = FACTOR[material];
  if (!base || !f) return null;
  return Math.round(base * f * cantidad * 100) / 100;
}
module.exports = { calcular, PRECIOS, FACTOR };
