import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ThemeProvider } from './contexts/ThemeContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Aquisicao from './pages/Aquisicao';
import Licenciamento from './pages/Licenciamento';
import Taxas from './pages/Taxas';
import FinanceiroSite from './pages/FinanceiroSite';
import OrdemCompra from './pages/OrdemCompra';
import './App.css';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <div className="app">
          <Sidebar />
          <div className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/aquisicao" element={<Aquisicao />} />
              <Route path="/licenciamento" element={<Licenciamento />} />
              <Route path="/taxas" element={<Taxas />} />
              <Route path="/financeiro" element={<FinanceiroSite />} />
              <Route path="/ordem-compra" element={<OrdemCompra />} />
            </Routes>
          </div>
          <Toaster position="top-right" richColors />
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;
