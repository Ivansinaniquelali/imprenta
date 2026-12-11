import { fuerzaClave } from '../clave';

// barrita que muestra si la clave es debil intermedio o fuerte
export default function FuerzaClave({ clave }) {
  if (!clave) return null;
  const nivel = fuerzaClave(clave);
  return <div className={'fuerza ' + nivel}>Clave {nivel}</div>;
}
