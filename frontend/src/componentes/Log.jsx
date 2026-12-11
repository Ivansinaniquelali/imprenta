import { useState, useEffect } from 'react';
import api, { mensajeError } from '../api';

// solo lo ve el admin
export default function Log() {
  const [lista, setLista] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/reportes/log').then((r) => setLista(r.data)).catch((e) => setError(mensajeError(e)));
  }, []);

  return (
    <section>
      <h2>Log de acceso</h2>
      {error && <p className="error">{error}</p>}
      <div className="tabla-scroll">
        <table>
          <thead><tr><th>Usuario</th><th>IP</th><th>Evento</th><th>Navegador</th><th>Fecha y hora</th></tr></thead>
          <tbody>
            {lista.map((l) => (
              <tr key={l.id}>
                <td>{l.usuario}</td><td>{l.ip}</td><td>{l.evento}</td>
                <td className="corto">{l.browser}</td><td>{l.fecha}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
