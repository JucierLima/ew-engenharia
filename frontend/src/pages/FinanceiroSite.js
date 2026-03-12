import React, { useState, useEffect } from 'react';
import { Plus, DollarSign, AlertCircle, Download } from 'lucide-react';
import Modal from '../components/Modal';
import NovoSiteForm from '../components/NovoSiteForm';
import Badge from '../components/Badge';
import { sitesAPI, hunterAPI, custosAdicionaisAPI, adiantamentosAPI, financeiroAPI } from '../services/api';
import { toast } from 'sonner';
import { exportFinanceiroCompleto } from '../utils/exportUtils';
import './Financeiro.css';

const FinanceiroSite = () => {
  const [sites, setSites] = useState([]);
  const [selectedSite, setSelectedSite] = useState(null);
  const [dadosFinanceiros, setDadosFinanceiros] = useState(null);
  const [modalHunter, setModalHunter] = useState(false);
  const [modalCusto, setModalCusto] = useState(false);
  const [modalAdiantamento, setModalAdiantamento] = useState(false);
  const [modalNovoSite, setModalNovoSite] = useState(false);

  const [hunterForm, setHunterForm] = useState({
    hunter: '', valor_total: '', valor_primeira_etapa: '', valor_segunda_etapa: '',
    primeira_etapa_paga: false, segunda_etapa_paga: false
  });

  const [custoForm, setCustoForm] = useState({
    descricao: '', valor: '', data: '', categoria: ''
  });

  const [adiantamentoForm, setAdiantamentoForm] = useState({
    beneficiario: '', motivo: '', valor: '', data: ''
  });

  const [siteForm, setSiteForm] = useState({
    codigo: '', nome: '', cliente_id: '', proprietario: '', hunter: '', status: 'Em Negociação', valor_recebido: 0
  });

  useEffect(() => {
    loadSites();
    const params = new URLSearchParams(window.location.search);
    const searchParam = params.get('search');
    if (searchParam) {
      loadSites(searchParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadSites = async (searchQuery) => {
    try {
      const res = await sitesAPI.getAll(searchQuery);
      setSites(res.data);
      if (searchQuery && res.data.length > 0) {
        handleSelectSite(res.data[0]);
      }
    } catch (error) {
      toast.error('Erro ao carregar sites');
    }
  };

  const loadDadosFinanceiros = async (siteId) => {
    try {
      const res = await financeiroAPI.getSiteCompleto(siteId);
      setDadosFinanceiros(res.data);
    } catch (error) {
      toast.error('Erro ao carregar dados financeiros');
    }
  };

  const handleSelectSite = (site) => {
    setSelectedSite(site);
    loadDadosFinanceiros(site._id);
  };

  const handleSaveSite = async (formData) => {
    try {
      await sitesAPI.create(formData);
      toast.success('Site criado com sucesso!');
      setModalNovoSite(false);
      loadSites();
    } catch (error) {
      toast.error('Erro ao criar site');
    }
  };

  const handleUpdateSite = async () => {
    try {
      await sitesAPI.update(selectedSite._id, selectedSite);
      toast.success('Site atualizado!');
      loadDadosFinanceiros(selectedSite._id);
      loadSites();
    } catch (error) {
      toast.error('Erro ao atualizar site');
    }
  };

  const handleSaveHunter = async (e) => {
    e.preventDefault();
    try {
      const data = { ...hunterForm, site_id: selectedSite._id };
      if (dadosFinanceiros?.hunter) {
        await hunterAPI.update(dadosFinanceiros.hunter._id, data);
        toast.success('Pagamento hunter atualizado!');
      } else {
        await hunterAPI.create(data);
        toast.success('Pagamento hunter criado!');
      }
      setModalHunter(false);
      loadDadosFinanceiros(selectedSite._id);
    } catch (error) {
      toast.error('Erro ao salvar');
    }
  };

  const handleSaveCusto = async (e) => {
    e.preventDefault();
    try {
      await custosAdicionaisAPI.create({ ...custoForm, site_id: selectedSite._id });
      toast.success('Custo adicionado!');
      setModalCusto(false);
      setCustoForm({ descricao: '', valor: '', data: '', categoria: '' });
      loadDadosFinanceiros(selectedSite._id);
    } catch (error) {
      toast.error('Erro ao adicionar custo');
    }
  };

  const handleSaveAdiantamento = async (e) => {
    e.preventDefault();
    try {
      await adiantamentosAPI.create({ ...adiantamentoForm, site_id: selectedSite._id });
      toast.success('Adiantamento registrado!');
      setModalAdiantamento(false);
      setAdiantamentoForm({ beneficiario: '', motivo: '', valor: '', data: '' });
      loadDadosFinanceiros(selectedSite._id);
    } catch (error) {
      toast.error('Erro ao registrar adiantamento');
    }
  };

  const handleDeleteSite = async (siteId) => {
    if (window.confirm('Deseja excluir este site? Todos os dados financeiros relacionados serão mantidos.')) {
      try {
        await sitesAPI.delete(siteId);
        toast.success('Site excluído!');
        setSelectedSite(null);
        setDadosFinanceiros(null);
        loadSites();
      } catch (error) {
        toast.error('Erro ao excluir site');
      }
    }
  };

  const handleDeleteCusto = async (id) => {
    if (window.confirm('Deseja excluir este custo?')) {
      try {
        await custosAdicionaisAPI.delete(id);
        toast.success('Custo excluído!');
        loadDadosFinanceiros(selectedSite._id);
      } catch (error) {
        toast.error('Erro ao excluir');
      }
    }
  };

  const handleDeleteAdiantamento = async (id) => {
    if (window.confirm('Deseja excluir este adiantamento?')) {
      try {
        await adiantamentosAPI.delete(id);
        toast.success('Adiantamento excluído!');
        loadDadosFinanceiros(selectedSite._id);
      } catch (error) {
        toast.error('Erro ao excluir');
      }
    }
  };

  const handleExportExcel = async () => {
    toast.loading('Gerando relatório Excel...');
    const success = await exportFinanceiroCompleto(sitesAPI, hunterAPI, custosAdicionaisAPI, adiantamentosAPI);
    if (success) {
      toast.success('Relatório exportado com sucesso!');
    } else {
      toast.error('Erro ao exportar relatório');
    }
  };

  const openEditHunter = () => {
    if (dadosFinanceiros?.hunter) {
      setHunterForm(dadosFinanceiros.hunter);
    }
    setModalHunter(true);
  };

  const getStatusColor = (status) => {
    const colors = {
      'Em Negociação': 'blue',
      'Em Documentação': 'yellow',
      'Em Construção': 'orange',
      'Concluído': 'green'
    };
    return colors[status] || 'gray';
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Financeiro por Site</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={handleExportExcel} className="btn-secondary">
            <Download size={20} /> Exportar Excel
          </button>
          <button onClick={() => setModalNovoSite(true)} className="btn-primary">
            <Plus size={20} /> Novo Site
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '20px' }}>
        <div style={{ background: '#1a1a1a', padding: '20px', borderRadius: '8px', height: 'fit-content' }}>
          <h3 style={{ marginBottom: '15px' }}>Sites</h3>
          {sites.map(site => (
            <div
              key={site._id}
              onClick={() => handleSelectSite(site)}
              style={{
                padding: '12px',
                background: selectedSite?._id === site._id ? '#2a2a2a' : '#0f0f0f',
                borderRadius: '6px',
                marginBottom: '8px',
                cursor: 'pointer',
                border: selectedSite?._id === site._id ? '2px solid #10b981' : '2px solid transparent'
              }}
            >
              <div style={{ fontWeight: 'bold' }}>{site.nome}</div>
              <div style={{ fontSize: '12px', color: '#888' }}>{site.operadora || 'Sem operadora'}</div>
              <Badge text={site.status} type={getStatusColor(site.status)} />
            </div>
          ))}
        </div>

        <div>
          {!selectedSite ? (
            <div style={{ textAlign: 'center', padding: '60px', color: '#666' }}>
              <DollarSign size={48} />
              <p>Selecione um site para ver os detalhes financeiros</p>
            </div>
          ) : (
            <>
              <div style={{ background: '#1a1a1a', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                  <h2>{selectedSite.nome} - {selectedSite.operadora}</h2>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <Badge text={selectedSite.status} type={getStatusColor(selectedSite.status)} />
                    <button onClick={() => handleDeleteSite(selectedSite._id)} style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' }}>Excluir Site</button>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '14px' }}>
                  <div><strong>Operadora:</strong> {selectedSite.operadora}</div>
                  <div><strong>Empresa:</strong> {selectedSite.empresa_solicitante || '-'}</div>
                  <div><strong>Código Empresa:</strong> {selectedSite.codigo_empresa || '-'}</div>
                  <div><strong>Sharking:</strong> {selectedSite.sharking || '-'}</div>
                  <div><strong>ID Operadora:</strong> {selectedSite.id_operadora || '-'}</div>
                  <div><strong>Cidade/Estado:</strong> {selectedSite.cidade || '-'} / {selectedSite.estado || '-'}</div>
                  <div>
                    <strong>Valor Recebido:</strong>
                    <input
                      type="number"
                      value={selectedSite.valor_recebido || 0}
                      onChange={(e) => setSelectedSite({ ...selectedSite, valor_recebido: parseFloat(e.target.value) })}
                      onBlur={handleUpdateSite}
                      style={{ marginLeft: '10px', padding: '4px 8px', background: '#0f0f0f', border: '1px solid #333', borderRadius: '4px', color: '#fff' }}
                    />
                  </div>
                  <div>
                    <strong>Status:</strong>
                    <select
                      value={selectedSite.status}
                      onChange={(e) => setSelectedSite({ ...selectedSite, status: e.target.value })}
                      onBlur={handleUpdateSite}
                      style={{ marginLeft: '10px', padding: '4px 8px', background: '#0f0f0f', border: '1px solid #333', borderRadius: '4px', color: '#fff' }}
                    >
                      <option>Em Negociação</option>
                      <option>Em Documentação</option>
                      <option>Em Construção</option>
                      <option>Concluído</option>
                    </select>
                  </div>
                </div>
              </div>

              {dadosFinanceiros && (
                <>
                  <div className="financial-cards" style={{ marginBottom: '20px' }}>
                    <div className="financial-card border-green">
                      <span>Valor Recebido</span>
                      <h2>R$ {dadosFinanceiros.resumo.valor_recebido.toFixed(2)}</h2>
                    </div>
                    <div className="financial-card border-red">
                      <span>Total Investido</span>
                      <h2>R$ {dadosFinanceiros.resumo.total_investido.toFixed(2)}</h2>
                    </div>
                    <div className={`financial-card ${dadosFinanceiros.resumo.lucro >= 0 ? 'border-green' : 'border-red'}`}>
                      <span>Lucro</span>
                      <h2>R$ {dadosFinanceiros.resumo.lucro.toFixed(2)}</h2>
                    </div>
                  </div>

                  <div style={{ background: '#1a1a1a', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                      <h3>Pagamento Hunter</h3>
                      <button onClick={openEditHunter} className="btn-primary">
                        {dadosFinanceiros.hunter ? 'Editar' : <><Plus size={16} /> Adicionar</>}
                      </button>
                    </div>
                    {dadosFinanceiros.hunter ? (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px', fontSize: '14px' }}>
                        <div>
                          <strong>Hunter:</strong> {dadosFinanceiros.hunter.hunter}
                        </div>
                        <div>
                          <strong>Valor Total:</strong> R$ {dadosFinanceiros.hunter.valor_total.toFixed(2)}
                        </div>
                        <div>
                          <strong>1ª Etapa (50%):</strong> R$ {dadosFinanceiros.hunter.valor_primeira_etapa.toFixed(2)}
                          <Badge text={dadosFinanceiros.hunter.primeira_etapa_paga ? 'Pago' : 'Pendente'} type={dadosFinanceiros.hunter.primeira_etapa_paga ? 'green' : 'red'} />
                        </div>
                        <div>
                          <strong>2ª Etapa (50%):</strong> R$ {dadosFinanceiros.hunter.valor_segunda_etapa.toFixed(2)}
                          <Badge text={dadosFinanceiros.hunter.segunda_etapa_paga ? 'Pago' : 'Pendente'} type={dadosFinanceiros.hunter.segunda_etapa_paga ? 'green' : 'red'} />
                        </div>
                        <div>
                          <strong>Total Pago:</strong> R$ {dadosFinanceiros.resumo.hunter_pago.toFixed(2)}
                        </div>
                        <div>
                          <strong>Pendente:</strong> R$ {dadosFinanceiros.resumo.hunter_pendente.toFixed(2)}
                        </div>
                      </div>
                    ) : (
                      <p style={{ color: '#666' }}>Nenhum pagamento de hunter cadastrado</p>
                    )}
                  </div>

                  <div style={{ background: '#1a1a1a', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                      <h3>Custos Adicionais (R$ {dadosFinanceiros.resumo.total_custos_adicionais.toFixed(2)})</h3>
                      <button onClick={() => setModalCusto(true)} className="btn-primary">
                        <Plus size={16} /> Adicionar Custo
                      </button>
                    </div>
                    {dadosFinanceiros.custos_adicionais.length > 0 ? (
                      <table style={{ width: '100%', fontSize: '14px' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid #333' }}>
                            <th style={{ textAlign: 'left', padding: '8px' }}>Descrição</th>
                            <th style={{ textAlign: 'left', padding: '8px' }}>Categoria</th>
                            <th style={{ textAlign: 'right', padding: '8px' }}>Valor</th>
                            <th style={{ textAlign: 'center', padding: '8px' }}>Data</th>
                            <th style={{ textAlign: 'center', padding: '8px' }}>Ações</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dadosFinanceiros.custos_adicionais.map(custo => (
                            <tr key={custo._id} style={{ borderBottom: '1px solid #222' }}>
                              <td style={{ padding: '8px' }}>{custo.descricao}</td>
                              <td style={{ padding: '8px' }}>{custo.categoria || '-'}</td>
                              <td style={{ padding: '8px', textAlign: 'right' }}>R$ {custo.valor.toFixed(2)}</td>
                              <td style={{ padding: '8px', textAlign: 'center' }}>{custo.data}</td>
                              <td style={{ padding: '8px', textAlign: 'center' }}>
                                <button onClick={() => handleDeleteCusto(custo._id)} style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}>Excluir</button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <p style={{ color: '#666' }}>Nenhum custo adicional cadastrado</p>
                    )}
                  </div>

                  <div style={{ background: '#1a1a1a', padding: '20px', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                      <h3>Adiantamentos (R$ {dadosFinanceiros.resumo.total_adiantamentos.toFixed(2)})</h3>
                      <button onClick={() => setModalAdiantamento(true)} className="btn-primary">
                        <Plus size={16} /> Adicionar Adiantamento
                      </button>
                    </div>
                    {dadosFinanceiros.adiantamentos.length > 0 ? (
                      <table style={{ width: '100%', fontSize: '14px' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid #333' }}>
                            <th style={{ textAlign: 'left', padding: '8px' }}>Beneficiário</th>
                            <th style={{ textAlign: 'left', padding: '8px' }}>Motivo</th>
                            <th style={{ textAlign: 'right', padding: '8px' }}>Valor</th>
                            <th style={{ textAlign: 'center', padding: '8px' }}>Data</th>
                            <th style={{ textAlign: 'center', padding: '8px' }}>Ações</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dadosFinanceiros.adiantamentos.map(adiantamento => (
                            <tr key={adiantamento._id} style={{ borderBottom: '1px solid #222' }}>
                              <td style={{ padding: '8px' }}>{adiantamento.beneficiario}</td>
                              <td style={{ padding: '8px' }}>{adiantamento.motivo}</td>
                              <td style={{ padding: '8px', textAlign: 'right' }}>R$ {adiantamento.valor.toFixed(2)}</td>
                              <td style={{ padding: '8px', textAlign: 'center' }}>{adiantamento.data}</td>
                              <td style={{ padding: '8px', textAlign: 'center' }}>
                                <button onClick={() => handleDeleteAdiantamento(adiantamento._id)} style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}>Excluir</button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <p style={{ color: '#666' }}>Nenhum adiantamento cadastrado</p>
                    )}
                  </div>

                  {selectedSite.status === 'Concluído' && dadosFinanceiros.resumo.hunter_pendente > 0 && (
                    <div style={{ background: '#dc2626', padding: '15px', borderRadius: '8px', marginTop: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <AlertCircle size={24} />
                      <div>
                        <strong>Atenção!</strong> Site concluído com pagamento pendente ao hunter: R$ {dadosFinanceiros.resumo.hunter_pendente.toFixed(2)}
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>

      <NovoSiteForm
        isOpen={modalNovoSite}
        onClose={() => setModalNovoSite(false)}
        onSave={handleSaveSite}
      />

      <Modal isOpen={modalHunter} onClose={() => setModalHunter(false)} title="Pagamento Hunter">
        <form onSubmit={handleSaveHunter} className="form">
          <input type="text" placeholder="Nome do Hunter" value={hunterForm.hunter} onChange={(e) => setHunterForm({ ...hunterForm, hunter: e.target.value })} required />
          <input type="number" placeholder="Valor Total" value={hunterForm.valor_total} onChange={(e) => {
            const total = parseFloat(e.target.value);
            setHunterForm({ ...hunterForm, valor_total: total, valor_primeira_etapa: total / 2, valor_segunda_etapa: total / 2 });
          }} required />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ fontSize: '12px', color: '#888' }}>1ª Etapa (50%)</label>
              <input type="number" value={hunterForm.valor_primeira_etapa} readOnly style={{ background: '#0f0f0f' }} />
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
                <input type="checkbox" checked={hunterForm.primeira_etapa_paga} onChange={(e) => setHunterForm({ ...hunterForm, primeira_etapa_paga: e.target.checked })} />
                Pago
              </label>
            </div>
            <div>
              <label style={{ fontSize: '12px', color: '#888' }}>2ª Etapa (50%)</label>
              <input type="number" value={hunterForm.valor_segunda_etapa} readOnly style={{ background: '#0f0f0f' }} />
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
                <input type="checkbox" checked={hunterForm.segunda_etapa_paga} onChange={(e) => setHunterForm({ ...hunterForm, segunda_etapa_paga: e.target.checked })} />
                Pago
              </label>
            </div>
          </div>
          <button type="submit" className="btn-primary">Salvar</button>
        </form>
      </Modal>

      <Modal isOpen={modalCusto} onClose={() => setModalCusto(false)} title="Adicionar Custo">
        <form onSubmit={handleSaveCusto} className="form">
          <input type="text" placeholder="Descrição (ex: Bronca no cartório)" value={custoForm.descricao} onChange={(e) => setCustoForm({ ...custoForm, descricao: e.target.value })} required />
          <input type="text" placeholder="Categoria (opcional)" value={custoForm.categoria} onChange={(e) => setCustoForm({ ...custoForm, categoria: e.target.value })} />
          <input type="number" placeholder="Valor" value={custoForm.valor} onChange={(e) => setCustoForm({ ...custoForm, valor: e.target.value })} required />
          <input type="date" value={custoForm.data} onChange={(e) => setCustoForm({ ...custoForm, data: e.target.value })} required />
          <button type="submit" className="btn-primary">Adicionar</button>
        </form>
      </Modal>

      <Modal isOpen={modalAdiantamento} onClose={() => setModalAdiantamento(false)} title="Registrar Adiantamento">
        <form onSubmit={handleSaveAdiantamento} className="form">
          <input type="text" placeholder="Beneficiário (quem recebeu)" value={adiantamentoForm.beneficiario} onChange={(e) => setAdiantamentoForm({ ...adiantamentoForm, beneficiario: e.target.value })} required />
          <input type="text" placeholder="Motivo" value={adiantamentoForm.motivo} onChange={(e) => setAdiantamentoForm({ ...adiantamentoForm, motivo: e.target.value })} required />
          <input type="number" placeholder="Valor" value={adiantamentoForm.valor} onChange={(e) => setAdiantamentoForm({ ...adiantamentoForm, valor: e.target.value })} required />
          <input type="date" value={adiantamentoForm.data} onChange={(e) => setAdiantamentoForm({ ...adiantamentoForm, data: e.target.value })} required />
          <button type="submit" className="btn-primary">Registrar</button>
        </form>
      </Modal>
    </div>
  );
};

export default FinanceiroSite;
