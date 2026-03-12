import React, { useState, useEffect } from 'react';
import { Plus, Download, AlertTriangle } from 'lucide-react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { taxasAPI } from '../services/api';
import { toast } from 'sonner';
import { exportToExcel } from '../utils/exportUtils';

const Taxas = () => {
  const [taxas, setTaxas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    descricao: '', valor: '', data_vencimento: '', status: 'Pendente',
    processo_id: '', tipo_processo: ''
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const response = await taxasAPI.getAll().catch(() => ({ data: [] }));
      setTaxas(response.data);
    } catch (error) {
      toast.error('Erro ao carregar taxas');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await taxasAPI.update(editingId, formData);
        toast.success('Taxa atualizada!');
      } else {
        await taxasAPI.create(formData);
        toast.success('Taxa criada!');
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
        await taxasAPI.delete(id);
        toast.success('Taxa excluída!');
        loadData();
      } catch (error) {
        toast.error('Erro ao excluir');
      }
    }
  };

  const resetForm = () => {
    setFormData({ descricao: '', valor: '', data_vencimento: '', status: 'Pendente', processo_id: '', tipo_processo: '' });
    setEditingId(null);
  };

  const handleExport = () => {
    const data = taxas.map(taxa => ({
      'Descrição': taxa.descricao,
      'Valor': taxa.valor,
      'Vencimento': taxa.data_vencimento,
      'Status': taxa.status,
      'Processo ID': taxa.processo_id || '-',
      'Tipo Processo': taxa.tipo_processo || '-'
    }));
    const success = exportToExcel(data, 'Taxas');
    if (success) {
      toast.success('Relatório exportado!');
    } else {
      toast.error('Erro ao exportar');
    }
  };

  const getTaxasVencidas = () => {
    const hoje = new Date();
    return taxas.filter(t => new Date(t.data_vencimento) < hoje && t.status === 'Pendente').length;
  };

  const columns = [
    { header: 'Descrição', field: 'descricao' },
    { header: 'Valor', field: 'valor', render: (row) => `R$ ${row.valor}` },
    { header: 'Vencimento', field: 'data_vencimento' },
    { header: 'Status', field: 'status' },
    { header: 'Tipo Processo', field: 'tipo_processo' }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Taxas</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={handleExport} className="btn-secondary">
            <Download size={20} /> Exportar Excel
          </button>
          <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="btn-primary">
            <Plus size={20} /> Nova Taxa
          </button>
        </div>
      </div>

      {getTaxasVencidas() > 0 && (
        <div style={{ background: '#dc2626', padding: '15px', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <AlertTriangle size={24} />
          <div>
            <strong>Atenção!</strong> Você tem {getTaxasVencidas()} taxa(s) vencida(s) pendente(s).
          </div>
        </div>
      )}
      
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
          <div style={{ textAlign: 'center' }}>
            <div className="spinner" style={{ width: '40px', height: '40px', border: '4px solid #333', borderTop: '4px solid #10b981', borderRadius: '50%', margin: '0 auto 20px' }}></div>
            <p style={{ color: '#888' }}>Carregando taxas...</p>
          </div>
        </div>
      ) : (
        <DataTable columns={columns} data={taxas} onEdit={handleEdit} onDelete={handleDelete} />
      )}
      
      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); resetForm(); }} title={editingId ? 'Editar Taxa' : 'Nova Taxa'}>
        <form onSubmit={handleSubmit} className="form">
          <input type="text" placeholder="Descrição" value={formData.descricao} onChange={(e) => setFormData({...formData, descricao: e.target.value})} required />
          <input type="number" placeholder="Valor" value={formData.valor} onChange={(e) => setFormData({...formData, valor: e.target.value})} required />
          <input type="date" placeholder="Data Vencimento" value={formData.data_vencimento} onChange={(e) => setFormData({...formData, data_vencimento: e.target.value})} required />
          <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}>
            <option>Pendente</option>
            <option>Pago</option>
            <option>Atrasado</option>
          </select>
          <input type="text" placeholder="Processo ID" value={formData.processo_id} onChange={(e) => setFormData({...formData, processo_id: e.target.value})} />
          <input type="text" placeholder="Tipo Processo" value={formData.tipo_processo} onChange={(e) => setFormData({...formData, tipo_processo: e.target.value})} />
          <button type="submit" className="btn-primary">{editingId ? 'Atualizar' : 'Criar'}</button>
        </form>
      </Modal>
    </div>
  );
};

export default Taxas;
