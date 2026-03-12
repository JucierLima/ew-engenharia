import React, { useState, useEffect, useMemo, useCallback } from 'react';
import styles from './Dashboard.module.css';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import StatsCard from '../components/StatsCard';
import { dashboardAPI, sitesAPI, aquisicoesAPI, licenciamentosAPI, taxasAPI } from '../services/api';
import { toast } from 'sonner';
import { TrendingUp, TrendingDown, DollarSign, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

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
  const [loading, setLoading] = useState(true);
  const [sites, setSites] = useState([]);
  const [aquisicoes, setAquisicoes] = useState([]);
  const [licenciamentos, setLicenciamentos] = useState([]);
  const [taxas, setTaxas] = useState([]);

  useEffect(() => {
    loadAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [statsRes, sitesRes, aqRes, licRes, taxasRes] = await Promise.all([
        dashboardAPI.getStats().catch(() => ({ data: stats })),
        sitesAPI.getAll().catch(() => ({ data: [] })),
        aquisicoesAPI.getAll().catch(() => ({ data: [] })),
        licenciamentosAPI.getAll().catch(() => ({ data: [] })),
        taxasAPI.getAll().catch(() => ({ data: [] }))
      ]);
      setStats(statsRes.data);
      setSites(sitesRes.data);
      setAquisicoes(aqRes.data);
      setLicenciamentos(licRes.data);
      setTaxas(taxasRes.data);
    } catch (error) {
      toast.error('Erro ao carregar dados do dashboard');
    } finally {
      setLoading(false);
    }
  };

  // Dados para gráficos
  const getSitesStatusData = () => {
    const statusCount = {};
    sites.forEach(site => {
      const status = site.status || 'Sem Status';
      statusCount[status] = (statusCount[status] || 0) + 1;
    });
    return Object.keys(statusCount).map(key => ({ name: key, value: statusCount[key] }));
  };

  const getAquisicoesStatusData = () => {
    const statusCount = {};
    aquisicoes.forEach(aq => {
      const status = aq.status || 'Sem Status';
      statusCount[status] = (statusCount[status] || 0) + 1;
    });
    return Object.keys(statusCount).map(key => ({ name: key, value: statusCount[key] }));
  };

  const getLicenciamentosStatusData = () => {
    const statusCount = {};
    licenciamentos.forEach(lic => {
      const status = lic.status || 'Sem Status';
      statusCount[status] = (statusCount[status] || 0) + 1;
    });
    return Object.keys(statusCount).map(key => ({ name: key, value: statusCount[key] }));
  };

  const getTaxasVencimentoData = () => {
    const hoje = new Date();
    const vencidas = taxas.filter(t => new Date(t.data_vencimento) < hoje && t.status === 'Pendente').length;
    const proximas = taxas.filter(t => {
      const diff = (new Date(t.data_vencimento) - hoje) / (1000 * 60 * 60 * 24);
      return diff >= 0 && diff <= 30 && t.status === 'Pendente';
    }).length;
    const futuras = taxas.filter(t => {
      const diff = (new Date(t.data_vencimento) - hoje) / (1000 * 60 * 60 * 24);
      return diff > 30 && t.status === 'Pendente';
    }).length;
    return [
      { name: 'Vencidas', value: vencidas, color: '#dc2626' },
      { name: 'Próximos 30 dias', value: proximas, color: '#f59e0b' },
      { name: 'Futuras', value: futuras, color: '#10b981' }
    ];
  };

  const getFinanceiroData = () => [
    { name: 'Entradas', valor: stats.entradas, color: '#10b981' },
    { name: 'Saídas', valor: stats.saidas, color: '#dc2626' },
    { name: 'Saldo', valor: stats.saldo, color: stats.saldo >= 0 ? '#10b981' : '#dc2626' }
  ];

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'];

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div style={{ textAlign: 'center' }}>
          <div className={styles.spinner}></div>
          <p>Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageContainer}>
      <div className={styles.header}>
        <h1>Painel de Controle</h1>
        <button onClick={loadAllData} className={styles.refreshBtn}>
          Atualizar Dados
        </button>
      </div>

      {/* Cards de Estatísticas Principais */}
<div className={styles.statsGrid}>
        <StatsCard 
          title="Total de Clientes" 
          value={stats.total_clientes} 
          icon={<DollarSign size={24} />}
          color="#3b82f6"
        />
        <StatsCard 
          title="Total de Sites" 
          value={stats.total_sites} 
          icon={<TrendingUp size={24} />}
          color="#10b981"
        />
        <StatsCard 
          title="Aquisições" 
          value={stats.total_aquisicoes} 
          icon={<CheckCircle size={24} />}
          color="#8b5cf6"
        />
        <StatsCard 
          title="Licenciamentos" 
          value={stats.total_licenciamentos} 
          icon={<Clock size={24} />}
          color="#f59e0b"
        />
      </div>

      {/* Cards Financeiros */}
      <div className={styles.statsGrid}>
        <div className={styles.card} style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
          <div className={styles.cardTitle}>
            <TrendingUp size={24} />
            <span>Entradas</span>
          </div>
          <h2 className={styles.cardValue}>R$ {stats.entradas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
        </div>
        
        <div className={styles.card} style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' }}>
          <div className={styles.cardTitle}>
            <TrendingDown size={24} />
            <span>Saídas</span>
          </div>
          <h2 className={styles.cardValue}>R$ {stats.saidas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
        </div>
        
        <div className={styles.card} style={{ background: stats.saldo >= 0 ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' }}>
          <div className={styles.cardTitle}>
            <DollarSign size={24} />
            <span>Saldo</span>
          </div>
          <h2 className={styles.cardValue}>R$ {stats.saldo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
        </div>
        
        <div className={styles.card} style={{ background: stats.taxas_pendentes > 0 ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' : 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)' }}>
          <div className={styles.cardTitle}>
            <AlertTriangle size={24} />
            <span>Taxas Pendentes</span>
          </div>
          <h2 className={styles.cardValue}>{stats.taxas_pendentes}</h2>
        </div>
      </div>

      {/* Gráficos */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
        {/* Gráfico de Sites por Status */}
        <div className={styles.chartContainer}>
          <h3 className={styles.chartTitle}>Sites por Status</h3>
          {getSitesStatusData().length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={getSitesStatusData()}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {getSitesStatusData().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className={styles.emptyState}>Nenhum site cadastrado</p>
          )}
        </div>

        {/* Gráfico Financeiro */}
        <div className={styles.chartContainer}>
          <h3 className={styles.chartTitle}>Visão Financeira</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={getFinanceiroData()}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="name" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f0f0f', border: '1px solid #333', borderRadius: '8px' }}
                formatter={(value) => [`R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 'Valor']}
              />
              <Bar dataKey="valor" radius={[8, 8, 0, 0]}>
                {getFinanceiroData().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Segunda linha de gráficos */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* Gráfico de Aquisições */}
        <div style={{ background: '#1a1a1a', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '18px' }}>Aquisições por Status</h3>
          {getAquisicoesStatusData().length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={getAquisicoesStatusData()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="name" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip contentStyle={{ backgroundColor: '#0f0f0f', border: '1px solid #333', borderRadius: '8px' }} />
                <Bar dataKey="value" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className={styles.emptyState}>Nenhuma aquisição cadastrada</p>
          )}
        </div>

        {/* Gráfico de Taxas */}
        <div style={{ background: '#1a1a1a', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '18px' }}>Taxas por Vencimento</h3>
          {getTaxasVencimentoData().some(d => d.value > 0) ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={getTaxasVencimentoData()}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {getTaxasVencimentoData().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
          <p className={styles.emptyState}>Nenhuma taxa pendente</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
