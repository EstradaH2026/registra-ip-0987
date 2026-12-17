

export function obtenerEstiloSimilitud(porcentaje) {
  if (porcentaje > 70) {
    return {
      nivel: 'Alta similitud (> 70%)',
      colorPrincipal: '#c62828',
      fondoBadge: '#fdecea',
      bordeCard: '#ef9a9a',
      requiereReporte: true,
    };
  }
  if (porcentaje >= 40) {
    return {
      nivel: 'Similitud moderada (40% - 70%)',
      colorPrincipal: '#b26a00',
      fondoBadge: '#fff8e1',
      bordeCard: '#ffe082',
      requiereReporte: false,
    };
  }
  return {
    nivel: 'Baja similitud (< 40%)',
    colorPrincipal: '#2e7d32',
    fondoBadge: '#e8f5e9',
    bordeCard: '#a5d6a7',
    requiereReporte: false,
  };
}