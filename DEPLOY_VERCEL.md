# GUIA DE DEPLOY - VERCEL

## 📦 PREPARAÇÃO

### 1. Instalar Vercel CLI
```bash
npm install -g vercel
```

### 2. Configurar MongoDB Atlas (Obrigatório)
O Vercel não suporta MongoDB local. Use MongoDB Atlas:

1. Acesse: https://www.mongodb.com/cloud/atlas
2. Crie uma conta gratuita
3. Crie um cluster (Free Tier)
4. Obtenha a connection string
5. Adicione seu IP à whitelist

### 3. Configurar Variáveis de Ambiente no Vercel

No painel do Vercel, adicione:
```
MONGO_URL=mongodb+srv://usuario:senha@cluster.mongodb.net/
DB_NAME=ew_engenharia
```

## 🚀 DEPLOY

### Opção 1: Deploy via CLI
```bash
cd EW_Engenharia_Financeiro_Completo
vercel
```

### Opção 2: Deploy via GitHub
1. Faça push do código para GitHub
2. Conecte o repositório no Vercel
3. Configure as variáveis de ambiente
4. Deploy automático

## ⚙️ CONFIGURAÇÕES

### Frontend (.env.production)
Crie arquivo `frontend/.env.production`:
```
REACT_APP_BACKEND_URL=https://seu-projeto.vercel.app
```

### Backend
O arquivo `vercel.json` já está configurado.

## 📝 CHECKLIST PRÉ-DEPLOY

- [ ] MongoDB Atlas configurado
- [ ] Connection string obtida
- [ ] Variáveis de ambiente configuradas no Vercel
- [ ] Frontend buildando sem erros (`npm run build`)
- [ ] Backend testado localmente

## 🔧 ESTRUTURA DE ARQUIVOS

```
EW_Engenharia_Financeiro_Completo/
├── backend/
│   ├── server.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env.production
├── vercel.json
└── README.md
```

## 🌐 APÓS O DEPLOY

1. Acesse a URL fornecida pelo Vercel
2. Teste todas as funcionalidades
3. Configure domínio customizado (opcional)

## ⚠️ IMPORTANTE

- MongoDB local NÃO funciona no Vercel
- Use MongoDB Atlas (gratuito)
- Configure CORS corretamente
- Adicione variáveis de ambiente no painel Vercel

## 🆘 TROUBLESHOOTING

### Erro de CORS
Verifique se o CORS está configurado para aceitar a URL do Vercel.

### Erro de Conexão MongoDB
Verifique:
- Connection string correta
- IP na whitelist do Atlas
- Usuário e senha corretos

### Build Error
Execute localmente:
```bash
cd frontend
npm run build
```

## 📞 SUPORTE

Documentação Vercel: https://vercel.com/docs
MongoDB Atlas: https://docs.atlas.mongodb.com/
