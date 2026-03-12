# 🚀 EW Engenharia Financeiro - Sistema de Gestão Corporativa

[![Docker](https://img.shields.io/badge/Docker-Production%20Ready-blue?logo=docker)](https://hub.docker.com/)
[![Python](https://img.shields.io/badge/Python-FastAPI%203.109-green?logo=python)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19%2B-blue?logo=react)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-brightgreen?logo=mongodb)](https://mongodb.com/)

**Sistema web completo para gestão financeira corporativa: Aquisições, Licenciamentos, Taxas, Dashboard e Controle por Site.**

Acesse a demo em: http://localhost (após setup)

## 📋 Funcionalidades Principais

| Módulo | Descrição |
|--------|-----------|
| **Dashboard** | Indicadores em tempo real |
| **Aquisições** | CRUD completo de pedidos |
| **Licenciamentos** | Controle de licenças |
| **Taxas** | Registro e acompanhamento |
| **Financeiro** | Controle geral |
| **Financeiro por Site** | Gestão por torre/site com Hunter (50%+50%), custos extras, adiantamentos, lucro automático, alertas pendentes |

✅ **CRUD completo** | Dark mode | Tabelas responsivas | Notificações | PDF Orders

## 🚀 Início Rápido - Docker (Recomendado para Linux)

**Pré-requisitos**: Docker + Docker Compose instalados.

```bash
# 1. Clone o repo
git clone <repo-url>
cd EW_Engenharia_Financeiro_Completo

# 2. Configure .env (copie e edite)
cp .env.example .env  # Crie se não existir
# Exemplo:
# MONGO_URL=mongodb://root:example@localhost:27017/ew_engenharia?authSource=admin
# DB_NAME=ew_engenharia

# 3. Build e rode (automático: Mongo + Python API + Nginx + Frontend)
docker compose up --build -d

# 4. Logs
docker compose logs -f

# 5. Acesse
# http://localhost (Nginx) | API: http://localhost:8001 | Mongo: localhost:27017
```

**Produção**: Rode `deploy-docker.sh` para build frontend + docker compose up -d.

## 🛠️ Instalação Manual no Linux (Ubuntu/Debian)

**Use o script automatizado**:

```bash
chmod +x deploy.sh
sudo ./deploy.sh
```

**Ou passo a passo**:

### 1. Pré-requisitos
```bash
sudo apt update
sudo apt install -y nginx mongodb nodejs npm python3-pip python3-venv supervisor pm2
sudo systemctl start mongodb && sudo systemctl enable mongodb
```

### 2. Backend Python (Supervisor)
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
# Configure supervisor.conf com paths corretos
sudo supervisorctl reread && sudo supervisorctl update && sudo supervisorctl start ew-python
```

### 3. Backend Node (PM2 - PDF Service)
```bash
cd backend-node
npm install
npm install -g pm2
pm2 start ecosystem.config.js --env production
pm2 save && pm2 startup
```

### 4. Frontend (Nginx)
```bash
cd frontend
npm install && npm run build
sudo mkdir -p /var/www/html
sudo cp -r build/* /var/www/html/
```

### 5. Nginx
```bash
sudo cp nginx.conf /etc/nginx/sites-available/ew-engenharia
sudo ln -s /etc/nginx/sites-available/ew-engenharia /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl restart nginx
```

**Acesse**: http://localhost | Configure SSL com certbot.

## 🔧 Desenvolvimento Local (Sem Docker)

### Backend Python
```bash
cd backend
pip install -r requirements.txt
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### Frontend
```bash
cd frontend
npm install
REACT_APP_BACKEND_URL=http://localhost:8001 npm start  # Porta 3000
```

### MongoDB
```bash
sudo systemctl start mongod
# Ou Docker: docker run -d -p 27017:27017 -e MONGO_INITDB_ROOT_USERNAME=root -e MONGO_INITDB_ROOT_PASSWORD=example mongo:7
```

## ⚙️ Variáveis de Ambiente (.env)

```
# Backend Python
MONGO_URL=mongodb://root:example@localhost:27017/ew_engenharia?authSource=admin
DB_NAME=ew_engenharia

# Frontend
REACT_APP_BACKEND_URL=http://localhost:8001
```

Copie `.env.example` e ajuste.

## 🔍 Troubleshooting

| Problema | Solução |
|----------|---------|
| Mongo não conecta | Verifique `sudo systemctl status mongodb` ou logs Docker |
| CORS errors | Configure proxy no package.json ou headers no Nginx |
| Frontend não carrega | `npm run build` + verifique /var/www/html/ ou Docker volume |
| API 500 | Logs: `docker compose logs python-api` ou supervisorctl tail |
| Portas em uso | Mude ports no docker-compose.yml/nginx.conf |

**Logs Docker**: `docker compose logs -f nginx python-api mongodb`

## 🤝 Contribuição

1. Fork o projeto
2. Crie branch `feat/nova-funcionalidade`
3. Commit com mensagens claras
4. Push e abra PR

## 📄 Licença

Proprietário © 2024 EW Engenharia. Uso interno/corporativo.

---

**Desenvolvido com ❤️ para gestão financeira eficiente!**

