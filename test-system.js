#!/usr/bin/env node

/**
 * SCRIPT DE TESTE COMPLETO - EW ENGENHARIA
 * Testa todas as funcionalidades do sistema
 */

const axios = require('axios');

const API_URL = 'http://localhost:8001';
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

let testsPassed = 0;
let testsFailed = 0;
let testsSkipped = 0;

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logTest(name, passed, message = '') {
  if (passed) {
    testsPassed++;
    log(`✅ ${name}`, 'green');
  } else {
    testsFailed++;
    log(`❌ ${name} - ${message}`, 'red');
  }
}

function logSkip(name) {
  testsSkipped++;
  log(`⏭️  ${name} - PULADO`, 'yellow');
}

async function testAPI(endpoint, method = 'GET', data = null) {
  try {
    const config = {
      method,
      url: `${API_URL}${endpoint}`,
      timeout: 5000
    };
    if (data) config.data = data;
    
    const response = await axios(config);
    return { success: true, data: response.data, status: response.status };
  } catch (error) {
    return { 
      success: false, 
      error: error.message,
      status: error.response?.status 
    };
  }
}

async function runTests() {
  log('\n🚀 INICIANDO TESTES COMPLETOS DO SISTEMA EW ENGENHARIA\n', 'cyan');
  log('=' .repeat(60), 'blue');

  // TESTE 1: Backend está rodando?
  log('\n📡 TESTE 1: Conectividade com Backend', 'yellow');
  const backendTest = await testAPI('/');
  logTest('Backend está respondendo', backendTest.success, backendTest.error);

  if (!backendTest.success) {
    log('\n⚠️  BACKEND NÃO ESTÁ RODANDO!', 'red');
    log('Execute: cd backend && uvicorn server:app --reload', 'yellow');
    log('\nTestes de API serão pulados.\n', 'yellow');
  }

  // TESTE 2: Dashboard Stats
  log('\n📊 TESTE 2: Dashboard Stats', 'yellow');
  if (backendTest.success) {
    const statsTest = await testAPI('/api/dashboard/stats');
    logTest('Dashboard Stats retorna dados', statsTest.success && statsTest.data, statsTest.error);
    if (statsTest.success) {
      log(`   Clientes: ${statsTest.data.total_clientes}`, 'cyan');
      log(`   Sites: ${statsTest.data.total_sites}`, 'cyan');
      log(`   Aquisições: ${statsTest.data.total_aquisicoes}`, 'cyan');
      log(`   Licenciamentos: ${statsTest.data.total_licenciamentos}`, 'cyan');
    }
  } else {
    logSkip('Dashboard Stats');
  }

  // TESTE 3: Sites API
  log('\n🏗️  TESTE 3: Sites API', 'yellow');
  if (backendTest.success) {
    const sitesTest = await testAPI('/api/sites');
    logTest('GET /api/sites retorna array', sitesTest.success && Array.isArray(sitesTest.data), sitesTest.error);
    
    // Criar site de teste
    const newSite = {
      operadora: 'TESTE',
      nome: 'SITE_TESTE_AUTO',
      status: 'Em Negociação',
      valor_recebido: 0
    };
    const createTest = await testAPI('/api/sites', 'POST', newSite);
    logTest('POST /api/sites cria novo site', createTest.success, createTest.error);
    
    if (createTest.success && createTest.data._id) {
      const siteId = createTest.data._id;
      
      // Atualizar site
      const updateTest = await testAPI(`/api/sites/${siteId}`, 'PUT', { ...newSite, status: 'Concluído' });
      logTest('PUT /api/sites/:id atualiza site', updateTest.success, updateTest.error);
      
      // Deletar site
      const deleteTest = await testAPI(`/api/sites/${siteId}`, 'DELETE');
      logTest('DELETE /api/sites/:id remove site', deleteTest.success, deleteTest.error);
    }
  } else {
    logSkip('Sites API');
  }

  // TESTE 4: Aquisições API
  log('\n🛒 TESTE 4: Aquisições API', 'yellow');
  if (backendTest.success) {
    const aqTest = await testAPI('/api/aquisicoes');
    logTest('GET /api/aquisicoes retorna array', aqTest.success && Array.isArray(aqTest.data), aqTest.error);
  } else {
    logSkip('Aquisições API');
  }

  // TESTE 5: Licenciamentos API
  log('\n📋 TESTE 5: Licenciamentos API', 'yellow');
  if (backendTest.success) {
    const licTest = await testAPI('/api/licenciamentos');
    logTest('GET /api/licenciamentos retorna array', licTest.success && Array.isArray(licTest.data), licTest.error);
  } else {
    logSkip('Licenciamentos API');
  }

  // TESTE 6: Taxas API
  log('\n💰 TESTE 6: Taxas API', 'yellow');
  if (backendTest.success) {
    const taxasTest = await testAPI('/api/taxas');
    logTest('GET /api/taxas retorna array', taxasTest.success && Array.isArray(taxasTest.data), taxasTest.error);
  } else {
    logSkip('Taxas API');
  }

  // TESTE 7: Hunter Pagamento API
  log('\n👤 TESTE 7: Hunter Pagamento API', 'yellow');
  if (backendTest.success) {
    const hunterTest = await testAPI('/api/hunter-pagamento');
    logTest('GET /api/hunter-pagamento retorna array', hunterTest.success && Array.isArray(hunterTest.data), hunterTest.error);
  } else {
    logSkip('Hunter Pagamento API');
  }

  // TESTE 8: Custos Adicionais API
  log('\n💸 TESTE 8: Custos Adicionais API', 'yellow');
  if (backendTest.success) {
    const custosTest = await testAPI('/api/custos-adicionais');
    logTest('GET /api/custos-adicionais retorna array', custosTest.success && Array.isArray(custosTest.data), custosTest.error);
  } else {
    logSkip('Custos Adicionais API');
  }

  // TESTE 9: Adiantamentos API
  log('\n💵 TESTE 9: Adiantamentos API', 'yellow');
  if (backendTest.success) {
    const adiantTest = await testAPI('/api/adiantamentos');
    logTest('GET /api/adiantamentos retorna array', adiantTest.success && Array.isArray(adiantTest.data), adiantTest.error);
  } else {
    logSkip('Adiantamentos API');
  }

  // TESTE 10: Clientes API
  log('\n👥 TESTE 10: Clientes API', 'yellow');
  if (backendTest.success) {
    const clientesTest = await testAPI('/api/clientes');
    logTest('GET /api/clientes retorna array', clientesTest.success && Array.isArray(clientesTest.data), clientesTest.error);
  } else {
    logSkip('Clientes API');
  }

  // RESUMO FINAL
  log('\n' + '='.repeat(60), 'blue');
  log('\n📊 RESUMO DOS TESTES\n', 'cyan');
  log(`✅ Testes Passados: ${testsPassed}`, 'green');
  log(`❌ Testes Falhados: ${testsFailed}`, 'red');
  log(`⏭️  Testes Pulados: ${testsSkipped}`, 'yellow');
  log(`📈 Total: ${testsPassed + testsFailed + testsSkipped}`, 'blue');
  
  const successRate = testsPassed + testsFailed > 0 
    ? ((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(2) 
    : 0;
  log(`\n🎯 Taxa de Sucesso: ${successRate}%`, successRate >= 80 ? 'green' : 'red');

  if (testsFailed === 0 && testsPassed > 0) {
    log('\n🎉 TODOS OS TESTES PASSARAM! SISTEMA 100% FUNCIONAL!', 'green');
  } else if (testsFailed > 0) {
    log('\n⚠️  ALGUNS TESTES FALHARAM. VERIFIQUE OS ERROS ACIMA.', 'red');
  }

  log('\n' + '='.repeat(60), 'blue');
  log('\n');
}

// Executar testes
runTests().catch(error => {
  log(`\n❌ ERRO CRÍTICO: ${error.message}`, 'red');
  process.exit(1);
});
