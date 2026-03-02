from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from bson import ObjectId
import os
from dotenv import load_dotenv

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

class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate
    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid objectid")
        return ObjectId(v)
    @classmethod
    def __get_pydantic_json_schema__(cls, field_schema, handler):
        field_schema.update(type="string")

class Cliente(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    nome: str
    cnpj: Optional[str] = None
    contato: Optional[str] = None
    email: Optional[str] = None
    telefone: Optional[str] = None

class Site(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    nome: str
    cliente_id: str
    endereco: Optional[str] = None
    cidade: Optional[str] = None
    estado: Optional[str] = None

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
async def get_sites():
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
