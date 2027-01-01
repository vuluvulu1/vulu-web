import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './auth.jsx';
import App from './App.jsx';
import { temaHazirla } from './tema.jsx';
import './styles.css';
import './uye.css';
import './acilis.css';
import './kraliyet.css';
// Temaların CSS'i (src/temalar/*.css): hepsi aynı pakette, html[data-tema] hangisinin geçerli olduğunu seçer
import.meta.glob('./temalar/*.css', { eager: true });

// Tema index.html'de seçilir; betik çalışmadıysa burada seçilir
temaHazirla();
createRoot(document.getElementById('root')).render(
    <StrictMode>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
            <AuthProvider>
                <App />
            </AuthProvider>
        </BrowserRouter>
    </StrictMode>,
);
