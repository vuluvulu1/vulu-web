import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from './api.js';
import { resetFriends } from './social.js';
import { resetMessages, unlockAfterLogin } from './mesaj.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    // status: 'loading' | 'in' | 'out'
    const [status, setStatus] = useState(() => (getToken() ? 'loading' : 'out'));
    const [user, setUser] = useState(null);

    const loadMe = useCallback(async () => {
        try {
            const me = await api.me();
            setUser(me);
            setStatus('in');
            return me;
        } catch (err) {
            // Süresi dolmuş ya da şifre değiştiği için geçersiz kalmış token atılır
            if (err.status === 401 || err.status === 403) { setToken(null); resetMessages(); }
            setUser(null);
            setStatus('out');
        }
    }, []);

    useEffect(() => { if (getToken()) loadMe(); }, [loadMe]);

    const login = useCallback(async (username, password, opts) => {
        const { token } = await api.login(username, password, opts);
        setToken(token);
        setStatus('loading');
        const me = await loadMe();
        if (!me) throw new Error('Giriş yapıldı ama hesabın yüklenemedi. Tekrar dene.');
        // Şifre elimizdeyken mesaj anahtarı da açılır (arka planda); şifre saklanmaz
        unlockAfterLogin(me.username, password);
    }, [loadMe]);

    const logout = useCallback(() => {
        setToken(null);
        resetFriends();
        resetMessages();
        setUser(null);
        setStatus('out');
    }, []);

    // Profil düzenlenince API'nin döndürdüğü güncel profil buraya işlenir (paket sayısı ayrı hesaplandığı için korunur)
    const updateProfile = useCallback(profile => setUser(prev => ({ ...prev, ...profile, packCount: prev?.packCount ?? 0 })), []);

    return <AuthContext.Provider value={{ status, user, login, logout, updateProfile }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
