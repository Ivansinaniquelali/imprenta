import { useState, useEffect } from 'react';
import api, { mensajeError } from '../api';

const vacio = { nombre: '', telefono: '', contacto: '' };

export default function Clientes({ usuario }) {
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState(vacio);
  const [editando, setEditando] = useState(null); // id que se edita
  const [error, setError] = useState('');

  async function cargar() {
    try {
      const r = await api.get('/clientes');
      setLista(r.data);
    } catch (e) { setError(mensajeError(e)); }
  }
  useEffect(() => { cargar(); }, []);

  function cambiar(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  // validacion simple en el front (el back vuelve a validar)
  function validar() {
    if (form.nombre.trim().length < 3) return 'Nombre minimo 3 letras';
    if (!/^[0-9]{7,12}$/.test(form.telefono)) return 'Telefono solo numeros de 7 a 12 digitos';
    if (form.contacto.trim().length < 3) return 'Escribe el contacto';
    return '';
  }

  async function guardar(e) {
    e.preventDefault();
    const msg = validar();
    if (msg) return setError(msg);
    try {
      if (editando) await api.put('/clientes/' + editando, form);
      else await api.post('/clientes', form);
      setForm(vacio); setEditando(null); setError('');
      cargar();
    } catch (err) { setError(mensajeError(err)); }
  }

  function editar(c) {
    setEditando(c.id);
    setForm({ nombre: c.nombre, telefono: c.telefono, contacto: c.contacto });
  }

  async function eliminar(id) {
    if (!confirm('Eliminar este cliente y sus pedidos?')) return;
    try { await api.delete('/clientes/' + id); cargar(); }
    catch (err) { setError(mensajeError(err)); }
  }

  return (
    <section>
      <h2>Clientes</h2>
      <form className="formulario" onSubmit={guardar}>
        <input name="nombre" placeholder="Nombre o empresa" value={form.nombre} onChange={cambiar} />
        <input name="telefono" placeholder="Telefono" value={form.telefono} onChange={cambiar} />
        <input name="contacto" placeholder="Contacto" value={form.contacto} onChange={cambiar} />
        <button className="principal">{editando ? 'Actualizar' : 'Agregar'}</button>
        {editando && <button type="button" onClick={() => { setEditando(null); setForm(vacio); }}>Cancelar</button>}
      </form>
      {error && <p className="error">{error}</p>}

      <div className="tabla-scroll">
        <table>
          <thead><tr><th>ID</th><th>Nombre</th><th>Telefono</th><th>Contacto</th><th>Acciones</th></tr></thead>
          <tbody>
            {lista.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td><td>{c.nombre}</td><td>{c.telefono}</td><td>{c.contacto}</td>
                <td>
                  <button onClick={() => editar(c)}>Editar</button>
                  {usuario.rol === 'admin' && <button className="peligro" onClick={() => eliminar(c.id)}>Eliminar</button>}
                </td>
              </tr>
            ))}
            {lista.length === 0 && <tr><td colSpan="5">Sin clientes</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
