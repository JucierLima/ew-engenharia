# TODO - Ordem de Compra Fixes & Dynapictures PDF Integration

Status: 0/13 steps complete  
Project: EW_Engenharia_Financeiro_Completo  
Goal: Fix bugs, integrate Dynapictures, clean code, run on port 3000/3001

## Plan Steps

### 1. Dependencies (Install) ✓\n- [x] Backend ✓\n- [x] Frontend ✓

### 2. Backend Setup
- [ ] Create `backend-node/.env` with placeholders
- [ ] Edit `backend-node/package.json` add deps
- [ ] Edit `backend-node/server.js` add dotenv
- [ ] Rewrite `backend-node/services/pdfService.js` for Dynapictures
- [ ] Update `backend-node/routes/ocRoutes.js` return JSON {pdfUrl}

### 3. Frontend Fixes
- [ ] Edit `frontend/package.json` add "proxy": "http://localhost:3001"
- [ ] Update `frontend/src/pages/OrdemCompra.js` use proxy, handle JSON URL
- [ ] Create `frontend/src/pages/OrdemCompra.css` extract styles

### 4. Startup Scripts
- [ ] Create `start-backend-node.bat`

### 5. Test & Complete
- [ ] Run backend: port 3001
- [ ] Run frontend: port 3000
- [ ] Test /ordem-compra → PDF generates
- [ ] User replace .env UID/API_KEY
- [ ] Deploy notes Vercel

**Next: Install deps**  
**Dynapictures**: Replace UID/API_KEY in .env with your values.
