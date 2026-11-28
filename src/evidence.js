export const articlePage = page => './archivos/articulo.pdf#page=' + page;
export const fileUrl = name => './archivos/' + name;

export const dailyFile = 'datos_procesados_2024200502H.csv';
export const monthlyFile = 'saldos_mensuales_limpios.csv';
export const contractFile = 'operaciones_escenario_teorico.csv';

export const tables = {
  1: {page: 13, file: 'estadisticas_descriptivas.csv', title: 'Estadísticas descriptivas'},
  2: {page: 14, file: dailyFile, title: 'Disponibilidad anual'},
  3: {page: 19, file: contractFile, title: 'Cambios en el pago'},
  4: {page: 19, file: contractFile, title: 'Cobertura parcial e íntegra'},
  5: {page: 20, file: contractFile, title: 'Tres contratos seleccionados'},
};

export const figures = {
  cambio: {number: 1, page: 15, file: dailyFile, image: '01_tipo_cambio.png'},
  tasas: {number: 2, page: 16, file: dailyFile, image: '02_tasas.png'},
  volatilidad: {number: 3, page: 17, file: dailyFile, image: '03_volatilidad.png'},
  saldo: {number: 4, page: 18, file: monthlyFile, image: '04_saldos.png'},
};

export function featuredContracts(operations) {
  const byFlow = [...operations].sort((a, b) => a.pago_derivado_teorico - b.pago_derivado_teorico);
  return [
    [operations[0], 'Primer contrato'],
    [byFlow[byFlow.length - 1], 'Mayor flujo a favor'],
    [byFlow[0], 'Mayor flujo en contra'],
  ];
}
