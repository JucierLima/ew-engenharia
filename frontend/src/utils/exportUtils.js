import * as XLSX from 'xlsx';

export const exportToExcel = (data, filename = 'relatorio') => {
  try {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'Dados');
    XLSX.writeFile(wb, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
    return true;
  } catch (error) {
    console.error('Erro ao exportar para Excel:', error);
    return false;
  }
};

export const exportMultipleSheetsToExcel = (sheets, filename = 'relatorio') => {
  try {
    const wb = XLSX.utils.book_new();
    sheets.forEach(({ name, data }) => {
      const ws = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(wb, ws, name);
    });
    XLSX.writeFile(wb, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
    return true;
  } catch (error) {
    console.error('Erro ao exportar para Excel:', error);
    return false;
  }
};

export const exportFinanceiroCompleto = async (sitesAPI, hunterAPI, custosAdicionaisAPI, adiantamentosAPI) => {
  try {
    const [sitesRes, hunterRes, custosRes, adiantamentosRes] = await Promise.all([
      sitesAPI.getAll(),
      hunterAPI.getAll(),
      custosAdicionaisAPI.getAll(),
      adiantamentosAPI.getAll()
    ]);

    const sites = sitesRes.data;
    const hunters = hunterRes.data;
    const custos = custosRes.data;
    const adiantamentos = adiantamentosRes.data;

    const sitesData = sites.map(site => {
      const hunter = hunters.find(h => h.site_id === site._id);
      const custosDoSite = custos.filter(c => c.site_id === site._id);
      const adiantamentosDoSite = adiantamentos.filter(a => a.site_id === site._id);

      const totalCustos = custosDoSite.reduce((sum, c) => sum + (c.valor || 0), 0);
      const totalAdiantamentos = adiantamentosDoSite.reduce((sum, a) => sum + (a.valor || 0), 0);
      const totalHunter = hunter ? (hunter.valor_total || 0) : 0;
      const hunterPago = hunter ? 
        ((hunter.primeira_etapa_paga ? hunter.valor_primeira_etapa : 0) + 
         (hunter.segunda_etapa_paga ? hunter.valor_segunda_etapa : 0)) : 0;

      const totalInvestido = hunterPago + totalCustos + totalAdiantamentos;
      const valorRecebido = site.valor_recebido || 0;
      const lucro = valorRecebido - totalInvestido;

      return {
        'Nome': site.nome,
        'Operadora': site.operadora,
        'Empresa': site.empresa_solicitante || '-',
        'Cidade': site.cidade || '-',
        'Estado': site.estado || '-',
        'Status': site.status,
        'Hunter': hunter ? hunter.hunter : '-',
        'Valor Hunter': totalHunter,
        'Hunter Pago': hunterPago,
        'Custos Adicionais': totalCustos,
        'Adiantamentos': totalAdiantamentos,
        'Total Investido': totalInvestido,
        'Valor Recebido': valorRecebido,
        'Lucro': lucro
      };
    });

    const custosData = custos.map(custo => {
      const site = sites.find(s => s._id === custo.site_id);
      return {
        'Site': site ? site.nome : '-',
        'Descrição': custo.descricao,
        'Categoria': custo.categoria || '-',
        'Valor': custo.valor,
        'Data': custo.data
      };
    });

    const adiantamentosData = adiantamentos.map(adiantamento => {
      const site = sites.find(s => s._id === adiantamento.site_id);
      return {
        'Site': site ? site.nome : '-',
        'Beneficiário': adiantamento.beneficiario,
        'Motivo': adiantamento.motivo,
        'Valor': adiantamento.valor,
        'Data': adiantamento.data
      };
    });

    return exportMultipleSheetsToExcel([
      { name: 'Resumo Sites', data: sitesData },
      { name: 'Custos Adicionais', data: custosData },
      { name: 'Adiantamentos', data: adiantamentosData }
    ], 'Relatorio_Financeiro_Completo');
  } catch (error) {
    console.error('Erro ao exportar relatório completo:', error);
    return false;
  }
};
