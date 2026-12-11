import { useState } from 'react';
import api from './api';
import Login from './componentes/Login.jsx';
import Menu from './componentes/Menu.jsx';
import Clientes from './componentes/Clientes.jsx';
import Pedidos from './componentes/Pedidos.jsx';
import Estadisticas from './componentes/Estadisticas.jsx';
import Log from './componentes/Log.jsx';

export default function App() {
  // usuario guardado al hacer login
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem('usuario');
    return guardado ? JSON.parse(guardado) : null;
  });
  const [pagina, setPagina] = useState('pedidos');

  function entrar(datos) {
    localStorage.setItem('token', datos.token);
    localStorage.setItem('usuario', JSON.stringify(datos.usuario));
    setUsuario(datos.usuario);
  }

  async function salir() {
    try { await api.post('/auth/logout'); } catch (e) { /* si falla igual sale */ }
    localStorage.clear();
    setUsuario(null);
  }

  if (!usuario) return <Login onEntrar={entrar} />;

  return (
    <div>
      <Menu usuario={usuario} pagina={pagina} onCambiar={setPagina} onSalir={salir} />
      <main className="contenido">
        {pagina === 'pedidos' && <Pedidos usuario={usuario} />}
        {pagina === 'clientes' && <Clientes usuario={usuario} />}
        {pagina === 'estadisticas' && <Estadisticas />}
        {pagina === 'log' && usuario.rol === 'admin' && <Log />}
      </main>
    </div>
  );
}
