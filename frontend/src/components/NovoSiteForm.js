import React, { useState } from 'react';
import { X } from 'lucide-react';
import './NovoSiteForm.css';

const NovoSiteForm = ({ isOpen, onClose, onSave, clientes }) => {
  const [formData, setFormData] = useState({
    operadora: '',
    empresa_solicitante: '',
    codigo_empresa: '',
    nome: '',
    sharking: '',
    id_operadora: '',
    cidade: '',
    estado: '',
    pader: ''
  });

  const operadorasPredefinidas = [
    'Vivo',
    'TIM',
    'Oi',
    'Claro',
    'IHS',
    'American Tower',
    'SBA',
    'Outro cliente'
  ];

  const estadosBrasil = [
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
    'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
    'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    handleReset();
  };

  const handleReset = () => {
    setFormData({
      operadora: '',
      empresa_solicitante: '',
      codigo_empresa: '',
      nome: '',
      sharking: '',
      id_operadora: '',
      cidade: '',
      estado: '',
      pader: ''
    });
  };

  if (!isOpen) return null;

  return (
    <div className="novo-site-overlay">
      <div className="novo-site-container">
        <div className="novo-site-header">
          <h2>Novo Site / Novo Projeto de Antena</h2>
          <button onClick={onClose} className="close-btn">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="novo-site-form">
          <div className="form-grid">
            <div className="form-group">
              <label>Operadora (Cliente) *</label>
              <input
                list="operadoras"
                value={formData.operadora}
                onChange={(e) => setFormData({ ...formData, operadora: e.target.value })}
                placeholder="Selecione ou digite uma operadora"
                required
              />
              <datalist id="operadoras">
                {operadorasPredefinidas.map(op => (
                  <option key={op} value={op} />
                ))}
              </datalist>
            </div>

            <div className="form-group">
              <label>Empresa Solicitante</label>
              <input
                type="text"
                value={formData.empresa_solicitante}
                onChange={(e) => setFormData({ ...formData, empresa_solicitante: e.target.value })}
                placeholder="Ex: EW Engenharia"
              />
            </div>

            <div className="form-group">
              <label>Código da Empresa</label>
              <input
                type="text"
                value={formData.codigo_empresa}
                onChange={(e) => setFormData({ ...formData, codigo_empresa: e.target.value })}
                placeholder="Ex: EW01, ENG2024"
              />
            </div>

            <div className="form-group">
              <label>Nome do SITE *</label>
              <input
                type="text"
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                placeholder="Ex: AC20, REC45"
                required
              />
            </div>

            <div className="form-group">
              <label>Sharking</label>
              <input
                type="text"
                value={formData.sharking}
                onChange={(e) => setFormData({ ...formData, sharking: e.target.value })}
                placeholder="Nome técnico do projeto"
              />
            </div>

            <div className="form-group">
              <label>ID da Operadora</label>
              <input
                type="text"
                value={formData.id_operadora}
                onChange={(e) => setFormData({ ...formData, id_operadora: e.target.value })}
                placeholder="Ex: VIVO-PE-203, TIM-REC-998"
              />
            </div>

            <div className="form-group">
              <label>Cidade</label>
              <input
                type="text"
                value={formData.cidade}
                onChange={(e) => setFormData({ ...formData, cidade: e.target.value })}
                placeholder="Ex: Recife, Paulista"
              />
            </div>

            <div className="form-group">
              <label>Estado</label>
              <select
                value={formData.estado}
                onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
              >
                <option value="">Selecione o estado</option>
                {estadosBrasil.map(estado => (
                  <option key={estado} value={estado}>{estado}</option>
                ))}
              </select>
            </div>

            <div className="form-group full-width">
              <label>Pader / PAD (se houver)</label>
              <input
                type="text"
                value={formData.pader}
                onChange={(e) => setFormData({ ...formData, pader: e.target.value })}
                placeholder="Opcional"
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              💾 Salvar Site
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NovoSiteForm;
