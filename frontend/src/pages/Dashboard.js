import React, { useState, useEffect } from 'react';
import StatsCard from '../components/StatsCard';
import { dashboardAPI } from '../services/api';
import { toast } from 'sonner';

const Dashboard = () => {
  const [stats, setStats] = useState({
    total_clientes: 0,
    total_sites: 0,
    total_aquisicoes: 0,
    total_licenciamentos: 0,
    entradas: 0,
    saidas: 0,
    saldo: 0,
    taxas_pendentes: 0
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await dashboardAPI.getStats();
      setStats(response.data);
    } catch (error) {
      toast.error('Erro ao carregar estatísticas');
    }
  };

  return (
    <div className="page-container">
      <h1>Painel de Controle</h1>
      <div className="stats-grid">
        <StatsCard title="Total de Clientes" value={stats.total_clientes} />
        <StatsCard title="Total de Sites" value={stats.total_sites} />
        <StatsCard title="Aquisições" value={stats.total_aquisicoes} />
        <StatsCard title="Licenciamentos" value={stats.total_licenciamentos} />
      </div>
      <div className="stats-grid">
        <StatsCard title="Entradas" value={`R$ ${stats.entradas.toFixed(2)}`} />
        <StatsCard title="Saídas" value={`R$ ${stats.saidas.toFixed(2)}`} />
        <StatsCard title="Saldo" value={`R$ ${stats.saldo.toFixed(2)}`} />
        <StatsCard title="Taxas Pendentes" value={stats.taxas_pendentes} />
      </div>
    </div>
  );
};

export default Dashboard;
