import { useState, useEffect } from 'react';
import api, { mensajeError } from '../api';

const vacio = { cliente_id: '', tipo_producto: 'tarjetas', material: 'papel bond', cantidad: '', especificaciones: '', fecha_entrega: '', estado: 'pendiente' };

export default function Pedidos({ usuario }) {
  const [lista, setLista] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [precios, setPrecios] = useState({});
  const [factores, setFactores] = useState({});
  const [form, setForm] = useState(vacio);
  const [editando, setEditando] = useState(null);
  const [error, setError] = useState('');
//4punto, fronted en react
  async function cargar() {
    try {
      const [p, c, o] = await Promise.all([api.get('/pedidos'), api.get('/clientes'), api.get('/pedidos/opciones')]);
      setLista(p.data); setClientes(c.data);
      setPrecios(o.data.precios); setFactores(o.data.factores);
    } catch (e) { setError(mensajeError(e)); }
  }
  useEffect(() => { cargar(); }, []);

  function cambiar(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  // presupuesto en vivo (el servidor lo vuelve a calcular)
  const presupuesto = form.cantidad > 0
    ? (precios[form.tipo_producto] * factores[form.material] * form.cantidad).toFixed(2)
    : '0.00';
 ////6.valido el frontend para avisar rapido al backend
  function validar() {
    if (!form.cliente_id) return 'Elige un cliente';
    if (!(Number(form.cantidad) >= 1 && Number(form.cantidad) <= 100000)) return 'Cantidad entre 1 y 100000';
    if (!form.fecha_entrega) return 'Elige la fecha de entrega';
    return '';
  }

  async function guardar(e) {
    e.preventDefault();
    const msg = validar();
    if (msg) return setError(msg);
    try {
      if (editando) await api.put('/pedidos/' + editando, form);
      else await api.post('/pedidos', form);
      setForm(vacio); setEditando(null); setError('');
      cargar();
    } catch (err) { setError(mensajeError(err)); }
  }

  function editar(p) {
    setEditando(p.id);
    setForm({
      cliente_id: p.cliente_id, tipo_producto: p.tipo_producto, material: p.material,
      cantidad: p.cantidad, especificaciones: p.especificaciones || '',
      fecha_entrega: p.fecha_entrega.slice(0, 10), estado: p.estado
    });
    window.scrollTo(0, 0);
  }

  async function eliminar(id) {
    if (!confirm('Eliminar este pedido?')) return;
    try { await api.delete('/pedidos/' + id); cargar(); }
    catch (err) { setError(mensajeError(err)); }
  }

  // cambia solo el estado desde la tabla
  async function cambiarEstado(p, estado) {
    try {
      await api.put('/pedidos/' + p.id, { ...p, fecha_entrega: p.fecha_entrega.slice(0, 10), estado });
      cargar();
    } catch (err) { setError(mensajeError(err)); }
  }

  // abre el pdf en otra pestana
  async function verPdf() {
    try {
      const r = await api.get('/reportes/pedidos.pdf', { responseType: 'blob' });
      const url = URL.createObjectURL(r.data);
      window.open(url, '_blank');
    } catch (err) { setError(mensajeError(err)); }
  }

  return (
    <section>
      <h2>Pedidos</h2>
      <form className="formulario" onSubmit={guardar}>
        <select name="cliente_id" value={form.cliente_id} onChange={cambiar}>
          <option value="">Cliente...</option>
          {clientes.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>
        <select name="tipo_producto" value={form.tipo_producto} onChange={cambiar}>
          {Object.keys(precios).map((t) => <option key={t}>{t}</option>)}
        </select>
        <select name="material" value={form.material} onChange={cambiar}>
          {Object.keys(factores).map((m) => <option key={m}>{m}</option>)}
        </select>
        <input name="cantidad" type="number" placeholder="Cantidad" value={form.cantidad} onChange={cambiar} />
        <input name="fecha_entrega" type="date" value={form.fecha_entrega} onChange={cambiar} />
        <select name="estado" value={form.estado} onChange={cambiar}>
          <option>pendiente</option><option>en produccion</option><option>entregado</option>
        </select>
        <input className="ancho" name="especificaciones" placeholder="Especificaciones" value={form.especificaciones} onChange={cambiar} />
        <div className="presupuesto">Presupuesto: <strong>Bs {presupuesto}</strong></div>
        <button className="principal">{editando ? 'Actualizar' : 'Registrar pedido'}</button>
        {editando && <button type="button" onClick={() => { setEditando(null); setForm(vacio); }}>Cancelar</button>}
      </form>
      {error && <p className="error">{error}</p>}

      <button onClick={verPdf}>Ver reporte PDF</button>

      <div className="tabla-scroll">
        <table>
          <thead>
            <tr><th>ID</th><th>Cliente</th><th>Producto</th><th>Material</th><th>Cant.</th><th>Presupuesto</th><th>Entrega</th><th>Estado</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            {lista.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td><td>{p.cliente}</td><td>{p.tipo_producto}</td><td>{p.material}</td>
                <td>{p.cantidad}</td><td>Bs {p.presupuesto}</td><td>{p.fecha_entrega.slice(0, 10)}</td>
                <td>
                  <select className={'estado ' + p.estado.replace(' ', '-')} value={p.estado} onChange={(e) => cambiarEstado(p, e.target.value)}>
                    <option>pendiente</option><option>en produccion</option><option>entregado</option>
                  </select>
                </td>
                <td>
                  <button onClick={() => editar(p)}>Editar</button>
                  {usuario.rol === 'admin' && <button className="peligro" onClick={() => eliminar(p.id)}>Eliminar</button>}
                </td>
              </tr>
            ))}
            {lista.length === 0 && <tr><td colSpan="9">Sin pedidos</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
