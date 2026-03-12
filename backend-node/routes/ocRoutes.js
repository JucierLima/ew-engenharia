const express = require('express');
const router = express.Router();
const { generateOCPDF } = require('../services/pdfService');

/**
 * POST /gerar-oc
 * Gera uma Ordem de Compra em PDF
 * 
 * Body esperado:
 * {
 *   "numeroOC": "001/2024",
 *   "dataEmissao": "2024-01-15",
 *   "empresa": {
 *     "razaoSocial": "EW ENGENHARIA LTDA",
 *     "cnpj": "12.345.678/0001-90",
 *     "endereco": "Rua Example, 123",
 *     "cidade": "São Paulo",
 *     "estado": "SP",
 *     "cep": "01234-567"
 *   },
 *   "fornecedor": {
 *     "razaoSocial": "Fornecedor Example Ltda",
 *     "cnpj": "98.765.432/0001-10",
 *     "endereco": "Av. Example, 456",
 *     "cidade": "São Paulo",
 *     "estado": "SP",
 *     "telefone": "(11) 99999-9999",
 *     "contato": "João Silva"
 *   },
 *   "servico": {
 *     "descricao": "Serviços de consultoria técnica",
 *     "quantidade": 1,
 *     "valorUnitario": 5000.00,
 *     "valorTotal": 5000.00
 *   },
 *   "condicoesPagamento": "30 dias após entrega"
 * }
 */
router.post('/gerar-oc', async (req, res) => {
  try {
    const data = req.body;
    
    // Validação dos campos obrigatórios
    const required = ['numeroOC', 'dataEmissao', 'empresa', 'fornecedor', 'servico'];
    for (const field of required) {
      if (!data[field]) {
        return res.status(400).json({ 
          error: `Campo obrigatório ausente: ${field}` 
        });
      }
    }
    
    // Calcular valor total se não informado
    if (data.servico && !data.servico.valorTotal && data.servico.quantidade && data.servico.valorUnitario) {
      data.servico.valorTotal = data.servico.quantidade * data.servico.valorUnitario;
    }
    
    // Gerar PDF
    const pdfUrl = await generateOCPDF(data);
    
    console.log('PDF gerado:', pdfUrl);
    
    res.json({ 
      success: true, 
      pdfUrl,
      message: `OC-${data.numeroOC}.pdf gerado com sucesso`
    });
    
  } catch (error) {
    console.error('Erro ao gerar PDF:', error);
    res.status(500).json({ error: 'Erro ao gerar PDF: ' + error.message });
  }
});

module.exports = router;
