import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import { Avatar } from './components.jsx';
import Icon from './icons.jsx';
import { PRODUCTS } from './products.js';
import Wordmark from './Wordmark.jsx';

const SIMGE = { launcher: 'play', 'server-panel': 'server', 'ftbquests-editor': 'book' };

/** Herkese açık sayfaların menüsü: üst kenardan sarkan sancaklar. Seçili olan daha uzun sarkar; kesimleri temadan gelir. */
export default function Sancak() {
    const { status, user } = useAuth();
    const { pathname } = useLocation();
    const kapida = /^\/(giris\/?)?$/.test(pathname);
    const hesap = /^\/(kayit|dogrula)/.test(pathname);
    return (
        <nav className="sancaklar" aria-label="Ana menü">
            <NavLink to="/" end aria-label="vulu ana sayfa" className={({ isActive }) => (isActive || kapida ? 'active' : '')}><Wordmark murekkep /></NavLink>
            {PRODUCTS.map(p => <NavLink key={p.slug} to={'/' + p.slug}><Icon name={SIMGE[p.slug]} size={22} /><span>{p.short || p.name}</span></NavLink>)}
            <NavLink to="/liderlik"><Icon name="trophy" size={22} /><span>Liderlik</span></NavLink>
            {status === 'in'
                ? <NavLink to="/hesap"><Avatar username={user.username} version={user.avatarVersion} size={24} /><span>Hesabım</span></NavLink>
                : !kapida && <NavLink to="/giris" state={{ devam: hesap ? undefined : pathname }} className={hesap ? 'active' : ''}><Icon name="user" size={22} /><span>Giriş yap</span></NavLink>}
        </nav>
    );
}
