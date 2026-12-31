import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initPWAUpdate } from './utils/pwaUpdate';

// Register service worker without force-reloading active study sessions
initPWAUpdate();

// Avoid unexpected mid-session reloads when a stale lazy chunk fails after deploy
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
});

createRoot(document.getElementById('root')!).render(<App />);
