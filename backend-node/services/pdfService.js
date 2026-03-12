const axios = require('axios');

/**
 * Mapa de dados da OC para template Dynapictures
 */
function mapDataToTemplate(data) {
  return {
    numeroOC: data.numeroOC,
    dataEmissao: new Date(data.dataEmissao).toLocaleDateString('pt-BR'),
    empresa_razaoSocial: data.empresa.razaoSocial || 'EW ENGENHARIA LTDA',
    empresa_cnpj: data.empresa.cnpj,
    empresa_endereco: data.empresa.endereco,
    empresa_cidade: data.empresa.cidade,
    empresa_estado: data.empresa.estado,
    empresa_cep: data.empresa.cep,
    fornecedor_razaoSocial: data.fornecedor.razaoSocial,
    fornecedor_cnpj: data.fornecedor.cnpj,
    fornecedor_endereco: data.fornecedor.endereco,
    fornecedor_cidade: data.fornecedor.cidade,
    fornecedor_estado: data.fornecedor.estado,
    fornecedor_telefone: data.fornecedor.telefone,
    fornecedor_contato: data.fornecedor.contato,
    servico_descricao: data.servico.descricao,
    servico_quantidade: data.servico.quantidade,
    servico_valorUnitario: `R$ ${parseFloat(data.servico.valorUnitario || 0).toFixed(2)}`,
    servico_valorTotal: `R$ ${parseFloat(data.servico.valorTotal || 0).toFixed(2)}`,
    condicoesPagamento: data.condicoesPagamento || ''
  };
}

/**
 * Gera PDF via Dynapictures API
 * Fallback: Local PDFKit (descomente se necessário)
 */
const generateOCPDF = async (data) => {
  try {
    const uid = process.env.DYNAPICTURES_UID;
    const apiKey = process.env.DYNAPICTURES_API_KEY;

    if (!uid || uid === 'YOUR_DESIGN_UID_HERE' || !apiKey || apiKey === 'YOUR_API_KEY_HERE') {
      throw new Error('Dynapictures UID/API_KEY missing in .env. Configure or use fallback.');
    }

    console.log('Gerando PDF Dynapictures para OC:', data.numeroOC);

    // Render job
    const renderResponse = await axios.post(
      `https://api.dynapictures.com/designs/${uid}/render`,
      {
        text: mapDataToTemplate(data),
        images: []
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const jobId = renderResponse.data.jobId;
    console.log('Job ID:', jobId);

    // Poll até pronto (max 30s)
    let attempts = 0;
    while (attempts < 15) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const statusResponse = await axios.get(`https://api.dynapictures.com/jobs/${jobId}`, {
        headers: { 'Authorization': `Bearer ${apiKey}` }
      });

      const status = statusResponse.data.status;
      console.log(`Status: ${status} (attempt ${attempts + 1})`);

      if (status === 'done') {
        console.log('PDF pronto:', statusResponse.data.pdfUrl);
        return statusResponse.data.pdfUrl;
      } else if (status === 'failed') {
        throw new Error(`Render failed: ${statusResponse.data.error || 'Unknown error'}`);
      }

      attempts++;
    }

    throw new Error('Timeout generating PDF');

  } catch (error) {
    console.error('Dynapictures error:', error.message);
    
    // FALLBACK: Local PDFKit (original code commented)
    /*
    const PDFDocument = require('pdfkit');
    // ... paste original pdfkit code here ...
    */
    
    throw error; // Throw to ocRoutes handle
  }
};

module.exports = { generateOCPDF };
