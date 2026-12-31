import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../auth.jsx';

/** Hesap bölümünün kapısı: giriş yapılmamışsa giriş sayfasına gider. İskelet (harita, hotbar, pencere) Uye.jsx'te. */
export default function AccountLayout() {
    const { status } = useAuth();
    const { pathname } = useLocation();
    return status === 'in' ? <Outlet /> : <Navigate to="/giris" replace state={{ devam: pathname }} />;
}
