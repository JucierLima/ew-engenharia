# EW Engenharia - Sistema de Gestão Corporativa

Sistema web completo para gestão de processos de aquisição, licenciamento, taxas e controle financeiro.

## 🚀 Tecnologias

**Backend:**
- FastAPI (Python)
- MongoDB
- Motor (async driver)

**Frontend:**
- React 19
- React Router DOM 7
- Axios
- Lucide React
- Sonner

## 📦 Instalação

### Backend
```bash
cd backend
pip install -r requirements.txt
```

Configure o `.env`:
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=ew_engenharia
```

Execute:
```bash
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### Frontend
```bash
cd frontend
npm install
# ou
yarn install
```

Configure o `.env`:
```
REACT_APP_BACKEND_URL=http://localhost:8001
```

Execute:
```bash
npm start
# ou
yarn start
```

## 📋 Funcionalidades

- ✅ Dashboard com indicadores
- ✅ Gestão de Aquisições
- ✅ Controle de Licenciamentos
- ✅ Registro de Taxas
- ✅ Controle Financeiro
- ✅ **Financeiro por Site (NOVO)**
  - Gestão completa de sites/torres
  - Controle de pagamento de Hunter (50% + 50%)
  - Custos adicionais ilimitados
  - Registro de adiantamentos
  - Cálculo automático de lucro
  - Alertas de pagamentos pendentes
- ✅ CRUD completo em todos módulos

## 🎨 Interface

- Design dark mode profissional
- Sidebar de navegação
- Tabelas responsivas
- Modais para formulários
- Sistema de notificações

## 📄 Licença

Proprietário - EW Engenharia © 2026
