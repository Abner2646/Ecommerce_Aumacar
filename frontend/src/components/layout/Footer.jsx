// /src/components/layout/Footer.jsx
//
// Pie de página simple en cuatro columnas: marca (con redes), navegación, contacto y horario.
// Rediseño del pie original con menos información: solo lo que la gente busca al final de la
// página (a dónde ir, cómo contactar y cuándo está abierto).
// Estilos: styles/Footer.css (bloque "Footer simple", prefijo ft-).
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Instagram, Facebook, Phone, MessageCircle, MapPin, ArrowUpRight } from 'lucide-react';
import useMarcasFooter from '../../hooks/useMarcasFooter';
import { trackContacto } from '../../services/analytics';
import { scrollSuaveA } from '../../utils/scrollSuave';
import symbolLight from '../../assets/images/symbol-aumacar-light-recorte.png';
import '../../styles/Footer.css';

const INSTAGRAM = 'https://www.instagram.com/subarusuzukibahia?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==';
const FACEBOOK = 'https://www.facebook.com/subarusuzukibahia';
const MAPA = 'https://www.google.com/maps/search/?api=1&query=Alvarado+802,+Bahía+Blanca,+B8000';

const CONTACTO = [
  { Icon: Phone, etiqueta: 'Llamadas', valor: '0291-4517000', href: 'tel:02914517000', track: 'telefono' },
  { Icon: MessageCircle, etiqueta: 'WhatsApp', valor: '291-4277849', href: 'https://wa.me/5492914277849', track: 'whatsapp', externo: true, clase: 'ft-c--wa' },
  { Icon: MapPin, etiqueta: 'Visitanos', valor: 'Alvarado 802, Bahía Blanca', href: MAPA, track: 'mapa', externo: true },
];

const Footer = () => {
  const { t } = useTranslation();
  const marcas = useMarcasFooter();
  const location = useLocation();
  // Ya en la home: baja directo con scroll suave (con el Link solo, tocar dos veces el mismo
  // link no hacía nada porque el #hash de la URL no cambia)
  const irASeccion = (id) => (e) => {
    if (location.pathname === '/' && scrollSuaveA(id)) e.preventDefault();
  };

  const horarios = [
    [t('footer.hours.weekdays'), '9:00 a 18:00'],
    [t('footer.hours.saturday'), '9:00 a 13:00'],
    [t('footer.hours.sunday'), t('footer.hours.closed')],
  ];
  const dia = new Date().getDay(); // 0 domingo … 6 sábado
  const hoy = dia === 0 ? 2 : dia === 6 ? 1 : 0; // fila del horario de hoy

  return (
    <footer className="ft">
      <div className="ft-in">
        <div className="ft-cols">
          {/* Marca */}
          <div className="ft-col ft-col--marca">
            <Link to="/" className="ft-lockup" aria-label="Aumacar S.R.L. - Inicio">
              <img src={symbolLight} alt="" />
              <span>aumacar <small>s.r.l.</small></span>
            </Link>
            <p className="ft-frase">Concesionario oficial Subaru y Suzuki en Bahía Blanca.</p>
            <div className="ft-redes">
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" aria-label="Instagram"
                onClick={() => trackContacto('instagram', 'footer')}>
                <Instagram size={18} strokeWidth={1.8} aria-hidden="true" />
              </a>
              <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" aria-label="Facebook"
                onClick={() => trackContacto('facebook', 'footer')}>
                <Facebook size={18} strokeWidth={1.8} aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Navegación */}
          <nav className="ft-col ft-col--nav" aria-label="Navegación del pie">
            <h3 className="ft-h">{t('footer.navigation.title')}</h3>
            <ul className="ft-links">
              {marcas.map((m) => (
                <li key={m.id}><Link to={`/marca/${m.slug}`}>{m.nombre}<ArrowUpRight size={14} aria-hidden="true" /></Link></li>
              ))}
              <li><Link to="/#financiacion" onClick={irASeccion('financiacion')}>Financiación<ArrowUpRight size={14} aria-hidden="true" /></Link></li>
              <li><Link to="/#usados" onClick={irASeccion('usados')}>Cotizá tu usado<ArrowUpRight size={14} aria-hidden="true" /></Link></li>
            </ul>
          </nav>

          {/* Contacto */}
          <div className="ft-col ft-col--contacto">
            <h3 className="ft-h">{t('footer.contact.title')}</h3>
            <ul className="ft-contacto">
              {CONTACTO.map(({ Icon, etiqueta, valor, href, track, externo, clase }) => (
                <li key={valor}>
                  <a
                    href={href}
                    className={clase}
                    {...(externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    onClick={() => trackContacto(track, 'footer')}
                  >
                    <span className="ft-c-ico" aria-hidden="true"><Icon size={16} strokeWidth={1.9} /></span>
                    <span className="ft-c-txt"><small>{etiqueta}</small>{valor}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Horario */}
          <div className="ft-col ft-col--horas">
            <h3 className="ft-h">{t('footer.hours.title')}</h3>
            <dl className="ft-horas">
              {horarios.map(([d, h], i) => (
                <div key={d} className={`${i === hoy ? 'es-hoy' : ''} ${i === 2 ? 'es-cerrado' : ''}`.trim() || undefined}>
                  <dt>{d}{i === hoy && <span className="ft-hoy">Hoy</span>}</dt>
                  <dd>{h}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="ft-pie">
          <span>© {new Date().getFullYear()} Aumacar S.R.L. · Concesionario oficial Subaru y Suzuki</span>
          <span>Bahía Blanca, Buenos Aires · Argentina</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
