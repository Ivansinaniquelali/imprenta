import { useState, useEffect } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend } from 'chart.js';
import api, { mensajeError } from '../api';

Chart.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function Estadisticas() {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/reportes/estadisticas').then((r) => setDatos(r.data)).catch((e) => setError(mensajeError(e)));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!datos) return <p>Cargando...</p>;

  const porEstado = {
    labels: datos.porEstado.map((d) => d.estado),
    datasets: [{ data: datos.porEstado.map((d) => d.total), backgroundColor: ['#c9a227', '#3b6ea5', '#4a8a4a'] }]
  };
  const porTipo = {
    labels: datos.porTipo.map((d) => d.tipo),
    datasets: [{ label: 'Monto Bs', data: datos.porTipo.map((d) => Number(d.monto)), backgroundColor: '#3b6ea5' }]
  };

  return (
    <section>
      <h2>Estadisticas</h2>
      <div className="graficos">
        <div className="tarjeta">
          <h3>Pedidos por estado</h3>
          <Doughnut data={porEstado} />
        </div>
        <div className="tarjeta">
          <h3>Monto por tipo de producto</h3>
          <Bar data={porTipo} options={{ plugins: { legend: { display: false } } }} />
        </div>
      </div>
    </section>
  );
}
