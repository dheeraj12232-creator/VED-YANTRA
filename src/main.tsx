import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register offline service worker (auto-updates silently when new version ships)
if (typeof window !== 'undefined') {
  registerSW({immediate: true});
}

createRoot(document.getElementById('root')!).render(<App />);
