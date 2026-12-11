// /src/pages/public/marcaComun.js
//
// Datos y utilidades que comparten las dos plantillas de marca
// (plantilla1 = Subaru, azul · plantilla2 = Suzuki, roja).

import { useEffect } from 'react';

export const WHATSAPP_NUMERO = '5492914277849';
export const TELEFONO_URL = 'tel:+542914517000';
export const TELEFONO_TEXTO = '0291-4517000';
export const WHATSAPP_TEXTO = '291-4277849';
export const EMAIL = 'ventasaumacar@gmail.com';
export const EMAIL_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}`;
export const DIRECCION = 'Alvarado 802, Bahía Blanca';
export const MAPS_URL = 'https://www.google.com/maps?q=Alvarado+802,+B8000+Bah%C3%ADa+Blanca,+Provincia+de+Buenos+Aires';

export const waLink = (texto) => `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;

// Cloudinary: misma foto, más liviana (ancho justo y formato automático)
export const cld = (url, ancho = 1200) => {
  if (!url || !url.includes('/upload/') || /\/upload\/[^/]*(w_|f_auto)/.test(url)) return url;
  return url.replace('/upload/', `/upload/f_auto,q_auto,w_${ancho}/`);
};

export const fotoPrincipal = (v) => {
  const imgs = v?.imagenes || [];
  return (imgs.find((i) => i.esPrincipal) || imgs[0])?.url || v?.imagen || '';
};

export const precioARS = (n) => (n ? `$${Number(n).toLocaleString('es-AR', { maximumFractionDigits: 0 })}` : 'Consultar');

// Precio corto para cifras grandes: 22400 → "22,4 mil"
export const precioCorto = (n) => {
  const v = Number(n);
  if (!v) return '—';
  if (v >= 1000000) return `${(v / 1000000).toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`;
  if (v >= 1000) return `${(v / 1000).toLocaleString('es-AR', { maximumFractionDigits: 1 })} mil`;
  return String(v);
};

const ETIQUETAS = {
  suv: 'SUV', sedan: 'Sedán', hatchback: 'Hatchback', pickup: 'Pick-up', 'pick-up': 'Pick-up', utilitario: 'Utilitario',
  automatica: 'Automática', manual: 'Manual', cvt: 'CVT',
  delantera: 'Delantera', trasera: 'Trasera', integral: 'Integral', awd: 'AWD', '4x4': '4x4', '4x2': '4x2',
  nafta: 'Nafta', diesel: 'Diésel', hibrido: 'Híbrido', electrico: 'Eléctrico', gnc: 'GNC',
};
export const etiqueta = (valor) => {
  if (valor == null || valor === '') return '';
  const clave = String(valor).trim().toLowerCase();
  return ETIQUETAS[clave] || String(valor).trim().replace(/^\w/, (c) => c.toUpperCase());
};

// Nombre del modelo prolijo: "ACROSS" → "Across", "JIMNY" → "Jimny" (deja siglas cortas como "S-Cross")
export const nombreModelo = (m) => (m || '')
  .trim()
  .toLowerCase()
  .replace(/(^|[\s-])(\p{L})/gu, (_, sep, letra) => sep + letra.toUpperCase());

// Ordena: destacados primero, después por precio de menor a mayor
export const ordenarModelos = (lista) => [...(lista || [])]
  .sort((a, b) => (Number(!!b.destacado) - Number(!!a.destacado)) || (Number(a.precio || 0) - Number(b.precio || 0)));

export const categoriasDe = (lista) => [...new Set((lista || []).map((v) => (v.categoria || '').toLowerCase()).filter(Boolean))];

// Aparición al entrar en pantalla: agrega "is-in" una sola vez a cada [data-aparece]
// del contenedor (también a los que llegan después desde la API).
export const useAparicion = (raizRef) => {
  useEffect(() => {
    const raiz = raizRef.current;
    if (!raiz) return undefined;
    const marcar = (el) => el.classList.add('is-in');
    if (!('IntersectionObserver' in window)) {
      raiz.querySelectorAll('[data-aparece]').forEach(marcar);
      return undefined;
    }
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) { marcar(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -60px 0px' });
    const observar = () => raiz.querySelectorAll('[data-aparece]:not(.is-in)').forEach((el) => io.observe(el));
    observar();
    const mo = new MutationObserver(observar);
    mo.observe(raiz, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [raizRef]);
};

// "Contacto" de la navbar lleva a la sección de contacto de la plantilla
export const useIrAContacto = (id) => {
  useEffect(() => {
    const ir = () => {
      const el = document.getElementById(id);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 90, behavior: 'smooth' });
    };
    window.addEventListener('scrollToContacto', ir);
    return () => window.removeEventListener('scrollToContacto', ir);
  }, [id]);
};
