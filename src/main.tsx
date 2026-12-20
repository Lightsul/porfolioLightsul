import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Polices auto-hébergées (aucune requête vers un tiers) — voir docs/adr/0006.
import '@fontsource/anton/latin-400.css';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource-variable/inter/wght.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/jetbrains-mono/greek-400.css'; // « α » de α6100
import './styles/index.css';

import App from './App';

const root = document.getElementById('root');
if (!root) throw new Error('#root introuvable');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
