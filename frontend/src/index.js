// src/index.js
import React from 'react';
import ReactDOM from 'react-dom/client';
//import './index.css';
import './i18n/config';
import App from './App';
import { initAnalytics } from './services/analytics';

// IMPORTAR ESTILOS PRINCIPALES
import './styles/main.css';

// Meta Pixel — sólo se activa en el build de producción
initAnalytics();


const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
<React.StrictMode>
    <App />
  </React.StrictMode>
);
