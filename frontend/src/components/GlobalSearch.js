import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { sitesAPI, aquisicoesAPI, licenciamentosAPI, taxasAPI } from '../services/api';
import './GlobalSearch.css';

const GlobalSearch = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async (searchQuery) => {
    if (!searchQuery || searchQuery.length < 2) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const [sites, aquisicoes, licenciamentos, taxas] = await Promise.all([
        sitesAPI.getAll(searchQuery).catch(() => ({ data: [] })),
        aquisicoesAPI.getAll().catch(() => ({ data: [] })),
        licenciamentosAPI.getAll().catch(() => ({ data: [] })),
        taxasAPI.getAll().catch(() => ({ data: [] }))
      ]);

      const allResults = [
        ...sites.data.map(s => ({ ...s, type: 'site', label: `Site: ${s.nome}` })),
        ...aquisicoes.data.filter(a => 
          a.candidato?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          a.hunter?.toLowerCase().includes(searchQuery.toLowerCase())
        ).map(a => ({ ...a, type: 'aquisicao', label: `Aquisição: ${a.candidato || a.hunter}` })),
        ...licenciamentos.data.filter(l => 
          l.orgao?.toLowerCase().includes(searchQuery.toLowerCase())
        ).map(l => ({ ...l, type: 'licenciamento', label: `Licenciamento: ${l.orgao}` })),
        ...taxas.data.filter(t => 
          t.descricao?.toLowerCase().includes(searchQuery.toLowerCase())
        ).map(t => ({ ...t, type: 'taxa', label: `Taxa: ${t.descricao}` }))
      ];

      setResults(allResults.slice(0, 10));
    } catch (error) {
      console.error('Erro na busca:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResultClick = (result) => {
    if (result.type === 'site') {
      navigate(`/financeiro?search=${result.nome}`);
    } else if (result.type === 'aquisicao') {
      navigate('/aquisicao');
    } else if (result.type === 'licenciamento') {
      navigate('/licenciamento');
    } else if (result.type === 'taxa') {
      navigate('/taxas');
    }
    setIsOpen(false);
    setQuery('');
    setResults([]);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      setQuery('');
      setResults([]);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)} 
        className="search-trigger"
        title="Buscar (Ctrl+K)"
      >
        <Search size={20} />
        <span>Buscar...</span>
        <kbd>Ctrl+K</kbd>
      </button>

      {isOpen && (
        <div className="search-overlay" onClick={() => setIsOpen(false)}>
          <div className="search-modal" onClick={(e) => e.stopPropagation()}>
            <div className="search-header">
              <Search size={20} />
              <input
                type="text"
                placeholder="Buscar sites, aquisições, licenciamentos..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  handleSearch(e.target.value);
                }}
                onKeyDown={handleKeyDown}
                autoFocus
              />
              <button onClick={() => setIsOpen(false)} className="close-btn">
                <X size={20} />
              </button>
            </div>

            <div className="search-results">
              {loading && (
                <div className="search-loading">
                  <div className="spinner"></div>
                  <span>Buscando...</span>
                </div>
              )}

              {!loading && query && results.length === 0 && (
                <div className="no-results">
                  Nenhum resultado encontrado para "{query}"
                </div>
              )}

              {!loading && results.length > 0 && (
                <div className="results-list">
                  {results.map((result, index) => (
                    <div
                      key={`${result.type}-${result._id}-${index}`}
                      className="result-item"
                      onClick={() => handleResultClick(result)}
                    >
                      <div className="result-label">{result.label}</div>
                      <div className="result-type">{result.type}</div>
                    </div>
                  ))}
                </div>
              )}

              {!query && (
                <div className="search-tips">
                  <p>💡 Dicas de busca:</p>
                  <ul>
                    <li>Digite o nome do site, operadora ou cidade</li>
                    <li>Busque por hunter ou candidato</li>
                    <li>Procure por órgão de licenciamento</li>
                    <li>Encontre taxas por descrição</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default GlobalSearch;
