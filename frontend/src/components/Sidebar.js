import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, FileText, Receipt, DollarSign, FileSignature, Settings } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import GlobalSearch from './GlobalSearch';
import './Sidebar.css';

const Sidebar = () => {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Painel e relatório' },
    { path: '/aquisicao', icon: ShoppingCart, label: 'Aquisição' },
    { path: '/licenciamento', icon: FileText, label: 'Licenciamento' },
    { path: '/taxas', icon: Receipt, label: 'Taxas' },
    { path: '/financeiro', icon: DollarSign, label: 'Financeiro' },
    { path: '/ordem-compra', icon: FileSignature, label: 'Ordem de Compra' }
  ];

  return (
    <div className="sidebar">
      <div>
        <div className="sidebar-logo">EW</div>
        <div style={{ padding: '0 15px', marginBottom: '20px' }}>
          <GlobalSearch />
        </div>
        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`sidebar-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <button onClick={toggleTheme} className="theme-toggle">
          <Settings size={18} />
          <span>{theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}</span>
        </button>
      </div>
      <div className="sidebar-footer">EW ENGENHARIA © 2026</div>
    </div>
  );
};

export default Sidebar;
