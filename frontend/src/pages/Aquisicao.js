import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { aquisicoesAPI, sitesAPI, clientesAPI } from '../services/api';
import { toast } from 'sonner';

const Aquisicao = () => {
  const [aquisicoes, setAquisicoes] = useState([]);
  const [sites, setSites] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isClienteModalOpen, setIsClienteModalOpen] = useState(false);
  const [isSiteModalOpen, setIsSiteModalOpen] = useState(false);
  const [novoCliente, setNovoCliente] = useState({ nome: '', cnpj: '', contato: '', email: '', telefone: '' });
  const [novoSite, setNovoSite] = useState({ nome: '', operadora: '' });
  const [formData, setFormData] = useState({
    cliente_id: '',
    site_id: '',
    candidato: '',
    hunter: '',
    status: 'Em Andamento',
    data_acionamento: '',
    data_inicio: '',
    valor: '',
    endereco: '',
    proprietario: '',
    contato: '',
    email: ''
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [aqRes, sitesRes, clientesRes] = await Promise.all([
        aquisicoesAPI.getAll().catch(() => ({ data: [] })),
        sitesAPI.getAll().catch(() => ({ data: [] })),
        clientesAPI.getAll().catch(() => ({ data: [] }))
      ]);
      setAquisicoes(aqRes.data);
      setSites(sitesRes.data);
      setClientes(clientesRes.data);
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
        await aquisicoesAPI.update(editingId, formData);
        toast.success('Aquisição atualizada!');
      } else {
        await aquisicoesAPI.create(formData);
        toast.success('Aquisição criada!');
      }
      setIsModalOpen(false);
      resetForm();
      loadData();
    } catch (error) {
      toast.error('Erro ao salvar');
    }
  };

  const handleEdit = (row) => {
    setFormData({
      cliente_id: row.cliente_id || '',
      site_id: row.site_id || '',
      candidato: row.candidato || '',
      hunter: row.hunter || '',
      status: row.status || 'Em Andamento',
      data_acionamento: row.data_acionamento || '',
      data_inicio: row.data_inicio || '',
      valor: row.valor || '',
      endereco: row.endereco || '',
      proprietario: row.proprietario || '',
      contato: row.contato || '',
      email: row.email || ''
    });
    setEditingId(row._id);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Deseja excluir?')) {
      try {
        await aquisicoesAPI.delete(id);
        toast.success('Aquisição excluída!');
        loadData();
      } catch (error) {
        toast.error('Erro ao excluir');
      }
    }
  };

  const handleCreateCliente = async (e) => {
    e.preventDefault();
    try {
      await clientesAPI.create(novoCliente);
      toast.success('Cliente criado!');
      setIsClienteModalOpen(false);
      setNovoCliente({ nome: '', cnpj: '', contato: '', email: '', telefone: '' });
      loadData();
    } catch (error) {
      toast.error('Erro ao criar cliente');
    }
  };

  const handleCreateSite = async (e) => {
    e.preventDefault();
    try {
      await sitesAPI.create(novoSite);
      toast.success('Site criado!');
      setIsSiteModalOpen(false);
      setNovoSite({ nome: '', operadora: '' });
      loadData();
    } catch (error) {
      toast.error('Erro ao criar site');
    }
  };

  const resetForm = () => {
    setFormData({
      cliente_id: '',
      site_id: '',
      candidato: '',
      hunter: '',
      status: 'Em Andamento',
      data_acionamento: '',
      data_inicio: '',
      valor: '',
      endereco: '',
      proprietario: '',
      contato: '',
      email: ''
    });
    setEditingId(null);
  };

  const getClienteNome = (clienteId) => {
    const cliente = clientes.find(c => c._id === clienteId);
    return cliente ? cliente.nome : '-';
  };

  const getSiteNome = (siteId) => {
    const site = sites.find(s => s._id === siteId);
    return site ? site.nome : '-';
  };

  const columns = [
    { header: 'Cliente', field: 'cliente_id', render: (row) => getClienteNome(row.cliente_id) },
    { header: 'Site', field: 'site_id', render: (row) => getSiteNome(row.site_id) },
    { header: 'Candidato', field: 'candidato' },
    { header: 'Hunter', field: 'hunter' },
    { header: 'Status', field: 'status' },
    { header: 'Valor', field: 'valor', render: (row) => row.valor ? `R$ ${parseFloat(row.valor).toFixed(2)}` : '-' }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Aquisição</h1>
        <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="btn-primary">
          <Plus size={20} /> Nova Aquisição
        </button>
      </div>
      
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
          <div style={{ textAlign: 'center' }}>
            <div className="spinner" style={{ width: '40px', height: '40px', border: '4px solid #333', borderTop: '4px solid #10b981', borderRadius: '50%', margin: '0 auto 20px' }}></div>
            <p style={{ color: '#888' }}>Carregando aquisições...</p>
          </div>
        </div>
      ) : (
        <DataTable columns={columns} data={aquisicoes} onEdit={handleEdit} onDelete={handleDelete} />
      )}
      
      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); resetForm(); }} title={editingId ? 'Editar Aquisição' : 'Nova Aquisição'}>
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label>Cliente *</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <select style={{ flex: 1 }} value={formData.cliente_id} onChange={(e) => setFormData({...formData, cliente_id: e.target.value})} required>
                <option value="">Selecione o Cliente</option>
                {clientes.map(c => <option key={c._id} value={c._id}>{c.nome}</option>)}
              </select>
              <button type="button" onClick={() => setIsClienteModalOpen(true)} className="btn-secondary" style={{ padding: '8px 16px' }}>+ Novo</button>
            </div>
          </div>
          
          <div className="form-group">
            <label>Site *</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <select style={{ flex: 1 }} value={formData.site_id} onChange={(e) => setFormData({...formData, site_id: e.target.value})} required>
                <option value="">Selecione o Site</option>
                {sites.map(s => <option key={s._id} value={s._id}>{s.nome}</option>)}
              </select>
              <button type="button" onClick={() => setIsSiteModalOpen(true)} className="btn-secondary" style={{ padding: '8px 16px' }}>+ Novo</button>
            </div>
          </div>
          
          <div className="form-group">
            <label>Candidato</label>
            <input type="text" placeholder="Candidato" value={formData.candidato} onChange={(e) => setFormData({...formData, candidato: e.target.value})} />
          </div>
          
          <div className="form-group">
            <label>Hunter</label>
            <input type="text" placeholder="Hunter" value={formData.hunter} onChange={(e) => setFormData({...formData, hunter: e.target.value})} />
          </div>
          
          <div className="form-group">
            <label>Acionamento</label>
            <input type="date" value={formData.data_acionamento} onChange={(e) => setFormData({...formData, data_acionamento: e.target.value})} />
          </div>
          
          <div className="form-group">
            <label>Início</label>
            <input type="date" value={formData.data_inicio} onChange={(e) => setFormData({...formData, data_inicio: e.target.value})} />
          </div>
          
          <div className="form-group">
            <label>Status</label>
            <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}>
              <option>Em Andamento</option>
              <option>Concluído</option>
              <option>Cancelado</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>Valor</label>
            <input type="number" step="0.01" placeholder="Valor" value={formData.valor} onChange={(e) => setFormData({...formData, valor: e.target.value})} />
          </div>
          
          <div className="form-group">
            <label>Endereço</label>
            <input type="text" placeholder="Endereço" value={formData.endereco} onChange={(e) => setFormData({...formData, endereco: e.target.value})} />
          </div>
          
          <div className="form-group">
            <label>Proprietário</label>
            <input type="text" placeholder="Proprietário" value={formData.proprietario} onChange={(e) => setFormData({...formData, proprietario: e.target.value})} />
          </div>
          
          <div className="form-group">
            <label>Contato</label>
            <input type="text" placeholder="Contato" value={formData.contato} onChange={(e) => setFormData({...formData, contato: e.target.value})} />
          </div>
          
          <div className="form-group">
            <label>E-mail</label>
            <input type="email" placeholder="E-mail" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
          </div>
          
          <button type="submit" className="btn-primary">{editingId ? 'Atualizar' : 'Criar'}</button>
        </form>
      </Modal>

      <Modal isOpen={isClienteModalOpen} onClose={() => setIsClienteModalOpen(false)} title="Novo Cliente">
        <form onSubmit={handleCreateCliente} className="form">
          <input type="text" placeholder="Nome *" value={novoCliente.nome} onChange={(e) => setNovoCliente({...novoCliente, nome: e.target.value})} required />
          <input type="text" placeholder="CNPJ" value={novoCliente.cnpj} onChange={(e) => setNovoCliente({...novoCliente, cnpj: e.target.value})} />
          <input type="text" placeholder="Contato" value={novoCliente.contato} onChange={(e) => setNovoCliente({...novoCliente, contato: e.target.value})} />
          <input type="email" placeholder="E-mail" value={novoCliente.email} onChange={(e) => setNovoCliente({...novoCliente, email: e.target.value})} />
          <input type="text" placeholder="Telefone" value={novoCliente.telefone} onChange={(e) => setNovoCliente({...novoCliente, telefone: e.target.value})} />
          <button type="submit" className="btn-primary">Criar Cliente</button>
        </form>
      </Modal>

      <Modal isOpen={isSiteModalOpen} onClose={() => setIsSiteModalOpen(false)} title="Novo Site">
        <form onSubmit={handleCreateSite} className="form">
          <input type="text" placeholder="Nome do Site *" value={novoSite.nome} onChange={(e) => setNovoSite({...novoSite, nome: e.target.value})} required />
          <input type="text" placeholder="Operadora *" value={novoSite.operadora} onChange={(e) => setNovoSite({...novoSite, operadora: e.target.value})} required />
          <button type="submit" className="btn-primary">Criar Site</button>
        </form>
      </Modal>
    </div>
  );
};

export default Aquisicao;
