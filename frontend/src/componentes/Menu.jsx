// punto 2 ,menu de arriba recibe todo por props
export default function Menu({ usuario, pagina, onCambiar, onSalir }) {
  const opciones = [
    { id: 'pedidos', texto: 'Pedidos' },
    { id: 'clientes', texto: 'Clientes' },
    { id: 'estadisticas', texto: 'Estadisticas' }
  ];
  // el log solo lo ve el admin o dueño
  if (usuario.rol === 'admin') opciones.push({ id: 'log', texto: 'Log de acceso' });

  return (
    <header className="menu">
      <strong className="marca">Imprenta</strong>
      <nav>
        {opciones.map((o) => (
          <button key={o.id} className={pagina === o.id ? 'activo' : ''} onClick={() => onCambiar(o.id)}>
            {o.texto}
          </button>
        ))}
      </nav>
      <span className="quien">{usuario.nombre} ({usuario.rol})</span>
      <button className="salir" onClick={onSalir}>Salir</button>
    </header>
  );
}
