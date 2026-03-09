# SOLUÇÃO DO ERRO CORS

## Problema
```
Access to XMLHttpRequest at 'http://localhost:8001/api/sites/...' from origin 'http://localhost:3000' 
has been blocked by CORS policy
```

## Causa
O backend não está rodando ou está em uma porta diferente.

## Solução

### 1. Verificar se o MongoDB está rodando
```bash
# Windows
tasklist | findstr mongod

# Se não estiver rodando, inicie:
net start MongoDB
```

### 2. Iniciar o Backend
```bash
# Opção 1: Usar o script
start-backend.bat

# Opção 2: Manual
cd backend
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### 3. Iniciar o Frontend
```bash
# Opção 1: Usar o script
start-frontend.bat

# Opção 2: Manual
cd frontend
npm start
```

### 4. Verificar as portas
- **Backend:** http://localhost:8001
- **Frontend:** http://localhost:3000

### 5. Testar a API
Abra no navegador: http://localhost:8001/docs
Você deve ver a documentação automática do FastAPI.

## Configurações

### Backend (.env)
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=ew_engenharia
```

### Frontend (.env)
```
REACT_APP_BACKEND_URL=http://localhost:8001
```

## Checklist de Verificação

- [ ] MongoDB está rodando?
- [ ] Backend está rodando na porta 8001?
- [ ] Frontend está rodando na porta 3000?
- [ ] Arquivo .env do frontend está correto?
- [ ] CORS está configurado no backend? (já está)

## Se o erro persistir

1. Pare o backend (Ctrl+C)
2. Pare o frontend (Ctrl+C)
3. Limpe o cache do navegador
4. Reinicie o backend
5. Reinicie o frontend
6. Recarregue a página com Ctrl+F5

## Testando a API manualmente

```bash
# Testar se o backend está respondendo
curl http://localhost:8001/

# Testar endpoint de sites
curl http://localhost:8001/api/sites
```

## Estrutura de Portas

| Serviço | Porta | URL |
|---------|-------|-----|
| MongoDB | 27017 | mongodb://localhost:27017 |
| Backend | 8001 | http://localhost:8001 |
| Frontend | 3000 | http://localhost:3000 |

## Logs Úteis

### Backend
O backend mostra logs no terminal:
```
INFO:     Uvicorn running on http://0.0.0.0:8001
INFO:     Application startup complete.
```

### Frontend
O frontend abre automaticamente no navegador em http://localhost:3000

## Contato

Se o problema persistir, verifique:
1. Firewall não está bloqueando as portas
2. Antivírus não está bloqueando
3. Outra aplicação não está usando as portas 8001 ou 3000
