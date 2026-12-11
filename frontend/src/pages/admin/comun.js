// Ayudas compartidas por las pantallas del panel.

/** La foto principal de un vehículo (o la primera). */
export const fotoDe = (v) => {
  const imgs = v?.imagenes || [];
  return (imgs.find((i) => i.esPrincipal) || imgs[0])?.url || null;
};

/** "Suzuki Jimny" */
export const nombreDe = (v) => [v?.marca?.nombre, v?.modelo].filter(Boolean).map((t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase()).join(' ');

/** "$36.000" */
export const precio = (n) => (Number(n) ? `$${Number(n).toLocaleString('es-AR', { maximumFractionDigits: 0 })}` : 'Consultar');

/** Palabras lindas para los valores guardados. */
const ETIQUETAS = {
  suv: 'SUV', sedan: 'Sedán', hatchback: 'Hatchback', pickup: 'Pick-up', deportivo: 'Deportivo', utilitario: 'Utilitario', coupe: 'Coupé', van: 'Van',
  manual: 'Manual', automatica: 'Automática', cvt: 'CVT',
  nafta: 'Nafta', diesel: 'Diésel', hibrido: 'Híbrido', electrico: 'Eléctrico', gnc: 'GNC',
  delantera: 'Delantera', trasera: 'Trasera', '4x4': '4x4', awd: 'AWD',
};
export const etiqueta = (valor) => (valor ? ETIQUETAS[String(valor).toLowerCase()] || String(valor).charAt(0).toUpperCase() + String(valor).slice(1) : '');
