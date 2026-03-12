# 📖 GUIA RÁPIDO - EW ENGENHARIA

## 🎯 Como Usar o Sistema

---

## 🏠 DASHBOARD (Painel de Controle)

### O que você vê:
- **Cards de Estatísticas**: Total de clientes, sites, aquisições e licenciamentos
- **Cards Financeiros**: Entradas, Saídas, Saldo e Taxas Pendentes
- **Gráficos Interativos**:
  - Sites por Status (pizza)
  - Visão Financeira (barras)
  - Aquisições por Status (barras)
  - Taxas por Vencimento (pizza)

### Ações:
- 🔄 **Atualizar Dados**: Clique no botão "Atualizar Dados" para recarregar

---

## 🔍 BUSCA GLOBAL

### Como usar:
1. Clique na barra de busca no topo da sidebar
2. Ou pressione **Ctrl+K** em qualquer lugar
3. Digite o que procura:
   - Nome do site
   - Operadora
   - Cidade
   - Hunter
   - Candidato
4. Clique no resultado para ir direto ao módulo

---

## 🏗️ AQUISIÇÃO

### Criar Nova Aquisição:
1. Clique em **"+ Nova Aquisição"**
2. Selecione o **Cliente** (ou crie um novo)
3. Selecione o **Site** (ou crie um novo)
4. Preencha os dados:
   - Candidato
   - Hunter
   - Datas
   - Valor
   - Endereço
   - Contatos
5. Clique em **"Criar"**

### Editar/Excluir:
- Clique no ícone de **lápis** para editar
- Clique no ícone de **lixeira** para excluir

---

## 📋 LICENCIAMENTO

### Criar Novo Licenciamento:
1. Clique em **"+ Novo Licenciamento"**
2. Selecione o **Site**
3. Preencha:
   - Órgão
   - Operadora
   - Status
   - Data Protocolo
   - Prazo
   - Viabilidade
4. Clique em **"Criar"**

### Exportar para Excel:
- Clique em **"Exportar Excel"** para baixar relatório completo

---

## 💰 TAXAS

### Criar Nova Taxa:
1. Clique em **"+ Nova Taxa"**
2. Preencha:
   - Descrição
   - Valor
   - Data de Vencimento
   - Status (Pendente/Pago/Atrasado)
   - Processo ID
   - Tipo de Processo
3. Clique em **"Criar"**

### ⚠️ Alerta de Taxas Vencidas:
- Se houver taxas vencidas, um **banner vermelho** aparecerá no topo
- Mostra quantas taxas estão vencidas

### Exportar para Excel:
- Clique em **"Exportar Excel"** para baixar relatório

---

## 💵 FINANCEIRO POR SITE

### Visão Geral:
- **Lista de Sites**: À esquerda, todos os sites cadastrados
- **Detalhes Financeiros**: À direita, informações completas do site selecionado

### Criar Novo Site:
1. Clique em **"+ Novo Site"**
2. Preencha todos os campos:
   - Operadora
   - Empresa Solicitante
   - Código Empresa
   - Nome
   - Sharking
   - ID Operadora
   - Cidade/Estado
   - Pader
3. Clique em **"Salvar"**

### Gerenciar Pagamento Hunter:
1. Selecione um site
2. Na seção "Pagamento Hunter", clique em **"Adicionar"** ou **"Editar"**
3. Preencha:
   - Nome do Hunter
   - Valor Total (divide automaticamente em 50% + 50%)
   - Marque as etapas pagas
4. Clique em **"Salvar"**

### Adicionar Custos Adicionais:
1. Selecione um site
2. Clique em **"+ Adicionar Custo"**
3. Preencha:
   - Descrição (ex: "Bronca no cartório")
   - Categoria (opcional)
   - Valor
   - Data
4. Clique em **"Adicionar"**

### Registrar Adiantamentos:
1. Selecione um site
2. Clique em **"+ Adicionar Adiantamento"**
3. Preencha:
   - Beneficiário (quem recebeu)
   - Motivo
   - Valor
   - Data
4. Clique em **"Registrar"**

### Atualizar Valor Recebido:
1. Selecione um site
2. No campo "Valor Recebido", digite o valor
3. Clique fora do campo (ele salva automaticamente)

### Atualizar Status do Site:
1. Selecione um site
2. No dropdown "Status", escolha:
   - Em Negociação
   - Em Documentação
   - Em Construção
   - Concluído
3. Salva automaticamente

### 📊 Cards Financeiros:
- **Valor Recebido**: Total recebido do cliente
- **Total Investido**: Hunter pago + Custos + Adiantamentos
- **Lucro**: Valor Recebido - Total Investido

### ⚠️ Alertas:
- Se o site estiver **"Concluído"** mas ainda houver **pagamento pendente ao hunter**, um alerta vermelho aparecerá

### Exportar Relatório Completo:
- Clique em **"Exportar Excel"**
- Gera arquivo com 3 abas:
  1. Resumo Sites
  2. Custos Adicionais
  3. Adiantamentos

---

## 📄 ORDEM DE COMPRA

### Gerar Ordem de Compra:
1. Preencha **Número da OC** e **Data de Emissão**
2. Preencha **Dados da Empresa** (Contratante):
   - Razão Social (pré-preenchido: EW ENGENHARIA LTDA)
   - CNPJ, Endereço, Cidade, Estado, CEP
3. Preencha **Dados do Fornecedor**:
   - Razão Social **(obrigatório)**
   - CNPJ, Endereço, Cidade, Estado, Telefone, Contato
4. Preencha **Descrição dos Serviços**:
   - Descrição **(obrigatório)**
   - Quantidade
   - Valor Unitário
   - Clique no ícone de **calculadora** para calcular o total
5. Preencha **Condições de Pagamento** (opcional)
6. Clique em **"Gerar Ordem de Compra (PDF)"**
7. O PDF será baixado automaticamente

---

## 🎨 MODO CLARO/ESCURO

### Alternar Tema:
1. Na sidebar, clique no botão **"Modo Claro"** ou **"Modo Escuro"**
2. O tema muda instantaneamente

---

## 💡 DICAS IMPORTANTES

### ✅ Sempre Salve Seus Dados:
- Formulários têm validação
- Campos obrigatórios são marcados com *

### ✅ Confirmações:
- Ao excluir algo, sempre haverá uma confirmação
- Não é possível desfazer exclusões

### ✅ Notificações:
- Sucesso: Verde ✅
- Erro: Vermelho ❌
- Aviso: Amarelo ⚠️
- Informação: Azul ℹ️

### ✅ Loading:
- Quando algo está carregando, você verá um spinner animado
- Aguarde até o carregamento terminar

### ✅ Exportações:
- Arquivos Excel são salvos com a data atual no nome
- Formato: `NomeDoRelatorio_2025-01-15.xlsx`

---

## 🆘 PROBLEMAS COMUNS

### ❌ "Erro ao carregar dados"
**Solução**: Verifique se o backend está rodando na porta 8001

### ❌ "Erro ao salvar"
**Solução**: Verifique se todos os campos obrigatórios estão preenchidos

### ❌ Gráficos não aparecem
**Solução**: Aguarde o carregamento completo dos dados

### ❌ Busca não funciona
**Solução**: Digite pelo menos 2 caracteres

---

## 📞 SUPORTE

Para dúvidas ou problemas:
- 📧 Email: suporte@ewengenharia.com.br
- 📱 WhatsApp: (XX) XXXXX-XXXX

---

**EW ENGENHARIA © 2026**
**Sistema de Gestão Corporativa v2.0**
