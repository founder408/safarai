import { useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import AlemPlusBadge from './AlemPlusBadge.jsx';

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const isChat = pathname === '/chat';
  const isPlan = pathname.startsWith('/plan/');

  return (
    <div className={`flex min-h-screen flex-col bg-bg-primary ${isChat ? 'h-[100dvh] overflow-hidden' : ''}`}>
      {!isChat && <Navbar />}
      <main className={`flex-1 ${isChat ? 'min-h-0 overflow-hidden' : ''}`}>{children}</main>
      {!isHome && !isChat && !isPlan && (
        <footer className="border-t border-line bg-bg-secondary px-6 py-6 text-center">
          <p className="text-sm text-text-muted">
            © {new Date().getFullYear()} SafarAI — Central Asia travel planner
          </p>
          <AlemPlusBadge />
        </footer>
      )}
    </div>
  );
}
