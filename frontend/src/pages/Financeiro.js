import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import { financeiroAPI, clientesAPI, sitesAPI } from '../services/api';
import { toast } from 'sonner';
import './Financeiro.css';

const Financeiro = () => {
  const [financeiro, setFinanceiro] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [sites, setSites] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [resumo, setResumo] = useState({
    real: { entradas: 0, custos: 0, lucro: 0 },
    projetado: { entradas: 0, custos: 0, lucro: 0 }
  });
  const [formData, setFormData] = useState({
    tipo: 'Entrada',
    categoria: '',
    descricao: '',
    valor: '',
    data: '',
    cliente_id: '',
    site_id: ''
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [finRes, cliRes, sitesRes] = await Promise.all([
        financeiroAPI.getAll(),
        clientesAPI.getAll(),
        sitesAPI.getAll()
      ]);
      setFinanceiro(finRes.data);
      setClientes(cliRes.data);
      setSites(sitesRes.data);
    } catch (error) {
      toast.error('Erro ao carregar dados');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await financeiroAPI.update(editingId, formData);
        toast.success('Transação atualizada!');
      } else {
        await financeiroAPI.create(formData);
        toast.success('Transação criada!');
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
        await financeiroAPI.delete(id);
        toast.success('Transação excluída!');
        loadData();
      } catch (error) {
        toast.error('Erro ao excluir');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      tipo: 'Entrada',
      categoria: '',
      descricao: '',
      valor: '',
      data: '',
      cliente_id: '',
      site_id: ''
    });
    setEditingId(null);
  };

  const entradas = financeiro.filter(f => f.tipo === 'Entrada').reduce((sum, f) => sum + parseFloat(f.valor || 0), 0);
  const saidas = financeiro.filter(f => f.tipo === 'Saída').reduce((sum, f) => sum + parseFloat(f.valor || 0), 0);
  const saldo = entradas - saidas;

  const columns = [
    { header: 'Tipo', field: 'tipo', render: (row) => <Badge text={row.tipo} type={row.tipo === 'Entrada' ? 'green' : 'red'} /> },
    { header: 'Descrição', field: 'descricao' },
    { header: 'Valor', field: 'valor', render: (row) => `R$ ${parseFloat(row.valor || 0).toFixed(2)}` },
    { header: 'Data', field: 'data' },
    { header: 'Categoria', field: 'categoria' },
    { header: 'Cliente', field: 'cliente_id', render: (row) => clientes.find(c => c._id === row.cliente_id)?.nome || '-' }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Financeiro</h1>
        <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="btn-primary">
          <Plus size={20} /> Nova Transação
        </button>
      </div>

      <div className="financial-cards">
        <div className="financial-card border-green">
          <span>Entradas</span>
          <h2>R$ {entradas.toFixed(2)}</h2>
        </div>
        <div className="financial-card border-red">
          <span>Saídas</span>
          <h2>R$ {saidas.toFixed(2)}</h2>
        </div>
        <div className="financial-card border-green">
          <span>Saldo</span>
          <h2>R$ {saldo.toFixed(2)}</h2>
        </div>
      </div>

      <DataTable columns={columns} data={financeiro} onEdit={handleEdit} onDelete={handleDelete} />
      
      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); resetForm(); }} title={editingId ? 'Editar Transação' : 'Nova Transação'}>
        <form onSubmit={handleSubmit} className="form">
          <select value={formData.tipo} onChange={(e) => setFormData({...formData, tipo: e.target.value})}>
            <option>Entrada</option>
            <option>Saída</option>
          </select>
          <input type="text" placeholder="Categoria" value={formData.categoria} onChange={(e) => setFormData({...formData, categoria: e.target.value})} required />
          <input type="text" placeholder="Descrição" value={formData.descricao} onChange={(e) => setFormData({...formData, descricao: e.target.value})} required />
          <input type="number" placeholder="Valor" value={formData.valor} onChange={(e) => setFormData({...formData, valor: e.target.value})} required />
          <input type="date" placeholder="Data" value={formData.data} onChange={(e) => setFormData({...formData, data: e.target.value})} required />
          <select value={formData.cliente_id} onChange={(e) => setFormData({...formData, cliente_id: e.target.value})}>
            <option value="">Selecione Cliente (Opcional)</option>
            {clientes.map(c => <option key={c._id} value={c._id}>{c.nome}</option>)}
          </select>
          <select value={formData.site_id} onChange={(e) => setFormData({...formData, site_id: e.target.value})}>
            <option value="">Selecione Site (Opcional)</option>
            {sites.map(s => <option key={s._id} value={s._id}>{s.nome}</option>)}
          </select>
          <button type="submit" className="btn-primary">{editingId ? 'Atualizar' : 'Criar'}</button>
        </form>
      </Modal>
    </div>
  );
};

export default Financeiro;
