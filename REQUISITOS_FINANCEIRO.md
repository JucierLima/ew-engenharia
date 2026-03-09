# REQUISITOS FUNCIONAIS E ESTRUTURAIS - MÓDULO FINANCEIRO
## Sistema EW Engenharia - Gestão de Sites e Torres

---

## 1. CONTEXTO DO NEGÓCIO

### 1.1 Definição de SITE
- **SITE** = Torre de antena instalada em um terreno específico
- Cada site possui código único (ex: AC20, SP15, RJ30)
- Cada site tem um proprietário do terreno
- Cada site tem um Hunter responsável pela aquisição

### 1.2 Ciclo de Vida do Site
1. **Em Negociação** - Buscando terreno e negociando
2. **Em Documentação** - Regularizando documentos
3. **Em Construção** - Torre sendo construída
4. **Concluído** - Torre finalizada e operacional

---

## 2. ESTRUTURA DE DADOS

### 2.1 Tabela: SITES
```
_id: ObjectId (MongoDB)
codigo: String (ex: "AC20") - OBRIGATÓRIO
nome: String - OBRIGATÓRIO
cliente_id: String (referência) - OBRIGATÓRIO
proprietario: String (nome do dono do terreno)
hunter: String (nome do hunter responsável)
status: Enum ["Em Negociação", "Em Documentação", "Em Construção", "Concluído"]
valor_recebido: Float (valor pago pela operadora)
endereco: String
cidade: String
estado: String
created_at: DateTime
updated_at: DateTime
```

### 2.2 Tabela: HUNTER_PAGAMENTO
```
_id: ObjectId
site_id: String (referência ao site) - OBRIGATÓRIO
hunter: String (nome do hunter) - OBRIGATÓRIO
valor_total: Float - OBRIGATÓRIO
valor_primeira_etapa: Float (50% do total) - OBRIGATÓRIO
valor_segunda_etapa: Float (50% do total) - OBRIGATÓRIO
primeira_etapa_paga: Boolean (default: false)
segunda_etapa_paga: Boolean (default: false)
data_primeira_etapa: Date
data_segunda_etapa: Date
observacoes: String
created_at: DateTime
updated_at: DateTime
```

**Regras de Negócio:**
- Valor total é dividido automaticamente em 2 partes iguais (50% cada)
- 1ª etapa: paga quando o hunter é acionado
- 2ª etapa: paga quando a torre é concluída
- Sistema deve alertar quando site está "Concluído" e 2ª etapa não foi paga

### 2.3 Tabela: CUSTOS_ADICIONAIS
```
_id: ObjectId
site_id: String (referência ao site) - OBRIGATÓRIO
descricao: String - OBRIGATÓRIO (ex: "Bronca no cartório")
valor: Float - OBRIGATÓRIO
data: Date - OBRIGATÓRIO
categoria: String (opcional: "Cartório", "Jurídico", "Transporte", "Documentação", "Outros")
anexos: Array[String] (URLs de documentos/fotos)
created_by: String (usuário que criou)
created_at: DateTime
updated_at: DateTime
```

**Regras de Negócio:**
- Quantidade ilimitada de custos por site
- Descrição livre para explicar o motivo
- Pode ser adicionado a qualquer momento
- Deve ser somado ao custo total do site

### 2.4 Tabela: ADIANTAMENTOS
```
_id: ObjectId
site_id: String (referência ao site) - OBRIGATÓRIO
beneficiario: String (quem recebeu) - OBRIGATÓRIO
motivo: String - OBRIGATÓRIO
valor: Float - OBRIGATÓRIO
data: Date - OBRIGATÓRIO
forma_pagamento: String (opcional: "Dinheiro", "PIX", "Transferência")
comprovante: String (URL do comprovante)
created_by: String (usuário que criou)
created_at: DateTime
updated_at: DateTime
```

**Regras de Negócio:**
- Registra pagamentos antecipados (ex: adiantamento para hunter)
- Deve ser somado ao custo total do site
- Histórico completo de quem recebeu e quando

---

## 3. CÁLCULOS FINANCEIROS

### 3.1 Fórmula de Lucro por Site
```
VALOR_RECEBIDO = valor pago pela operadora pela construção da torre

CUSTOS_TOTAIS = 
  + Hunter Pago (soma das etapas pagas)
  + Soma de todos os Custos Adicionais
  + Soma de todos os Adiantamentos

LUCRO = VALOR_RECEBIDO - CUSTOS_TOTAIS
```

### 3.2 Exemplo Prático
```
Site: AC20
Valor Recebido: R$ 50.000,00

Custos:
- Hunter (total): R$ 5.000,00
  - 1ª etapa (paga): R$ 2.500,00
  - 2ª etapa (paga): R$ 2.500,00
- Custo adicional 1: R$ 200,00 (Bronca no cartório)
- Custo adicional 2: R$ 1.800,00 (Documentação extra)
- Adiantamento 1: R$ 100,00 (Adiantamento para hunter)

Total Investido: R$ 7.600,00
Lucro Final: R$ 42.400,00
```

---

## 4. FLUXO DE PAGAMENTO DO HUNTER

### 4.1 Etapa 1 - Acionamento (50%)
**Quando:** Hunter encontra o terreno e é acionado
**Ação:** Marcar "primeira_etapa_paga = true"
**Valor:** 50% do valor total

### 4.2 Etapa 2 - Conclusão (50%)
**Quando:** Torre é construída (status = "Concluído")
**Ação:** Marcar "segunda_etapa_paga = true"
**Valor:** 50% do valor total

### 4.3 Alertas Automáticos
- Se status = "Concluído" e segunda_etapa_paga = false
  → Exibir alerta vermelho: "Pagamento pendente ao hunter"

---

## 5. ENDPOINTS DA API

### 5.1 Sites
```
GET    /api/sites                    - Lista todos os sites
POST   /api/sites                    - Cria novo site
PUT    /api/sites/{id}               - Atualiza site
DELETE /api/sites/{id}               - Deleta site
```

### 5.2 Hunter Pagamento
```
GET    /api/hunter-pagamento                  - Lista todos
GET    /api/hunter-pagamento/site/{site_id}   - Busca por site
POST   /api/hunter-pagamento                  - Cria pagamento
PUT    /api/hunter-pagamento/{id}             - Atualiza pagamento
DELETE /api/hunter-pagamento/{id}             - Deleta pagamento
```

### 5.3 Custos Adicionais
```
GET    /api/custos-adicionais                 - Lista todos
GET    /api/custos-adicionais/site/{site_id}  - Busca por site
POST   /api/custos-adicionais                 - Cria custo
PUT    /api/custos-adicionais/{id}            - Atualiza custo
DELETE /api/custos-adicionais/{id}            - Deleta custo
```

### 5.4 Adiantamentos
```
GET    /api/adiantamentos                     - Lista todos
GET    /api/adiantamentos/site/{site_id}      - Busca por site
POST   /api/adiantamentos                     - Cria adiantamento
PUT    /api/adiantamentos/{id}                - Atualiza adiantamento
DELETE /api/adiantamentos/{id}                - Deleta adiantamento
```

### 5.5 Resumo Financeiro Completo
```
GET    /api/financeiro/site/{site_id}/completo

Retorna:
{
  "site": { dados do site },
  "hunter": { dados do pagamento hunter },
  "custos_adicionais": [ array de custos ],
  "adiantamentos": [ array de adiantamentos ],
  "resumo": {
    "valor_recebido": 50000,
    "total_hunter": 5000,
    "hunter_pago": 5000,
    "hunter_pendente": 0,
    "total_custos_adicionais": 2000,
    "total_adiantamentos": 100,
    "total_investido": 7100,
    "lucro": 42900
  }
}
```

---

## 6. INTERFACE DO USUÁRIO

### 6.1 Tela Principal - Financeiro por Site

**Layout:**
```
┌─────────────────────────────────────────────────────────┐
│  Financeiro por Site                    [+ Novo Site]   │
├──────────────┬──────────────────────────────────────────┤
│              │                                           │
│  LISTA DE    │  DETALHES DO SITE SELECIONADO            │
│  SITES       │                                           │
│              │  ┌─────────────────────────────────────┐ │
│  □ AC20      │  │ Valor Recebido: R$ 50.000,00        │ │
│  □ SP15      │  │ Total Investido: R$ 7.100,00        │ │
│  □ RJ30      │  │ Lucro: R$ 42.900,00                 │ │
│              │  └─────────────────────────────────────┘ │
│              │                                           │
│              │  PAGAMENTO HUNTER                         │
│              │  [Adicionar/Editar]                       │
│              │                                           │
│              │  CUSTOS ADICIONAIS                        │
│              │  [+ Adicionar Custo]                      │
│              │  - Tabela de custos                       │
│              │                                           │
│              │  ADIANTAMENTOS                            │
│              │  [+ Adicionar Adiantamento]               │
│              │  - Tabela de adiantamentos                │
│              │                                           │
└──────────────┴──────────────────────────────────────────┘
```

### 6.2 Cards de Resumo
- **Card Verde:** Valor Recebido
- **Card Vermelho:** Total Investido
- **Card Verde/Vermelho:** Lucro (verde se positivo, vermelho se negativo)

### 6.3 Tabela de Custos Adicionais
| Descrição | Categoria | Valor | Data | Ações |
|-----------|-----------|-------|------|-------|
| Bronca no cartório | Cartório | R$ 200,00 | 15/01/2026 | [Excluir] |

### 6.4 Tabela de Adiantamentos
| Beneficiário | Motivo | Valor | Data | Ações |
|--------------|--------|-------|------|-------|
| João Hunter | Adiantamento | R$ 100,00 | 10/01/2026 | [Excluir] |

---

## 7. CONTROLE DE STATUS E ALERTAS

### 7.1 Status do Site
- **Badge Azul:** Em Negociação
- **Badge Amarelo:** Em Documentação
- **Badge Laranja:** Em Construção
- **Badge Verde:** Concluído

### 7.2 Alertas Automáticos
```
SE status = "Concluído" E hunter.segunda_etapa_paga = false
ENTÃO exibir:
  ⚠️ ATENÇÃO! Site concluído com pagamento pendente ao hunter: R$ X.XXX,XX
```

---

## 8. POSSIBILIDADES DE EXPANSÃO

### 8.1 Curto Prazo
- [ ] Upload de comprovantes de pagamento
- [ ] Histórico de alterações (audit log)
- [ ] Exportação de relatórios em PDF/Excel
- [ ] Filtros avançados (por status, período, hunter)
- [ ] Gráficos de lucro por site

### 8.2 Médio Prazo
- [ ] Dashboard com KPIs financeiros
- [ ] Previsão de lucro por site em andamento
- [ ] Controle de fluxo de caixa
- [ ] Integração com sistema bancário
- [ ] Notificações por email/SMS

### 8.3 Longo Prazo
- [ ] App mobile para registro de custos em campo
- [ ] Assinatura digital de documentos
- [ ] Integração com ERP
- [ ] Multi-empresa (gestão de várias empresas)

---

## 9. INTELIGÊNCIA ARTIFICIAL - SUGESTÕES

### 9.1 Previsão de Lucro
**Funcionalidade:** Prever lucro final baseado em sites similares
```python
# Análise de sites concluídos com características similares
# Variáveis: região, tipo de terreno, hunter, valor recebido
# Output: Lucro estimado com margem de confiança
```

### 9.2 Detecção de Anomalias
**Funcionalidade:** Identificar gastos anormais
```python
# Exemplo:
# - Custo adicional muito acima da média
# - Muitos custos em um único site
# - Pagamento duplicado
# Alert: "⚠️ Custo de R$ 5.000 está 300% acima da média"
```

### 9.3 Sugestão de Redução de Custos
**Funcionalidade:** Analisar padrões e sugerir economia
```python
# Análise:
# - Sites com custos baixos vs. custos altos
# - Hunters mais eficientes
# - Regiões com menores custos cartoriais
# Sugestão: "Hunter João tem 30% menos custos extras que a média"
```

### 9.4 Relatórios Automáticos
**Funcionalidade:** Gerar relatórios inteligentes
```python
# Relatório semanal automático:
# - Sites concluídos na semana
# - Lucro total da semana
# - Pagamentos pendentes
# - Alertas de custos anormais
# - Previsão de lucro dos sites em andamento
```

### 9.5 Previsão de Risco Financeiro
**Funcionalidade:** Calcular risco de prejuízo
```python
# Análise de risco:
# - Custos acumulados vs. valor recebido
# - Tempo em cada status (atrasos custam dinheiro)
# - Histórico de problemas no terreno/região
# Risk Score: 0-100 (0 = sem risco, 100 = alto risco de prejuízo)
```

### 9.6 Chatbot Financeiro
**Funcionalidade:** Assistente virtual para consultas
```
Usuário: "Qual o lucro do site AC20?"
IA: "O site AC20 teve lucro de R$ 42.400,00. Valor recebido: R$ 50.000, custos: R$ 7.600."

Usuário: "Quais sites têm pagamento pendente?"
IA: "2 sites com pagamento pendente: SP15 (R$ 2.500) e RJ30 (R$ 3.000)."
```

---

## 10. DASHBOARD FINANCEIRO - SUGESTÕES

### 10.1 KPIs Principais
```
┌─────────────────────────────────────────────────────────┐
│  DASHBOARD FINANCEIRO                                    │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Total Sites  │  │ Lucro Total  │  │ Ticket Médio │  │
│  │     45       │  │  R$ 1.2M     │  │  R$ 26.666   │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Em Andamento │  │ Concluídos   │  │ Pendências   │  │
│  │     12       │  │     33       │  │      5       │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### 10.2 Gráficos
- **Gráfico de Pizza:** Distribuição de custos (Hunter, Custos Adicionais, Adiantamentos)
- **Gráfico de Barras:** Lucro por site (top 10)
- **Gráfico de Linha:** Evolução do lucro ao longo do tempo
- **Gráfico de Funil:** Sites por status

### 10.3 Tabela de Sites Críticos
| Site | Status | Lucro Previsto | Risco | Ação |
|------|--------|----------------|-------|------|
| AC20 | Em Construção | R$ 42.000 | 🟢 Baixo | - |
| SP15 | Em Documentação | R$ -5.000 | 🔴 Alto | Revisar custos |

### 10.4 Alertas e Notificações
- 🔴 5 sites com pagamento de hunter pendente
- 🟡 3 sites com custos acima da média
- 🟢 2 sites concluídos esta semana com lucro de R$ 85.000

---

## 11. SEGURANÇA E PERMISSÕES

### 11.1 Níveis de Acesso
- **Admin:** Acesso total
- **Financeiro:** Visualizar e editar dados financeiros
- **Hunter:** Visualizar apenas seus sites
- **Visualizador:** Apenas leitura

### 11.2 Auditoria
- Registrar todas as alterações financeiras
- Log de quem criou/editou/deletou
- Histórico de valores alterados

---

## 12. VALIDAÇÕES E REGRAS

### 12.1 Validações de Entrada
- Valor recebido não pode ser negativo
- Valores de custos devem ser positivos
- Datas não podem ser futuras (exceto previsões)
- Código do site deve ser único

### 12.2 Regras de Negócio
- Não permitir deletar site com movimentações financeiras
- Ao mudar status para "Concluído", verificar pagamento hunter
- Soma das etapas do hunter deve ser igual ao valor total
- Alertar se lucro for negativo

---

## 13. PERFORMANCE E ESCALABILIDADE

### 13.1 Índices do Banco de Dados
```javascript
// MongoDB Indexes
db.sites.createIndex({ "codigo": 1 }, { unique: true })
db.sites.createIndex({ "status": 1 })
db.hunter_pagamento.createIndex({ "site_id": 1 })
db.custos_adicionais.createIndex({ "site_id": 1 })
db.adiantamentos.createIndex({ "site_id": 1 })
```

### 13.2 Otimizações
- Cache de resumos financeiros
- Paginação em listas grandes
- Lazy loading de dados detalhados
- Agregações no banco de dados

---

## 14. TESTES RECOMENDADOS

### 14.1 Testes Unitários
- Cálculo de lucro
- Divisão de pagamento hunter (50/50)
- Validações de entrada

### 14.2 Testes de Integração
- Criação de site com todos os custos
- Atualização de status e verificação de alertas
- Deleção em cascata

### 14.3 Testes de Interface
- Fluxo completo: criar site → adicionar custos → calcular lucro
- Responsividade em mobile
- Validação de formulários

---

## 15. DOCUMENTAÇÃO TÉCNICA

### 15.1 Tecnologias Utilizadas
- **Backend:** FastAPI (Python 3.9+)
- **Banco de Dados:** MongoDB
- **Frontend:** React 19
- **Comunicação:** REST API
- **Autenticação:** JWT (futuro)

### 15.2 Estrutura de Pastas
```
backend/
  ├── server.py (API principal)
  ├── models/ (modelos de dados)
  ├── routes/ (rotas da API)
  └── utils/ (funções auxiliares)

frontend/
  ├── src/
  │   ├── pages/
  │   │   └── FinanceiroSite.js
  │   ├── components/
  │   └── services/
  │       └── api.js
```

---

## 16. ROADMAP DE IMPLEMENTAÇÃO

### Fase 1 - MVP (Concluído) ✅
- [x] Estrutura de dados
- [x] API backend
- [x] Interface básica
- [x] Cálculos financeiros

### Fase 2 - Melhorias (Próximos 30 dias)
- [ ] Upload de comprovantes
- [ ] Exportação de relatórios
- [ ] Dashboard com gráficos
- [ ] Filtros avançados

### Fase 3 - IA (Próximos 60 dias)
- [ ] Previsão de lucro
- [ ] Detecção de anomalias
- [ ] Relatórios automáticos

### Fase 4 - Mobile (Próximos 90 dias)
- [ ] App React Native
- [ ] Registro de custos em campo
- [ ] Notificações push

---

**Documento criado em:** Janeiro 2026  
**Versão:** 1.0  
**Autor:** Sistema EW Engenharia  
**Status:** Implementado
