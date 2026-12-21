import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { APP_NAME } from '../index.js';
import { useAuth } from '../lib/useAuth.js';
import Button from './Button.jsx';
import TicketIcon from './TicketIcon.jsx';

const FOCUS =
  'rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

// The header and footer around every page.
// links: [{ to, label }], otherSite: a link to the other app { href, label }
export default function Layout({ label, links, otherSite }) {
  const { user, signOut } = useAuth();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-3 sm:px-6">
          <Link to="/" className={`flex h-10 items-center gap-2 font-bold ${FOCUS}`}>
            <TicketIcon />
            {APP_NAME}
            {label && <span className="font-normal text-muted">{label}</span>}
          </Link>

          <nav aria-label="Main" className="order-last flex w-full gap-6 sm:order-none sm:w-auto">
            {links.map(({ to, label: text }) => (
              <NavLink
                key={to}
                to={to}
                end
                className={({ isActive }) =>
                  `flex h-10 items-center text-sm font-medium underline-offset-4 hover:text-ink ${FOCUS} ${isActive ? 'text-accent underline' : 'text-muted'}`
                }
              >
                {text}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            {user ? (
              <>
                <span className="hidden max-w-40 truncate text-sm text-muted sm:inline">
                  {user.name}
                </span>
                <Button variant="secondary" onClick={signOut}>
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Button variant="secondary" to="/login">
                  Sign in
                </Button>
                <Button to="/register">Register</Button>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1">
        <Outlet />
      </div>

      <footer className="mt-10 border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-sm text-muted sm:px-6">
          <p>
            © {new Date().getFullYear()} {APP_NAME}
          </p>
          <a href={otherSite.href} className={`underline underline-offset-4 ${FOCUS}`}>
            {otherSite.label}
          </a>
        </div>
      </footer>
    </div>
  );
}
