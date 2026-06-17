import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../lib/useAuth';
import { supabase } from '../lib/supabase';

export function Layout() {
  const { session, isAdmin } = useAuth();

  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <Link to="/" className="brand">
          الموسوعة
        </Link>
        <nav className="top-nav" aria-label="التنقل الرئيسي">
          <NavLink to="/">الرئيسية</NavLink>
          <NavLink to="/search">البحث</NavLink>
          {isAdmin ? <NavLink to="/admin">الإدارة</NavLink> : <NavLink to="/login">دخول المدير</NavLink>}
          {session ? (
            <button className="link-button" type="button" onClick={signOut}>
              خروج
            </button>
          ) : null}
        </nav>
      </header>
      <main className="main-content">
        <Outlet />
      </main>
      <footer className="site-footer">موسوعة عائلة آل كساب  </footer>
    </div>
  );
}
