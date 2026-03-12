import React, { useState, useEffect } from 'react';
import { Plus, Download } from 'lucide-react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import { licenciamentosAPI, sitesAPI } from '../services/api';
import { toast } from 'sonner';
import { exportToExcel } from '../utils/exportUtils';

const Licenciamento = () => {
  const [licenciamentos, setLicenciamentos] = useState([]);
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    site_id: '', orgao: '', operadora: '', status: 'Em Análise',
    data_protocolo: '', prazo: '', viabilidade: ''
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [licRes, sitesRes] = await Promise.all([
        licenciamentosAPI.getAll().catch(() => ({ data: [] })),
        sitesAPI.getAll().catch(() => ({ data: [] }))
      ]);
      setLicenciamentos(licRes.data);
      setSites(sitesRes.data);
    } catch (error) {
      toast.error('Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await licenciamentosAPI.update(editingId, formData);
        toast.success('Licenciamento atualizado!');
      } else {
        await licenciamentosAPI.create(formData);
        toast.success('Licenciamento criado!');
      }
      setIsModalOpen(false);
      resetForm();
      loadData();
    } catch (error) {
      toast.error('Erro ao salvar');
    }
  };

  const handleEdit = (row) => {
    setFormData(row);
    setEditingId(row._id);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Deseja excluir?')) {
      try {
        await licenciamentosAPI.delete(id);
        toast.success('Licenciamento excluído!');
        loadData();
      } catch (error) {
        toast.error('Erro ao excluir');
      }
    }
  };

  const resetForm = () => {
    setFormData({ site_id: '', orgao: '', operadora: '', status: 'Em Análise', data_protocolo: '', prazo: '', viabilidade: '' });
    setEditingId(null);
  };

  const handleExport = () => {
    const data = licenciamentos.map(lic => ({
      'Site': sites.find(s => s._id === lic.site_id)?.nome || '-',
      'Órgão': lic.orgao,
      'Operadora': lic.operadora || '-',
      'Status': lic.status,
      'Data Protocolo': lic.data_protocolo || '-',
      'Prazo': lic.prazo || '-',
      'Viabilidade': lic.viabilidade || '-'
    }));
    const success = exportToExcel(data, 'Licenciamentos');
    if (success) {
      toast.success('Relatório exportado!');
    } else {
      toast.error('Erro ao exportar');
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'Em Análise' || status === 'Em Andamento') return 'blue';
    if (status === 'Aguardando') return 'yellow';
    if (status === 'Aprovado') return 'green';
    return 'red';
  };

  const columns = [
    { header: 'Site', field: 'site_id', render: (row) => sites.find(s => s._id === row.site_id)?.nome || row.site_id },
    { header: 'Órgão', field: 'orgao' },
    { header: 'Operadora', field: 'operadora' },
    { header: 'Status', field: 'status', render: (row) => <Badge text={row.status} type={getStatusBadge(row.status)} /> },
    { header: 'Data Protocolo', field: 'data_protocolo' },
    { header: 'Prazo', field: 'prazo' }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Licenciamento</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={handleExport} className="btn-secondary">
            <Download size={20} /> Exportar Excel
          </button>
          <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="btn-primary">
            <Plus size={20} /> Novo Licenciamento
          </button>
        </div>
      </div>
      
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
          <div style={{ textAlign: 'center' }}>
            <div className="spinner" style={{ width: '40px', height: '40px', border: '4px solid #333', borderTop: '4px solid #10b981', borderRadius: '50%', margin: '0 auto 20px' }}></div>
            <p style={{ color: '#888' }}>Carregando licenciamentos...</p>
          </div>
        </div>
      ) : (
        <DataTable columns={columns} data={licenciamentos} onEdit={handleEdit} onDelete={handleDelete} />
      )}
      
      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); resetForm(); }} title={editingId ? 'Editar Licenciamento' : 'Novo Licenciamento'}>
        <form onSubmit={handleSubmit} className="form">
          <select value={formData.site_id} onChange={(e) => setFormData({...formData, site_id: e.target.value})} required>
            <option value="">Selecione o Site</option>
            {sites.map(s => <option key={s._id} value={s._id}>{s.nome}</option>)}
          </select>
          <input type="text" placeholder="Órgão" value={formData.orgao} onChange={(e) => setFormData({...formData, orgao: e.target.value})} required />
          <input type="text" placeholder="Operadora" value={formData.operadora} onChange={(e) => setFormData({...formData, operadora: e.target.value})} />
          <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}>
            <option>Em Análise</option>
            <option>Aprovado</option>
            <option>Negado</option>
          </select>
          <input type="date" placeholder="Data Protocolo" value={formData.data_protocolo} onChange={(e) => setFormData({...formData, data_protocolo: e.target.value})} />
          <input type="text" placeholder="Prazo" value={formData.prazo} onChange={(e) => setFormData({...formData, prazo: e.target.value})} />
          <input type="text" placeholder="Viabilidade" value={formData.viabilidade} onChange={(e) => setFormData({...formData, viabilidade: e.target.value})} />
          <button type="submit" className="btn-primary">{editingId ? 'Atualizar' : 'Criar'}</button>
        </form>
      </Modal>
    </div>
  );
};

export default Licenciamento;
