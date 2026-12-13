import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import FinanceBuddyFab from '../components/common/FinanceBuddyFab.jsx';

export function PublicLayout() {
  const { pathname } = useLocation();
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const hasSkyHeader =
    pathname === '/' ||
    pathname.startsWith('/amc') ||
    pathname.startsWith('/funds') ||
    pathname.startsWith('/compare') ||
    pathname.startsWith('/calculators');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const topOffsetClass = hasSkyHeader ? '' : showAnnouncement ? 'pt-28' : 'pt-20';

  return (
    <div className="flex min-h-screen flex-col bg-light-50">
      <Navbar showAnnouncement={showAnnouncement} onDismissAnnouncement={() => setShowAnnouncement(false)} />
      <main id="main" className={`flex-1 ${topOffsetClass}`}>
        <Outlet />
      </main>
      <Footer />
      <FinanceBuddyFab />
    </div>
  );
}

export default PublicLayout;
