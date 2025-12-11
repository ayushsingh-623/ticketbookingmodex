import { Link, useLocation } from 'react-router-dom';

export function NavBar() {
  const { pathname } = useLocation();
  const isActive = (path: string) => (pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="topbar">
      <div className="brand">Ticket Booking</div>
      <nav>
        <Link className={isActive('/')} to="/">Shows</Link>
        <Link className={isActive('/admin')} to="/admin">Admin</Link>
      </nav>
    </header>
  );
}


