import { NavLink } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Icon from './icons.jsx';
import Wordmark from './Wordmark.jsx';

/** Herkese açık sayfaların menüsü: üst kenardan sarkan sancaklar. Seçili olan daha uzun sarkar; kesimleri temadan gelir.
 * Giriş de launcher da "vulu" sancağının ardındadır: ziyaretçiyi giriş ekranına, üyeyi Ana sayfa'ya götürür. */
export default function Sancak() {
    const uye = useAuth().status === 'in';
    return (
        <nav className="sancaklar" aria-label="Ana menü">
            <NavLink to={uye ? '/hesap' : '/'} end aria-label={uye ? 'Ana sayfa' : 'vulu, giriş ekranı'}><Wordmark murekkep /></NavLink>
            <NavLink to="/liderlik"><Icon name="trophy" size={22} /><span>Liderlik</span></NavLink>
        </nav>
    );
}
