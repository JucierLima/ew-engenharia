import React, { useState } from 'react';
import { FileText, Download, Calculator } from 'lucide-react';
import { toast } from 'sonner';

const OrdemCompra = () => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    // Número e Data
    numeroOC: '',
    dataEmissao: new Date().toISOString().split('T')[0],
    
    // Dados da Empresa (Contratante)
    empresa: {
      razaoSocial: 'EW ENGENHARIA LTDA',
      cnpj: '',
      endereco: '',
      cidade: '',
      estado: '',
      cep: ''
    },
    
    // Dados do Fornecedor
    fornecedor: {
      razaoSocial: '',
      cnpj: '',
      endereco: '',
      cidade: '',
      estado: '',
      telefone: '',
      contato: ''
    },
    
    // Serviço
    servico: {
      descricao: '',
      quantidade: 1,
      valorUnitario: 0,
      valorTotal: 0
    },
    
    // Condições
    condicoesPagamento: ''
  });

  // Atualiza campos simples
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Atualiza campos aninhados
  const handleNestedChange = (parent, field, value) => {
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      }
    }));
  };

  // Calcula valor total automaticamente
  const calcularValorTotal = () => {
    const { quantidade, valorUnitario } = formData.servico;
    const total = (parseFloat(quantidade) || 0) * (parseFloat(valorUnitario) || 0);
    setFormData(prev => ({
      ...prev,
      servico: {
        ...prev.servico,
        valorTotal: total
      }
    }));
  };

  // Gera o PDF
  const gerarPDF = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validações
      if (!formData.numeroOC) {
        toast.error('Informe o número da OC');
        setLoading(false);
        return;
      }
      if (!formData.fornecedor.razaoSocial) {
        toast.error('Informe a razão social do fornecedor');
        setLoading(false);
        return;
      }
      if (!formData.servico.descricao) {
        toast.error('Informe a descrição do serviço');
        setLoading(false);
        return;
      }
      if (formData.servico.valorTotal <= 0) {
        toast.error('Informe o valor do serviço');
        setLoading(false);
        return;
      }

      // Calcular valor total
      calcularValorTotal();

      const response = await fetch('http://localhost:3001/api/gerar-oc', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error('Erro ao gerar PDF');
      }

      // Converter resposta para blob
      const blob = await response.blob();
      
      // Criar URL para download
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `OC-${formData.numeroOC}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success('Ordem de Compra gerada com sucesso!');
    } catch (error) {
      console.error('Erro:', error);
      toast.error('Erro ao gerar PDF. Verifique se o servidor está rodando.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '10px',
    border: '1px solid #e2e8f0',
    borderRadius: '6px',
    fontSize: '14px',
    backgroundColor: '#fff'
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '5px',
    fontSize: '13px',
    fontWeight: '600',
    color: '#2d3748'
  };

  const sectionStyle = {
    backgroundColor: '#fff',
    borderRadius: '8px',
    padding: '20px',
    marginBottom: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
  };

  const sectionTitleStyle = {
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#1a365d',
    marginBottom: '15px',
    paddingBottom: '10px',
    borderBottom: '2px solid #1a365d'
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1><FileText size={28} /> Ordem de Compra</h1>
      </div>

      <form onSubmit={gerarPDF}>
        {/* Número e Data */}
        <div style={sectionStyle}>
          <h2 style={sectionTitleStyle}>Identificação</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div>
              <label style={labelStyle}>Número da OC *</label>
              <input
                type="text"
                name="numeroOC"
                value={formData.numeroOC}
                onChange={handleChange}
                placeholder="001/2024"
                style={inputStyle}
                required
              />
            </div>
            <div>
              <label style={labelStyle}>Data de Emissão *</label>
              <input
                type="date"
                name="dataEmissao"
                value={formData.dataEmissao}
                onChange={handleChange}
                style={inputStyle}
                required
              />
            </div>
          </div>
        </div>

        {/* Dados da Empresa */}
        <div style={sectionStyle}>
          <h2 style={sectionTitleStyle}>Dados para Faturamento (Contratante)</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div>
              <label style={labelStyle}>Razão Social</label>
              <input
                type="text"
                value={formData.empresa.razaoSocial}
                onChange={(e) => handleNestedChange('empresa', 'razaoSocial', e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>CNPJ</label>
              <input
                type="text"
                value={formData.empresa.cnpj}
                onChange={(e) => handleNestedChange('empresa', 'cnpj', e.target.value)}
                placeholder="12.345.678/0001-90"
                style={inputStyle}
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Endereço</label>
              <input
                type="text"
                value={formData.empresa.endereco}
                onChange={(e) => handleNestedChange('empresa', 'endereco', e.target.value)}
                placeholder="Rua, número, complemento"
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Cidade</label>
              <input
                type="text"
                value={formData.empresa.cidade}
                onChange={(e) => handleNestedChange('empresa', 'cidade', e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Estado</label>
              <input
                type="text"
                value={formData.empresa.estado}
                onChange={(e) => handleNestedChange('empresa', 'estado', e.target.value)}
                placeholder="SP"
                maxLength={2}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>CEP</label>
              <input
                type="text"
                value={formData.empresa.cep}
                onChange={(e) => handleNestedChange('empresa', 'cep', e.target.value)}
                placeholder="01234-567"
                style={inputStyle}
              />
            </div>
          </div>
        </div>

        {/* Dados do Fornecedor */}
        <div style={sectionStyle}>
          <h2 style={sectionTitleStyle}>Dados do Fornecedor</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div>
              <label style={labelStyle}>Razão Social *</label>
              <input
                type="text"
                value={formData.fornecedor.razaoSocial}
                onChange={(e) => handleNestedChange('fornecedor', 'razaoSocial', e.target.value)}
                placeholder="Nome da empresa fornecedora"
                style={inputStyle}
                required
              />
            </div>
            <div>
              <label style={labelStyle}>CNPJ</label>
              <input
                type="text"
                value={formData.fornecedor.cnpj}
                onChange={(e) => handleNestedChange('fornecedor', 'cnpj', e.target.value)}
                placeholder="12.345.678/0001-90"
                style={inputStyle}
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Endereço</label>
              <input
                type="text"
                value={formData.fornecedor.endereco}
                onChange={(e) => handleNestedChange('fornecedor', 'endereco', e.target.value)}
                placeholder="Rua, número, complemento"
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Cidade</label>
              <input
                type="text"
                value={formData.fornecedor.cidade}
                onChange={(e) => handleNestedChange('fornecedor', 'cidade', e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Estado</label>
              <input
                type="text"
                value={formData.fornecedor.estado}
                onChange={(e) => handleNestedChange('fornecedor', 'estado', e.target.value)}
                placeholder="SP"
                maxLength={2}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Telefone</label>
              <input
                type="text"
                value={formData.fornecedor.telefone}
                onChange={(e) => handleNestedChange('fornecedor', 'telefone', e.target.value)}
                placeholder="(11) 99999-9999"
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Contato</label>
              <input
                type="text"
                value={formData.fornecedor.contato}
                onChange={(e) => handleNestedChange('fornecedor', 'contato', e.target.value)}
                placeholder="Nome do contato"
                style={inputStyle}
              />
            </div>
          </div>
        </div>

        {/* Descrição do Serviço */}
        <div style={sectionStyle}>
          <h2 style={sectionTitleStyle}>Descrição dos Serviços</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Descrição do Serviço *</label>
              <textarea
                value={formData.servico.descricao}
                onChange={(e) => handleNestedChange('servico', 'descricao', e.target.value)}
                placeholder="Descreva os serviços a serem prestados"
                style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }}
                required
              />
            </div>
            <div>
              <label style={labelStyle}>Quantidade</label>
              <input
                type="number"
                value={formData.servico.quantidade}
                onChange={(e) => handleNestedChange('servico', 'quantidade', e.target.value)}
                onBlur={calcularValorTotal}
                min="1"
                step="1"
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Valor Unitário (R$)</label>
              <input
                type="number"
                value={formData.servico.valorUnitario}
                onChange={(e) => handleNestedChange('servico', 'valorUnitario', e.target.value)}
                onBlur={calcularValorTotal}
                min="0"
                step="0.01"
                placeholder="0,00"
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Valor Total (R$)</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  type="number"
                  value={formData.servico.valorTotal}
                  onChange={(e) => handleNestedChange('servico', 'valorTotal', e.target.value)}
                  min="0"
                  step="0.01"
                  style={{ ...inputStyle, fontWeight: 'bold', fontSize: '16px' }}
                  readOnly
                />
                <button
                  type="button"
                  onClick={calcularValorTotal}
                  style={{
                    padding: '10px',
                    backgroundColor: '#4a5568',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}
                  title="Calcular Total"
                >
                  <Calculator size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Condições de Pagamento */}
        <div style={sectionStyle}>
          <h2 style={sectionTitleStyle}>Condições de Pagamento</h2>
          <div>
            <label style={labelStyle}>Condições de Pagamento</label>
            <input
              type="text"
              value={formData.condicoesPagamento}
              onChange={handleChange}
              placeholder="Ex: 30 dias após entrega, 50% antecipado, 50% após conclusão"
              style={inputStyle}
            />
          </div>
        </div>

        {/* Botão de Envio */}
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '15px 40px',
              fontSize: '16px',
              fontWeight: 'bold',
              backgroundColor: loading ? '#a0aec0' : '#1a365d',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
            }}
          >
            {loading ? (
              'Gerando...'
            ) : (
              <>
                <Download size={20} />
                Gerar Ordem de Compra (PDF)
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default OrdemCompra;
