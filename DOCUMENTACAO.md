# 📘 Documentação Completa - EW Engenharia

## 📋 Índice
1. [Visão Geral](#visão-geral)
2. [Arquitetura](#arquitetura)
3. [Instalação](#instalação)
4. [Estrutura do Projeto](#estrutura-do-projeto)
5. [Backend - API](#backend---api)
6. [Frontend - React](#frontend---react)
7. [Banco de Dados](#banco-de-dados)
8. [Guia de Uso](#guia-de-uso)
9. [Manutenção](#manutenção)

---

## 🎯 Visão Geral

Sistema web corporativo para gestão de processos de aquisição, licenciamento, taxas e controle financeiro da EW Engenharia.

### Tecnologias
- **Backend:** FastAPI (Python 3.11+)
- **Frontend:** React 19
- **Banco:** MongoDB
- **Estilo:** CSS Modular

### Funcionalidades
- Dashboard com indicadores em tempo real
- CRUD completo de Aquisições, Licenciamentos, Taxas e Financeiro
- Interface dark mode profissional
- Sistema de notificações

---

## 🏗️ Arquitetura

```
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│   React     │─────▶│   FastAPI   │─────▶│   MongoDB   │
│  Frontend   │◀─────│   Backend   │◀─────│   Database  │
└─────────────┘      └─────────────┘      └─────────────┘
   Port 3000            Port 8001           Port 27017
```

### Fluxo de Dados
1. Usuário interage com React
2. React faz requisição HTTP via Axios
3. FastAPI processa e valida com Pydantic
4. Motor (async) comunica com MongoDB
5. Resposta retorna ao frontend

---

## 🚀 Instalação

### Pré-requisitos
```bash
Node.js 18+
Python 3.11+
MongoDB 6.0+
```

### Backend
```bash
cd backend
pip install -r requirements.txt
```

**Arquivo `.env`:**
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=ew_engenharia
CORS_ORIGINS=*
```

**Executar:**
```bash
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### Frontend
```bash
cd frontend
npm install
```

**Arquivo `.env`:**
```env
REACT_APP_BACKEND_URL=http://localhost:8001
```

**Executar:**
```bash
npm start
```

### MongoDB
```bash
# Iniciar MongoDB
mongod --dbpath /data/db

# Ou via Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

---

## 📁 Estrutura do Projeto

```
EW_Engenharia_Financeiro_Completo/
│
├── backend/
│   ├── server.py              # API FastAPI completa
│   ├── requirements.txt       # Dependências Python
│   └── .env                   # Variáveis de ambiente
│
├── frontend/
│   ├── public/
│   │   └── index.html         # HTML base
│   │
│   ├── src/
│   │   ├── components/        # Componentes reutilizáveis
│   │   │   ├── Sidebar.js     # Menu lateral
│   │   │   ├── StatsCard.js   # Card de estatística
│   │   │   ├── DataTable.js   # Tabela de dados
│   │   │   ├── Modal.js       # Modal de formulário
│   │   │   └── *.css          # Estilos dos componentes
│   │   │
│   │   ├── pages/             # Páginas do sistema
│   │   │   ├── Dashboard.js   # Painel principal
│   │   │   ├── Aquisicao.js   # Gestão de aquisições
│   │   │   ├── Licenciamento.js
│   │   │   ├── Taxas.js
│   │   │   └── Financeiro.js
│   │   │
│   │   ├── services/
│   │   │   └── api.js         # Cliente HTTP Axios
│   │   │
│   │   ├── App.js             # Componente raiz
│   │   ├── App.css            # Estilos globais
│   │   └── index.js           # Entry point
│   │
│   ├── package.json           # Dependências Node
│   └── .env                   # Variáveis de ambiente
│
└── README.md                  # Documentação resumida
```

---

## 🔧 Backend - API

### Tecnologias
- **FastAPI:** Framework assíncrono
- **Motor:** Driver MongoDB async
- **Pydantic:** Validação de dados
- **python-dotenv:** Variáveis de ambiente

### Endpoints

#### Clientes
```http
GET    /api/clientes          # Listar todos
POST   /api/clientes          # Criar novo
PUT    /api/clientes/{id}     # Atualizar
DELETE /api/clientes/{id}     # Excluir
```

#### Sites
```http
GET    /api/sites
POST   /api/sites
PUT    /api/sites/{id}
DELETE /api/sites/{id}
```

#### Aquisições
```http
GET    /api/aquisicoes
POST   /api/aquisicoes
PUT    /api/aquisicoes/{id}
DELETE /api/aquisicoes/{id}
```

#### Licenciamentos
```http
GET    /api/licenciamentos
POST   /api/licenciamentos
PUT    /api/licenciamentos/{id}
DELETE /api/licenciamentos/{id}
```

#### Taxas
```http
GET    /api/taxas
POST   /api/taxas
PUT    /api/taxas/{id}
DELETE /api/taxas/{id}
```

#### Financeiro
```http
GET    /api/financeiro
POST   /api/financeiro
PUT    /api/financeiro/{id}
DELETE /api/financeiro/{id}
```

#### Dashboard
```http
GET    /api/dashboard/stats   # Estatísticas gerais
```

### Modelos de Dados (Pydantic)

**Cliente:**
```python
{
  "nome": str,
  "cnpj": str (opcional),
  "contato": str (opcional),
  "email": str (opcional),
  "telefone": str (opcional)
}
```

**Site:**
```python
{
  "nome": str,
  "cliente_id": str,
  "endereco": str (opcional),
  "cidade": str (opcional),
  "estado": str (opcional)
}
```

**Aquisição:**
```python
{
  "site_id": str,
  "candidato": str,
  "hunter": str (opcional),
  "status": str,
  "data_acionamento": str (opcional),
  "data_inicio": str (opcional),
  "valor": float (opcional)
}
```

**Licenciamento:**
```python
{
  "site_id": str,
  "orgao": str,
  "operadora": str (opcional),
  "status": str,
  "data_protocolo": str (opcional),
  "prazo": str (opcional),
  "viabilidade": str (opcional)
}
```

**Taxa:**
```python
{
  "descricao": str,
  "valor": float,
  "data_vencimento": str,
  "status": str,
  "processo_id": str (opcional),
  "tipo_processo": str (opcional)
}
```

**Financeiro:**
```python
{
  "tipo": str,
  "categoria": str,
  "descricao": str,
  "valor": float,
  "data": str,
  "cliente_id": str (opcional),
  "site_id": str (opcional)
}
```

### Exemplo de Requisição

**Criar Aquisição:**
```bash
curl -X POST http://localhost:8001/api/aquisicoes \
  -H "Content-Type: application/json" \
  -d '{
    "site_id": "507f1f77bcf86cd799439011",
    "candidato": "João Silva",
    "hunter": "Maria Santos",
    "status": "Em Andamento",
    "valor": 50000
  }'
```

**Resposta:**
```json
{
  "_id": "507f1f77bcf86cd799439012"
}
```

---

## ⚛️ Frontend - React

### Tecnologias
- **React 19:** Framework UI
- **React Router DOM 7:** Roteamento
- **Axios:** Cliente HTTP
- **Lucide React:** Ícones
- **Sonner:** Notificações toast

### Componentes

#### Sidebar
Menu lateral fixo com navegação entre páginas.

**Props:** Nenhuma

**Uso:**
```jsx
<Sidebar />
```

#### StatsCard
Card de estatística para dashboard.

**Props:**
- `title` (string): Título do card
- `value` (string|number): Valor a exibir

**Uso:**
```jsx
<StatsCard title="Total de Clientes" value={10} />
```

#### DataTable
Tabela de dados com ações de editar/excluir.

**Props:**
- `columns` (array): Definição das colunas
- `data` (array): Dados a exibir
- `onEdit` (function): Callback ao editar
- `onDelete` (function): Callback ao excluir

**Uso:**
```jsx
<DataTable 
  columns={[
    { header: 'Nome', field: 'nome' },
    { header: 'Email', field: 'email' }
  ]}
  data={clientes}
  onEdit={handleEdit}
  onDelete={handleDelete}
/>
```

#### Modal
Modal para formulários.

**Props:**
- `isOpen` (boolean): Controla visibilidade
- `onClose` (function): Callback ao fechar
- `title` (string): Título do modal
- `children` (ReactNode): Conteúdo

**Uso:**
```jsx
<Modal isOpen={isOpen} onClose={handleClose} title="Novo Cliente">
  <form>...</form>
</Modal>
```

### Serviços (API)

**Arquivo:** `src/services/api.js`

Todas as chamadas HTTP centralizadas:

```javascript
import { clientesAPI } from './services/api';

// Listar
const response = await clientesAPI.getAll();

// Criar
await clientesAPI.create({ nome: 'Cliente X' });

// Atualizar
await clientesAPI.update(id, { nome: 'Cliente Y' });

// Excluir
await clientesAPI.delete(id);
```

### Rotas

```javascript
/                    → Dashboard
/aquisicao          → Aquisição
/licenciamento      → Licenciamento
/taxas              → Taxas
/financeiro         → Financeiro
```

---

## 🗄️ Banco de Dados

### MongoDB - Coleções

**Banco:** `ew_engenharia`

**Coleções:**
- `clientes`
- `sites`
- `aquisicoes`
- `licenciamentos`
- `taxas`
- `financeiro`

### Estrutura de Documentos

**clientes:**
```json
{
  "_id": ObjectId,
  "nome": "Cliente ABC",
  "cnpj": "12.345.678/0001-90",
  "contato": "João Silva",
  "email": "contato@cliente.com",
  "telefone": "(11) 98765-4321"
}
```

**sites:**
```json
{
  "_id": ObjectId,
  "nome": "Site Torre A",
  "cliente_id": "507f1f77bcf86cd799439011",
  "endereco": "Rua X, 123",
  "cidade": "São Paulo",
  "estado": "SP"
}
```

**aquisicoes:**
```json
{
  "_id": ObjectId,
  "site_id": "507f1f77bcf86cd799439011",
  "candidato": "João Silva",
  "hunter": "Maria Santos",
  "status": "Em Andamento",
  "data_acionamento": "2026-01-15",
  "data_inicio": "2026-02-01",
  "valor": 50000.00
}
```

**licenciamentos:**
```json
{
  "_id": ObjectId,
  "site_id": "507f1f77bcf86cd799439011",
  "orgao": "ANATEL",
  "operadora": "Vivo",
  "status": "Em Análise",
  "data_protocolo": "2026-01-10",
  "prazo": "90 dias",
  "viabilidade": "Aprovado"
}
```

**taxas:**
```json
{
  "_id": ObjectId,
  "descricao": "Taxa de Licenciamento",
  "valor": 1500.00,
  "data_vencimento": "2026-03-15",
  "status": "Pendente",
  "processo_id": "507f1f77bcf86cd799439011",
  "tipo_processo": "Licenciamento"
}
```

**financeiro:**
```json
{
  "_id": ObjectId,
  "tipo": "Entrada",
  "categoria": "Serviços",
  "descricao": "Pagamento Cliente X",
  "valor": 10000.00,
  "data": "2026-01-20",
  "cliente_id": "507f1f77bcf86cd799439011",
  "site_id": "507f1f77bcf86cd799439012"
}
```

### Comandos MongoDB

**Conectar:**
```bash
mongosh
use ew_engenharia
```

**Listar documentos:**
```javascript
db.clientes.find()
db.aquisicoes.find()
```

**Inserir documento:**
```javascript
db.clientes.insertOne({
  nome: "Cliente Teste",
  cnpj: "12.345.678/0001-90"
})
```

**Atualizar:**
```javascript
db.clientes.updateOne(
  { _id: ObjectId("...") },
  { $set: { nome: "Novo Nome" } }
)
```

**Excluir:**
```javascript
db.clientes.deleteOne({ _id: ObjectId("...") })
```

---

## 📖 Guia de Uso

### 1. Dashboard
- Acesse `/` para ver indicadores gerais
- Cards mostram totais de clientes, sites, aquisições e licenciamentos
- Resumo financeiro com entradas, saídas e saldo
- Taxas pendentes em destaque

### 2. Aquisição
- Clique em "Nova Aquisição"
- Preencha: Site, Candidato, Hunter, Status
- Adicione datas e valor (opcional)
- Edite ou exclua registros na tabela

### 3. Licenciamento
- Clique em "Novo Licenciamento"
- Preencha: Site, Órgão, Operadora, Status
- Adicione protocolo, prazo e viabilidade
- Acompanhe status na tabela

### 4. Taxas
- Clique em "Nova Taxa"
- Preencha: Descrição, Valor, Vencimento
- Defina status: Pendente, Pago ou Atrasado
- Vincule a processos (opcional)

### 5. Financeiro
- Clique em "Nova Transação"
- Escolha tipo: Entrada ou Saída
- Preencha categoria, descrição e valor
- Vincule a cliente/site (opcional)
- Visualize saldo em tempo real no Dashboard

---

## 🔧 Manutenção

### Logs
**Backend:**
```bash
# Logs aparecem no terminal onde rodou uvicorn
uvicorn server:app --reload --log-level debug
```

**Frontend:**
```bash
# Logs no console do navegador (F12)
```

### Backup MongoDB
```bash
# Exportar
mongodump --db ew_engenharia --out /backup/

# Importar
mongorestore --db ew_engenharia /backup/ew_engenharia/
```

### Atualizar Dependências

**Backend:**
```bash
pip list --outdated
pip install --upgrade fastapi uvicorn motor
```

**Frontend:**
```bash
npm outdated
npm update
```

### Troubleshooting

**Erro: MongoDB não conecta**
```bash
# Verificar se MongoDB está rodando
sudo systemctl status mongod

# Iniciar MongoDB
sudo systemctl start mongod
```

**Erro: CORS no frontend**
- Verificar `CORS_ORIGINS` no `.env` do backend
- Verificar `REACT_APP_BACKEND_URL` no `.env` do frontend

**Erro: Porta em uso**
```bash
# Backend (8001)
lsof -ti:8001 | xargs kill -9

# Frontend (3000)
lsof -ti:3000 | xargs kill -9
```

### Deploy

**Backend (Produção):**
```bash
pip install gunicorn
gunicorn server:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8001
```

**Frontend (Build):**
```bash
npm run build
# Servir pasta build/ com nginx ou similar
```

---

## 📞 Suporte

Para dúvidas ou problemas:
1. Verifique esta documentação
2. Consulte logs de erro
3. Entre em contato com a equipe de desenvolvimento

---

## 📄 Licença

Proprietário - EW Engenharia © 2026

---

**Última atualização:** Janeiro 2026
**Versão:** 1.0.0
