import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/layout/Navbar.jsx';
import Sidebar from '../components/layout/Sidebar.jsx';
import Footer from '../components/layout/Footer.jsx';
import FinanceBuddyFab from '../components/common/FinanceBuddyFab.jsx';

export function DashboardLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    setMenuOpen(false);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-light-50">
      <Navbar showAnnouncement={false} />
      <main id="main" className="flex-1 pt-24">
        <div className="fb-container py-6">
          <button
            type="button"
            className="mb-3 rounded-xl border border-light-300 bg-white px-3.5 py-2 text-sm font-medium text-dark-900 shadow-sm lg:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
          >
            {menuOpen ? 'Hide menu' : 'Show dashboard menu'}
          </button>
          <div className="flex flex-col gap-6 lg:flex-row">
            <div className={`${menuOpen ? 'block' : 'hidden'} lg:block`}>
              <Sidebar onNavigate={() => setMenuOpen(false)} />
            </div>
            <section className="min-w-0 flex-1">
              <Outlet />
            </section>
          </div>
        </div>
      </main>
      <Footer />
      <FinanceBuddyFab />
    </div>
  );
}

export default DashboardLayout;
