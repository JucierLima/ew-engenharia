from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from typing import Optional, List, Annotated
from datetime import datetime
from bson import ObjectId
import os
from dotenv import load_dotenv
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import io
import base64
from fastapi.responses import StreamingResponse

load_dotenv()

app = FastAPI(title="EW Engenharia API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = AsyncIOMotorClient(os.getenv("MONGO_URL"))
db = client[os.getenv("DB_NAME")]

# Pydantic v2 compatible ObjectId type
PyObjectId = Annotated[str, Field(pattern="^[a-fA-F0-9]{24}$")]

def parse_objectid(id_str: str) -> ObjectId:
    if not ObjectId.is_valid(id_str):
        raise ValueError("Invalid objectid")
    return ObjectId(id_str)

class Cliente(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    nome: str
    cnpj: Optional[str] = None
    contato: Optional[str] = None
    email: Optional[str] = None
    telefone: Optional[str] = None

class Site(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    operadora: str
    empresa_solicitante: Optional[str] = None
    codigo_empresa: Optional[str] = None
    nome: str
    sharking: Optional[str] = None
    id_operadora: Optional[str] = None
    cidade: Optional[str] = None
    estado: Optional[str] = None
    pader: Optional[str] = None
    cliente_id: Optional[str] = None
    proprietario: Optional[str] = None
    hunter: Optional[str] = None
    status: str = "Em Negociação"
    valor_recebido: Optional[float] = 0
    endereco: Optional[str] = None

class HunterPagamento(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    site_id: str
    hunter: str
    valor_total: float
    valor_primeira_etapa: float
    valor_segunda_etapa: float
    primeira_etapa_paga: bool = False
    segunda_etapa_paga: bool = False
    data_primeira_etapa: Optional[str] = None
    data_segunda_etapa: Optional[str] = None

class CustoAdicional(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    site_id: str
    descricao: str
    valor: float
    data: str
    categoria: Optional[str] = None

class Adiantamento(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    site_id: str
    beneficiario: str
    motivo: str
    valor: float
    data: str

class Aquisicao(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    cliente_id: Optional[str] = None
    site_id: str
    candidato: Optional[str] = None
    hunter: Optional[str] = None
    status: str = "Em Andamento"
    data_acionamento: Optional[str] = None
    data_inicio: Optional[str] = None
    valor: Optional[float] = None
    endereco: Optional[str] = None
    proprietario: Optional[str] = None
    contato: Optional[str] = None
    email: Optional[str] = None

class Licenciamento(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    site_id: str
    orgao: str
    operadora: Optional[str] = None
    status: str
    data_protocolo: Optional[str] = None
    prazo: Optional[str] = None
    viabilidade: Optional[str] = None

class Taxa(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    descricao: str
    valor: float
    data_vencimento: str
    status: str
    processo_id: Optional[str] = None
    tipo_processo: Optional[str] = None

class Financeiro(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    tipo: str  # "entrada" ou "custo"
    categoria: str  # "proposta", "operacional", "fixo", etc
    descricao: Optional[str] = None
    valor: float
    status: str = "Pendente"  # "Pago" | "Pendente"
    data: str
    cliente_id: Optional[str] = None
    site_id: Optional[str] = None

@app.get("/")
async def root():
    return {"message": "EW Engenharia API"}

# CLIENTES
@app.get("/api/clientes")
async def get_clientes():
    clientes = await db.clientes.find().to_list(1000)
    return [{"_id": str(c["_id"]), **{k: v for k, v in c.items() if k != "_id"}} for c in clientes]

@app.post("/api/clientes")
async def create_cliente(cliente: Cliente):
    result = await db.clientes.insert_one(cliente.model_dump(exclude={"id"}))
    return {"_id": str(result.inserted_id)}

@app.put("/api/clientes/{id}")
async def update_cliente(id: str, cliente: Cliente):
    await db.clientes.update_one({"_id": ObjectId(id)}, {"$set": cliente.model_dump(exclude={"id"})})
    return {"message": "Cliente atualizado"}

@app.delete("/api/clientes/{id}")
async def delete_cliente(id: str):
    await db.clientes.delete_one({"_id": ObjectId(id)})
    return {"message": "Cliente excluído"}

# SITES
@app.get("/api/sites")
async def get_sites(q: Optional[str] = None):
    if q:
        sites = await db.sites.find({
            "$or": [
                {"nome": {"$regex": q, "$options": "i"}},
                {"id_operadora": {"$regex": q, "$options": "i"}},
                {"operadora": {"$regex": q, "$options": "i"}},
                {"cidade": {"$regex": q, "$options": "i"}}
            ]
        }).to_list(1000)
    else:
        sites = await db.sites.find().to_list(1000)
    return [{"_id": str(s["_id"]), **{k: v for k, v in s.items() if k != "_id"}} for s in sites]

@app.post("/api/sites")
async def create_site(site: Site):
    result = await db.sites.insert_one(site.model_dump(exclude={"id"}))
    return {"_id": str(result.inserted_id)}

@app.put("/api/sites/{id}")
async def update_site(id: str, site: Site):
    await db.sites.update_one({"_id": ObjectId(id)}, {"$set": site.model_dump(exclude={"id"})})
    return {"message": "Site atualizado"}

@app.delete("/api/sites/{id}")
async def delete_site(id: str):
    await db.sites.delete_one({"_id": ObjectId(id)})
    return {"message": "Site excluído"}

# HUNTER PAGAMENTO
@app.get("/api/hunter-pagamento")
async def get_hunter_pagamentos():
    pagamentos = await db.hunter_pagamento.find().to_list(1000)
    return [{"_id": str(p["_id"]), **{k: v for k, v in p.items() if k != "_id"}} for p in pagamentos]

@app.get("/api/hunter-pagamento/site/{site_id}")
async def get_hunter_pagamento_by_site(site_id: str):
    pagamento = await db.hunter_pagamento.find_one({"site_id": site_id})
    if pagamento:
        return {"_id": str(pagamento["_id"]), **{k: v for k, v in pagamento.items() if k != "_id"}}
    return None

@app.post("/api/hunter-pagamento")
async def create_hunter_pagamento(pagamento: HunterPagamento):
    result = await db.hunter_pagamento.insert_one(pagamento.model_dump(exclude={"id"}))
    return {"_id": str(result.inserted_id)}

@app.put("/api/hunter-pagamento/{id}")
async def update_hunter_pagamento(id: str, pagamento: HunterPagamento):
    await db.hunter_pagamento.update_one({"_id": ObjectId(id)}, {"$set": pagamento.model_dump(exclude={"id"})})
    return {"message": "Pagamento atualizado"}

@app.delete("/api/hunter-pagamento/{id}")
async def delete_hunter_pagamento(id: str):
    await db.hunter_pagamento.delete_one({"_id": ObjectId(id)})
    return {"message": "Pagamento excluído"}

# CUSTOS ADICIONAIS
@app.get("/api/custos-adicionais")
async def get_custos_adicionais():
    custos = await db.custos_adicionais.find().to_list(1000)
    return [{"_id": str(c["_id"]), **{k: v for k, v in c.items() if k != "_id"}} for c in custos]

@app.get("/api/custos-adicionais/site/{site_id}")
async def get_custos_by_site(site_id: str):
    custos = await db.custos_adicionais.find({"site_id": site_id}).to_list(1000)
    return [{"_id": str(c["_id"]), **{k: v for k, v in c.items() if k != "_id"}} for c in custos]

@app.post("/api/custos-adicionais")
async def create_custo_adicional(custo: CustoAdicional):
    result = await db.custos_adicionais.insert_one(custo.model_dump(exclude={"id"}))
    return {"_id": str(result.inserted_id)}

@app.put("/api/custos-adicionais/{id}")
async def update_custo_adicional(id: str, custo: CustoAdicional):
    await db.custos_adicionais.update_one({"_id": ObjectId(id)}, {"$set": custo.model_dump(exclude={"id"})})
    return {"message": "Custo atualizado"}

@app.delete("/api/custos-adicionais/{id}")
async def delete_custo_adicional(id: str):
    await db.custos_adicionais.delete_one({"_id": ObjectId(id)})
    return {"message": "Custo excluído"}

# ADIANTAMENTOS
@app.get("/api/adiantamentos")
async def get_adiantamentos():
    adiantamentos = await db.adiantamentos.find().to_list(1000)
    return [{"_id": str(a["_id"]), **{k: v for k, v in a.items() if k != "_id"}} for a in adiantamentos]

@app.get("/api/adiantamentos/site/{site_id}")
async def get_adiantamentos_by_site(site_id: str):
    adiantamentos = await db.adiantamentos.find({"site_id": site_id}).to_list(1000)
    return [{"_id": str(a["_id"]), **{k: v for k, v in a.items() if k != "_id"}} for a in adiantamentos]

@app.post("/api/adiantamentos")
async def create_adiantamento(adiantamento: Adiantamento):
    result = await db.adiantamentos.insert_one(adiantamento.model_dump(exclude={"id"}))
    return {"_id": str(result.inserted_id)}

@app.put("/api/adiantamentos/{id}")
async def update_adiantamento(id: str, adiantamento: Adiantamento):
    await db.adiantamentos.update_one({"_id": ObjectId(id)}, {"$set": adiantamento.model_dump(exclude={"id"})})
    return {"message": "Adiantamento atualizado"}

@app.delete("/api/adiantamentos/{id}")
async def delete_adiantamento(id: str):
    await db.adiantamentos.delete_one({"_id": ObjectId(id)})
    return {"message": "Adiantamento excluído"}

# RESUMO FINANCEIRO POR SITE COMPLETO
@app.get("/api/financeiro/site/{site_id}/completo")
async def resumo_site_completo(site_id: str):
    site = await db.sites.find_one({"_id": ObjectId(site_id)})
    if not site:
        raise HTTPException(status_code=404, detail="Site não encontrado")
    
    hunter = await db.hunter_pagamento.find_one({"site_id": site_id})
    custos = await db.custos_adicionais.find({"site_id": site_id}).to_list(1000)
    adiantamentos = await db.adiantamentos.find({"site_id": site_id}).to_list(1000)
    
    total_hunter = 0
    hunter_pago = 0
    hunter_pendente = 0
    
    if hunter:
        total_hunter = hunter.get("valor_total", 0)
        if hunter.get("primeira_etapa_paga"):
            hunter_pago += hunter.get("valor_primeira_etapa", 0)
        else:
            hunter_pendente += hunter.get("valor_primeira_etapa", 0)
        
        if hunter.get("segunda_etapa_paga"):
            hunter_pago += hunter.get("valor_segunda_etapa", 0)
        else:
            hunter_pendente += hunter.get("valor_segunda_etapa", 0)
    
    total_custos_adicionais = sum(c.get("valor", 0) for c in custos)
    total_adiantamentos = sum(a.get("valor", 0) for a in adiantamentos)
    
    total_investido = hunter_pago + total_custos_adicionais + total_adiantamentos
    valor_recebido = site.get("valor_recebido", 0)
    lucro = valor_recebido - total_investido
    
    return {
        "site": {"_id": str(site["_id"]), **{k: v for k, v in site.items() if k != "_id"}},
        "hunter": {"_id": str(hunter["_id"]), **{k: v for k, v in hunter.items() if k != "_id"}} if hunter else None,
        "custos_adicionais": [{"_id": str(c["_id"]), **{k: v for k, v in c.items() if k != "_id"}} for c in custos],
        "adiantamentos": [{"_id": str(a["_id"]), **{k: v for k, v in a.items() if k != "_id"}} for a in adiantamentos],
        "resumo": {
            "valor_recebido": valor_recebido,
            "total_hunter": total_hunter,
            "hunter_pago": hunter_pago,
            "hunter_pendente": hunter_pendente,
            "total_custos_adicionais": total_custos_adicionais,
            "total_adiantamentos": total_adiantamentos,
            "total_investido": total_investido,
            "lucro": lucro
        }
    }

# AQUISIÇÕES
@app.get("/api/aquisicoes")
async def get_aquisicoes():
    aquisicoes = await db.aquisicoes.find().to_list(1000)
    return [{"_id": str(a["_id"]), **{k: v for k, v in a.items() if k != "_id"}} for a in aquisicoes]

@app.post("/api/aquisicoes")
async def create_aquisicao(aquisicao: Aquisicao):
    result = await db.aquisicoes.insert_one(aquisicao.model_dump(exclude={"id"}))
    return {"_id": str(result.inserted_id)}

@app.put("/api/aquisicoes/{id}")
async def update_aquisicao(id: str, aquisicao: Aquisicao):
    await db.aquisicoes.update_one({"_id": ObjectId(id)}, {"$set": aquisicao.model_dump(exclude={"id"})})
    return {"message": "Aquisição atualizada"}

@app.delete("/api/aquisicoes/{id}")
async def delete_aquisicao(id: str):
    await db.aquisicoes.delete_one({"_id": ObjectId(id)})
    return {"message": "Aquisição excluída"}

# LICENCIAMENTOS
@app.get("/api/licenciamentos")
async def get_licenciamentos():
    licenciamentos = await db.licenciamentos.find().to_list(1000)
    return [{"_id": str(l["_id"]), **{k: v for k, v in l.items() if k != "_id"}} for l in licenciamentos]

@app.post("/api/licenciamentos")
async def create_licenciamento(licenciamento: Licenciamento):
    result = await db.licenciamentos.insert_one(licenciamento.model_dump(exclude={"id"}))
    return {"_id": str(result.inserted_id)}

@app.put("/api/licenciamentos/{id}")
async def update_licenciamento(id: str, licenciamento: Licenciamento):
    await db.licenciamentos.update_one({"_id": ObjectId(id)}, {"$set": licenciamento.model_dump(exclude={"id"})})
    return {"message": "Licenciamento atualizado"}

@app.delete("/api/licenciamentos/{id}")
async def delete_licenciamento(id: str):
    await db.licenciamentos.delete_one({"_id": ObjectId(id)})
    return {"message": "Licenciamento excluído"}

# TAXAS
@app.get("/api/taxas")
async def get_taxas():
    taxas = await db.taxas.find().to_list(1000)
    return [{"_id": str(t["_id"]), **{k: v for k, v in t.items() if k != "_id"}} for t in taxas]

@app.post("/api/taxas")
async def create_taxa(taxa: Taxa):
    result = await db.taxas.insert_one(taxa.model_dump(exclude={"id"}))
    return {"_id": str(result.inserted_id)}

@app.put("/api/taxas/{id}")
async def update_taxa(id: str, taxa: Taxa):
    await db.taxas.update_one({"_id": ObjectId(id)}, {"$set": taxa.model_dump(exclude={"id"})})
    return {"message": "Taxa atualizada"}

@app.delete("/api/taxas/{id}")
async def delete_taxa(id: str):
    await db.taxas.delete_one({"_id": ObjectId(id)})
    return {"message": "Taxa excluída"}

# FINANCEIRO
@app.get("/api/financeiro")
async def get_financeiro():
    financeiro = await db.financeiro.find().to_list(1000)
    return [{"_id": str(f["_id"]), **{k: v for k, v in f.items() if k != "_id"}} for f in financeiro]

@app.post("/api/financeiro")
async def create_financeiro(financeiro: Financeiro):
    result = await db.financeiro.insert_one(financeiro.model_dump(exclude={"id"}))
    return {"_id": str(result.inserted_id)}

@app.put("/api/financeiro/{id}")
async def update_financeiro(id: str, financeiro: Financeiro):
    await db.financeiro.update_one({"_id": ObjectId(id)}, {"$set": financeiro.model_dump(exclude={"id"})})
    return {"message": "Financeiro atualizado"}

@app.delete("/api/financeiro/{id}")
async def delete_financeiro(id: str):
    await db.financeiro.delete_one({"_id": ObjectId(id)})
    return {"message": "Financeiro excluído"}

# RESUMO FINANCEIRO - EMPRESA (Real + Projetado)
@app.get("/api/financeiro/resumo/empresa")
async def resumo_empresa():
    pipeline = [
        {
            "$group": {
                "_id": {
                    "tipo": "$tipo",
                    "status": "$status"
                },
                "total": {"$sum": "$valor"}
            }
        }
    ]
    
    result = await db.financeiro.aggregate(pipeline).to_list(length=None)
    
    resumo = {
        "real": {"entradas": 0, "custos": 0, "lucro": 0},
        "projetado": {"entradas": 0, "custos": 0, "lucro": 0}
    }
    
    for item in result:
        tipo = item["_id"]["tipo"]
        status = item["_id"]["status"]
        total = item["total"]
        
        if tipo == "entrada":
            resumo["projetado"]["entradas"] += total
        elif tipo == "custo":
            resumo["projetado"]["custos"] += total
        
        if status == "Pago":
            if tipo == "entrada":
                resumo["real"]["entradas"] += total
            elif tipo == "custo":
                resumo["real"]["custos"] += total
    
    resumo["real"]["lucro"] = resumo["real"]["entradas"] - resumo["real"]["custos"]
    resumo["projetado"]["lucro"] = resumo["projetado"]["entradas"] - resumo["projetado"]["custos"]
    
    return resumo

# RESUMO FINANCEIRO - POR CLIENTE
@app.get("/api/financeiro/resumo/cliente/{cliente_id}")
async def resumo_cliente(cliente_id: str):
    pipeline = [
        {"$match": {"cliente_id": cliente_id}},
        {
            "$group": {
                "_id": {
                    "tipo": "$tipo",
                    "status": "$status"
                },
                "total": {"$sum": "$valor"}
            }
        }
    ]
    
    result = await db.financeiro.aggregate(pipeline).to_list(length=None)
    
    resumo = {
        "cliente_id": cliente_id,
        "real": {"entradas": 0, "custos": 0, "lucro": 0},
        "projetado": {"entradas": 0, "custos": 0, "lucro": 0}
    }
    
    for item in result:
        tipo = item["_id"]["tipo"]
        status = item["_id"]["status"]
        total = item["total"]
        
        if tipo == "entrada":
            resumo["projetado"]["entradas"] += total
        elif tipo == "custo":
            resumo["projetado"]["custos"] += total
        
        if status == "Pago":
            if tipo == "entrada":
                resumo["real"]["entradas"] += total
            elif tipo == "custo":
                resumo["real"]["custos"] += total
    
    resumo["real"]["lucro"] = resumo["real"]["entradas"] - resumo["real"]["custos"]
    resumo["projetado"]["lucro"] = resumo["projetado"]["entradas"] - resumo["projetado"]["custos"]
    
    return resumo

# RESUMO FINANCEIRO - POR SITE
@app.get("/api/financeiro/resumo/site/{site_id}")
async def resumo_site(site_id: str):
    pipeline = [
        {"$match": {"site_id": site_id}},
        {
            "$group": {
                "_id": {
                    "tipo": "$tipo",
                    "status": "$status"
                },
                "total": {"$sum": "$valor"}
            }
        }
    ]
    
    result = await db.financeiro.aggregate(pipeline).to_list(length=None)
    
    resumo = {
        "site_id": site_id,
        "real": {"entradas": 0, "custos": 0, "lucro": 0},
        "projetado": {"entradas": 0, "custos": 0, "lucro": 0}
    }
    
    for item in result:
        tipo = item["_id"]["tipo"]
        status = item["_id"]["status"]
        total = item["total"]
        
        if tipo == "entrada":
            resumo["projetado"]["entradas"] += total
        elif tipo == "custo":
            resumo["projetado"]["custos"] += total
        
        if status == "Pago":
            if tipo == "entrada":
                resumo["real"]["entradas"] += total
            elif tipo == "custo":
                resumo["real"]["custos"] += total
    
    resumo["real"]["lucro"] = resumo["real"]["entradas"] - resumo["real"]["custos"]
    resumo["projetado"]["lucro"] = resumo["projetado"]["entradas"] - resumo["projetado"]["custos"]
    
    return resumo

# RESUMO FINANCEIRO - TODOS OS CLIENTES
@app.get("/api/financeiro/resumo/clientes")
async def resumo_todos_clientes():
    pipeline = [
        {"$match": {"cliente_id": {"$ne": None}}},
        {
            "$group": {
                "_id": "$cliente_id",
                "entradas": {"$sum": {"$cond": [{"$eq": ["$tipo", "entrada"]}, "$valor", 0]}},
                "custos": {"$sum": {"$cond": [{"$eq": ["$tipo", "custo"]}, "$valor", 0]}}
            }
        }
    ]
    
    result = await db.financeiro.aggregate(pipeline).to_list(length=None)
    
    clientes_resumo = []
    for item in result:
        clientes_resumo.append({
            "cliente_id": item["_id"],
            "entradas": item["entradas"],
            "custos": item["custos"],
            "lucro": item["entradas"] - item["custos"]
        })
    
    return clientes_resumo

# RESUMO FINANCEIRO - TODOS OS SITES
@app.get("/api/financeiro/resumo/sites")
async def resumo_todos_sites():
    pipeline = [
        {"$match": {"site_id": {"$ne": None}}},
        {
            "$group": {
                "_id": "$site_id",
                "entradas": {"$sum": {"$cond": [{"$eq": ["$tipo", "entrada"]}, "$valor", 0]}},
                "custos": {"$sum": {"$cond": [{"$eq": ["$tipo", "custo"]}, "$valor", 0]}}
            }
        }
    ]
    
    result = await db.financeiro.aggregate(pipeline).to_list(length=None)
    
    sites_resumo = []
    for item in result:
        sites_resumo.append({
            "site_id": item["_id"],
            "entradas": item["entradas"],
            "custos": item["custos"],
            "lucro": item["entradas"] - item["custos"]
        })
    
    return sites_resumo

# DASHBOARD
@app.get("/api/dashboard/stats")
async def get_dashboard_stats():
    total_clientes = await db.clientes.count_documents({})
    total_sites = await db.sites.count_documents({})
    total_aquisicoes = await db.aquisicoes.count_documents({})
    total_licenciamentos = await db.licenciamentos.count_documents({})
    
    financeiro = await db.financeiro.find().to_list(1000)
    entradas = sum(f["valor"] for f in financeiro if f["tipo"] == "entrada")
    saidas = sum(f["valor"] for f in financeiro if f["tipo"] == "custo")
    saldo = entradas - saidas
    
    taxas_pendentes = await db.taxas.count_documents({"status": "Pendente"})
    
    return {
        "total_clientes": total_clientes,
        "total_sites": total_sites,
        "total_aquisicoes": total_aquisicoes,
        "total_licenciamentos": total_licenciamentos,
        "entradas": entradas,
        "saidas": saidas,
        "saldo": saldo,
        "taxas_pendentes": taxas_pendentes
    }

# ORDEM DE COMPRA PDF ENDPOINT
class OrdemCompraData(BaseModel):
    numeroOC: str
    dataEmissao: str
    empresa: dict
    fornecedor: dict
    servico: dict
    condicoesPagamento: str = ""

@app.post("/api/gerar-oc")
async def gerar_oc_pdf(data: OrdemCompraData):
    buffer = io.BytesIO()
    p = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter
    
    # Font (fallback to Helvetica)
    try:
        pdfmetrics.registerFont(TTFont('Arial', 'arial.ttf'))
        p.setFont('Arial', 12)
    except:
        p.setFont('Helvetica-Bold', 16)
    
    # Header
    p.setFont('Helvetica-Bold', 20)
    p.drawCentredText(width/2, height - 50, f'Ordem de Compra {data.numeroOC}')
    
    p.setFont('Helvetica', 12)
    p.drawCentredText(width/2, height - 80, data.dataEmissao)
    
    # Empresa
    p.line(50, height - 120, width - 50, height - 120)
    p.setFont('Helvetica-Bold', 14)
    p.drawString(50, height - 140, 'CONTRATANTE:')
    p.setFont('Helvetica', 12)
    p.drawString(50, height - 160, f'{data.empresa.get("razaoSocial", "")}')
    p.drawString(50, height - 180, f'CNPJ: {data.empresa.get("cnpj", "")}')
    
    # Fornecedor
    p.setFont('Helvetica-Bold', 14)
    p.drawString(50, height - 220, 'FORNECEDOR:')
    p.setFont('Helvetica', 12)
    p.drawString(50, height - 240, f'{data.fornecedor.get("razaoSocial", "")}')
    p.drawString(50, height - 260, f'CNPJ: {data.fornecedor.get("cnpj", "")}')
    
    # Serviço
    p.line(50, height - 300, width - 50, height - 300)
    p.setFont('Helvetica-Bold', 14)
    p.drawString(50, height - 320, 'SERVIÇO:')
    p.setFont('Helvetica', 12)
    p.drawString(50, height - 340, data.servico.get("descricao", ""))
    p.drawString(50, height - 360, f'Quantidade: {data.servico.get("quantidade", 1)}')
    p.drawString(50, height - 380, f'Valor Unitário: R$ {data.servico.get("valorUnitario", 0):.2f}')
    p.drawString(50, height - 400, f'Valor Total: R$ {data.servico.get("valorTotal", 0):.2f}')
    
    # Condições
    p.setFont('Helvetica-Bold', 14)
    p.drawString(50, height - 440, 'COND IÇÕES DE PAGAMENTO:')
    p.setFont('Helvetica', 12)
    p.drawString(50, height - 460, data.condicoesPagamento or '30 dias')
    
    p.save()
    
    buffer.seek(0)
    return StreamingResponse(buffer, media_type="application/pdf", headers={"Content-Disposition": f"attachment; filename=OC-{data.numeroOC}.pdf"})
