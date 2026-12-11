// Visor de fotos a pantalla completa, compartido por las dos fichas.
import React, { useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cld, useTeclasVisor } from './fichaComun';

export default function Visor({ fotos, indice, setIndice, titulo }) {
  const abierto = indice !== null && fotos.length > 0;
  const cerrar = useCallback(() => setIndice(null), [setIndice]);
  const anterior = useCallback(() => setIndice((i) => (i - 1 + fotos.length) % fotos.length), [setIndice, fotos.length]);
  const siguiente = useCallback(() => setIndice((i) => (i + 1) % fotos.length), [setIndice, fotos.length]);
  useTeclasVisor(abierto, { anterior, siguiente, cerrar });
  const toque = useRef(null);
  if (!abierto) return null;
  const foto = fotos[indice];
  return createPortal(
    <div className="fv-visor" role="dialog" aria-modal="true" aria-label={`Fotos de ${titulo}`} data-lenis-prevent
      onTouchStart={(e) => { toque.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - (toque.current ?? 0); if (Math.abs(d) > 50) (d > 0 ? anterior : siguiente)(); }}>
      <button type="button" className="fv-visor-fondo" aria-label="Cerrar" onClick={cerrar} />
      <img key={foto.id || foto.url} src={cld(foto.url, 2000)} alt={foto.alt || titulo} className="fv-visor-foto" />
      <div className="fv-visor-barra">
        <span>{indice + 1} / {fotos.length}</span>
        <button type="button" onClick={cerrar} aria-label="Cerrar"><X size={20} /></button>
      </div>
      {fotos.length > 1 ? (
        <>
          <button type="button" className="fv-visor-flecha fv-visor-flecha--izq" onClick={anterior} aria-label="Foto anterior"><ChevronLeft size={24} /></button>
          <button type="button" className="fv-visor-flecha fv-visor-flecha--der" onClick={siguiente} aria-label="Foto siguiente"><ChevronRight size={24} /></button>
        </>
      ) : null}
    </div>,
    document.body,
  );
}
