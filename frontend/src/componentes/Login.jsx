import { useState, useEffect } from 'react';
import api, { mensajeError } from '../api';
import FuerzaClave from './FuerzaClave.jsx';
import { fuerzaClave } from '../clave';

// una sola pantalla con 4 modos: login registro olvide recuperar
export default function Login({ onEntrar }) {
  const [modo, setModo] = useState('login');
  const [form, setForm] = useState({ nombre: '', email: '', password: '', codigo: '', respuesta: '' });
  const [captcha, setCaptcha] = useState({ id: '', pregunta: '' });
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  function cambiar(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function pedirCaptcha() {
    try {
      const r = await api.get('/auth/captcha');
      setCaptcha(r.data);
      setForm((f) => ({ ...f, respuesta: '' }));
    } catch (e) { setError(mensajeError(e)); }
  }

  useEffect(() => { pedirCaptcha(); }, []);

  function irA(nuevo) {
    setModo(nuevo); setError(''); setInfo('');
    if (nuevo === 'login') pedirCaptcha();
  }

  async function enviar(e) {
    e.preventDefault();
    setError(''); setInfo('');
    try {
      if (modo === 'login') {
        const r = await api.post('/auth/login', {
          email: form.email, password: form.password,
          captchaId: captcha.id, captchaRespuesta: form.respuesta
        });
        onEntrar(r.data);
      } else if (modo === 'registro') {
        if (fuerzaClave(form.password) === 'debil') return setError('La clave es debil');
        const r = await api.post('/auth/registro', { nombre: form.nombre, email: form.email, password: form.password });
        irA('login'); setInfo('Registrado como ' + r.data.rol + ' ya puedes ingresar');
      } else if (modo === 'olvide') {
        const r = await api.post('/auth/olvide', { email: form.email });
        // en demo el backend devuelve el codigo (en real iria por correo)
        setInfo(r.data.mensaje + (r.data.codigo_demo ? ' Codigo demo: ' + r.data.codigo_demo : ''));
        setModo('recuperar');
      } else if (modo === 'recuperar') {
        const r = await api.post('/auth/recuperar', { email: form.email, codigo: form.codigo, password: form.password });
        irA('login'); setInfo(r.data.mensaje);
      }
    } catch (err) {
      setError(mensajeError(err));
      if (modo === 'login') pedirCaptcha(); // el captcha sirve una sola vez
    }
  }

  const titulos = { login: 'Ingresar', registro: 'Crear cuenta', olvide: 'Olvide mi clave', recuperar: 'Nueva clave' };

  return (
    <div className="login">
      <form className="tarjeta" onSubmit={enviar}>
        <h2>Sistema de Imprenta</h2>
        <h3>{titulos[modo]}</h3>

        {modo === 'registro' && (
          <input name="nombre" placeholder="Nombre completo" value={form.nombre} onChange={cambiar} required />
        )}
        <input name="email" type="email" placeholder="Correo" value={form.email} onChange={cambiar} required />
        {modo === 'recuperar' && (
          <input name="codigo" placeholder="Codigo recibido" value={form.codigo} onChange={cambiar} required />
        )}
        {modo !== 'olvide' && (
          <input name="password" type="password" placeholder={modo === 'recuperar' ? 'Nueva clave' : 'Clave'}
            value={form.password} onChange={cambiar} required />
        )}
        {(modo === 'registro' || modo === 'recuperar') && <FuerzaClave clave={form.password} />}

        {modo === 'login' && (
          <div className="captcha">
            <span>{captcha.pregunta}</span>
            <input name="respuesta" placeholder="Respuesta" value={form.respuesta} onChange={cambiar} required />
          </div>
        )}

        {error && <p className="error">{error}</p>}
        {info && <p className="info">{info}</p>}

        <button type="submit" className="principal">{titulos[modo]}</button>

        <div className="enlaces">
          {modo !== 'login' && <a onClick={() => irA('login')}>Volver al login</a>}
          {modo === 'login' && <a onClick={() => irA('registro')}>Crear cuenta</a>}
          {modo === 'login' && <a onClick={() => irA('olvide')}>Olvide mi clave</a>}
        </div>
      </form>
    </div>
  );
}
