const PDFDocument = require('pdfkit');

/**
 * Converte número para valor monetário por extenso em português
 */
function numeroPorExtenso(numero) {
  const unidades = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
  const dezenas = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
  const centenas = ['', 'cem', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
  
  const formatoReal = (n) => {
    if (n === 0) return 'zero';
    
    const parteInteira = Math.floor(n);
    const parteDecimal = Math.round((n - parteInteira) * 100);
    
    let extenso = '';
    
    if (parteInteira >= 1000000) {
      const milhoes = Math.floor(parteInteira / 1000000);
      const resto = parteInteira % 1000000;
      extenso += (milhoes === 1 ? 'um milhão' : numeroPorExtenso(milhoes) + ' milhões');
      if (resto > 0) extenso += ' e ' + numeroPorExtenso(resto);
    } else if (parteInteira >= 1000) {
      const milhares = Math.floor(parteInteira / 1000);
      const resto = parteInteira % 1000;
      extenso += (milhares === 1 ? 'mil' : numeroPorExtenso(milhares) + ' mil');
      if (resto > 0) extenso += ' e ' + numeroPorExtenso(resto);
    } else if (parteInteira >= 100) {
      const centena = Math.floor(parteInteira / 100);
      const resto = parteInteira % 100;
      if (centena === 1 && resto === 0) {
        extenso += 'cem';
      } else {
        extenso += centenas[centena];
        if (resto > 0) extenso += ' e ' + numeroPorExtenso(resto);
      }
    } else if (parteInteira >= 20) {
      const dezena = Math.floor(parteInteira / 10);
      const resto = parteInteira % 10;
      extenso += dezenas[dezena];
      if (resto > 0) extenso += ' e ' + unidades[resto];
    } else {
      extenso += unidades[parteInteira];
    }
    
    return extenso;
  };
  
  const valor = formatoReal(numero);
  return valor.charAt(0).toUpperCase() + valor.slice(1) + (numero === 1 ? ' real' : ' reais');
}

/**
 * Serviço de geração de PDF para Ordem de Compra
 * Layout corporativo profissional
 */
const generateOCPDF = async (data) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 40, bottom: 40, left: 40, right: 40 },
        bufferPages: true
      });

      const chunks = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Cores
      const primaryColor = '#1a365d'; // Azul escuro corporativo
      const secondaryColor = '#2d3748'; // Cinza escuro
      const lightGray = '#f7fafc';
      const borderColor = '#e2e8f0';

      // ============ CABEÇalho ============
      doc.fontSize(18)
         .fillColor(primaryColor)
         .font('Helvetica-Bold')
         .text('ORDEM DE COMPRA', 0, 40, { align: 'center' });

      // Número da OC
      doc.fontSize(10)
         .fillColor(secondaryColor)
         .font('Helvetica')
         .text(`Nº ${data.numeroOC}`, 0, 70, { align: 'center' });

      // Data
      const dataFormatada = new Date(data.dataEmissao).toLocaleDateString('pt-BR');
      doc.text(`Data de Emissão: ${dataFormatada}`, 0, 82, { align: 'center' });

      // Linha divisória
      doc.moveTo(40, 100)
         .lineTo(555, 100)
         .strokeColor(primaryColor)
         .lineWidth(2)
         .stroke();

      let yPos = 120;

      // ============ DADOS DA EMPRESA (CONTRATANTE) ============
      doc.fontSize(12)
         .fillColor(primaryColor)
         .font('Helvetica-Bold')
         .text('DADOS DO CONTRATANTE', 40, yPos);

      yPos += 20;

      // Box da empresa
      const boxHeight = 100;
      doc.rect(40, yPos, 245, boxHeight)
         .fillAndStroke(lightGray, borderColor);

      doc.fontSize(9)
         .fillColor(secondaryColor)
         .font('Helvetica-Bold')
         .text('EW ENGENHARIA LTDA', 50, yPos + 10);

      doc.font('Helvetica')
         .text(`CNPJ: ${data.empresa.cnpj}`, 50, yPos + 25)
         .text(`${data.empresa.endereco}`, 50, yPos + 38)
         .text(`${data.empresa.cidade} - ${data.empresa.estado}  CEP: ${data.empresa.cep}`, 50, yPos + 51);

      // ============ DADOS DO FORNECEDOR ============
      doc.fontSize(12)
         .fillColor(primaryColor)
         .font('Helvetica-Bold')
         .text('DADOS DO FORNECEDOR', 300, yPos - 20);

      // Box do fornecedor
      doc.rect(295, yPos, 245, boxHeight)
         .fillAndStroke(lightGray, borderColor);

      doc.fontSize(9)
         .fillColor(secondaryColor)
         .font('Helvetica-Bold')
         .text(data.fornecedor.razaoSocial, 305, yPos + 10);

      doc.font('Helvetica')
         .text(`CNPJ: ${data.fornecedor.cnpj}`, 305, yPos + 25)
         .text(`${data.fornecedor.endereco}`, 305, yPos + 38)
         .text(`${data.fornecedor.cidade} - ${data.fornecedor.estado}`, 305, yPos + 51)
         .text(`Tel: ${data.fornecedor.telefone}  Contato: ${data.fornecedor.contato}`, 305, yPos + 64);

      yPos += boxHeight + 30;

      // ============ DESCRIÇÃO DO SERVIÇO ============
      doc.fontSize(12)
         .fillColor(primaryColor)
         .font('Helvetica-Bold')
         .text('DESCRIÇÃO DOS SERVIÇOS', 40, yPos);

      yPos += 20;

      // Tabela de serviços
      const tableTop = yPos;
      const colWidths = [200, 70, 90, 90]; // Desc, Qtd, V.Unit, V.Total
      const rowHeight = 25;

      // Cabeçalho da tabela
      doc.rect(40, tableTop, 515, rowHeight).fill(primaryColor);

      doc.fontSize(9)
         .fillColor('#ffffff')
         .font('Helvetica-Bold');

      let xCol = 45;
      doc.text('DESCRIÇÃO', xCol, tableTop + 8);
      xCol += colWidths[0];
      doc.text('QTD', xCol, tableTop + 8, { width: colWidths[1], align: 'center' });
      xCol += colWidths[1];
      doc.text('V. UNIT.', xCol, tableTop + 8, { width: colWidths[2], align: 'center' });
      xCol += colWidths[2];
      doc.text('V. TOTAL', xCol, tableTop + 8, { width: colWidths[3], align: 'right' });

      // Converter valores para número (o frontend envia como string)
      const valorUnitario = parseFloat(data.servico.valorUnitario) || 0;
      const valorTotal = parseFloat(data.servico.valorTotal) || 0;
      const quantidade = parseInt(data.servico.quantidade) || 1;

      // Linha de dados
      const rowY = tableTop + rowHeight;
      doc.rect(40, rowY, 515, rowHeight * 2).fillAndStroke('#ffffff', borderColor);

      doc.fontSize(8)
         .fillColor(secondaryColor)
         .font('Helvetica');

      xCol = 45;
      doc.text(data.servico.descricao.substring(0, 100), xCol, rowY + 8, { width: colWidths[0] - 5 });

      xCol += colWidths[0];
      doc.text(quantidade.toString(), xCol, rowY + 8, { width: colWidths[1], align: 'center' });

      xCol += colWidths[1];
      doc.text(`R$ ${valorUnitario.toFixed(2)}`, xCol, rowY + 8, { width: colWidths[2], align: 'center' });

      xCol += colWidths[2];
      doc.text(`R$ ${valorTotal.toFixed(2)}`, xCol, rowY + 8, { width: colWidths[3], align: 'right', bold: true });

      yPos = rowY + (rowHeight * 2) + 20;

      // ============ VALOR TOTAL ============
      doc.rect(400, yPos, 155, 40).fillAndStroke(primaryColor, primaryColor);

      doc.fontSize(10)
         .fillColor('#ffffff')
         .font('Helvetica-Bold')
         .text('VALOR TOTAL', 410, yPos + 5);

      doc.fontSize(14)
         .text(`R$ ${valorTotal.toFixed(2)}`, 410, yPos + 20, { width: 135, align: 'right' });

      yPos += 50;

      // ============ VALOR POR EXTENSO ============
      const valorExtenso = numeroPorExtenso(valorTotal);
      
      doc.fontSize(9)
         .fillColor(secondaryColor)
         .font('Helvetica')
         .text('Valor por extenso:', 40, yPos);
      
      doc.font('Helvetica-Bold')
         .text(valorExtenso, 130, yPos);

      yPos += 30;

      // ============ CONDIÇÕES DE PAGAMENTO ============
      if (data.condicoesPagamento) {
        doc.fontSize(10)
           .fillColor(primaryColor)
           .font('Helvetica-Bold')
           .text('CONDIÇÕES DE PAGAMENTO', 40, yPos);
        
        doc.fontSize(9)
           .fillColor(secondaryColor)
           .font('Helvetica')
           .text(data.condicoesPagamento, 40, yPos + 15);
      }

      yPos += 50;

      // ============ ASSINATURAS ============
      // Linha divisória
      doc.moveTo(40, yPos)
         .lineTo(555, yPos)
         .strokeColor(borderColor)
         .lineWidth(1)
         .stroke();

      yPos += 20;

      // Assinaturas
      const assinaturaY = yPos;

      // Contratante
      doc.fontSize(9)
         .fillColor(secondaryColor)
         .font('Helvetica');

      doc.text('_________________________________', 60, assinaturaY, { align: 'center', width: 180 });
      doc.text('CONTRATANTE', 60, assinaturaY + 5, { align: 'center', width: 180 });
      doc.text('EW ENGENHARIA LTDA', 60, assinaturaY + 18, { align: 'center', width: 180 });
      doc.text(`CNPJ: ${data.empresa.cnpj}`, 60, assinaturaY + 31, { align: 'center', width: 180 });

      // Contratada
      doc.text('_________________________________', 315, assinaturaY, { align: 'center', width: 180 });
      doc.text('CONTRATADA', 315, assinaturaY + 5, { align: 'center', width: 180 });
      doc.text(data.fornecedor.razaoSocial, 315, assinaturaY + 18, { align: 'center', width: 180 });
      doc.text(`CNPJ: ${data.fornecedor.cnpj}`, 315, assinaturaY + 31, { align: 'center', width: 180 });

      // ============ RODAPÉ ============
      const pageHeight = doc.page.height;
      doc.fontSize(8)
         .fillColor('#718096')
         .text(
           `Documento gerado eletronicamente - EW Engenharia`, 
           40, 
           pageHeight - 50, 
           { align: 'center', width: 515 }
         );

      // Finaliza o documento
      doc.end();

    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { generateOCPDF };
