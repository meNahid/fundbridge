import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const ICONS = {
  dashboard: 'M3 12l9-9 9 9M5 10v10h5v-6h4v6h5V10',
  fund: 'M4 19V5m0 14h16M8 15l3-4 3 2 4-6',
  star: 'M12 3l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.9l1.1-6.5L2.6 9.8l6.5-.9z',
  wallet: 'M3 7h18v12H3zM3 7l3-3h12l3 3M16 13h2',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  users: 'M17 20v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M9 10a3 3 0 100-6 3 3 0 000 6zM21 20v-2a4 4 0 00-3-3.9',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  doc: 'M6 3h9l5 5v13H6zM14 3v6h6M9 13h6M9 17h6',
  chat: 'M21 12a8 8 0 01-8 8H7l-4 3V12a8 8 0 0118 0z',
  bell: 'M18 8a6 6 0 10-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
  user: 'M20 21a8 8 0 10-16 0M12 11a4 4 0 100-8 4 4 0 000 8z',
  alert: 'M12 9v4m0 4h.01M10.3 3.9L2.4 17a2 2 0 001.7 3h15.8a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z',
  settings: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-2.9 1.2 2 2 0 11-4 0 1.7 1.7 0 00-2.9-1.2l-.1.1a2 2 0 11-2.8-2.8l.1-.1A1.7 1.7 0 003.6 15a2 2 0 110-4 1.7 1.7 0 001.2-2.9l-.1-.1a2 2 0 112.8-2.8l.1.1A1.7 1.7 0 0011.5 4a2 2 0 114 0 1.7 1.7 0 002.9 1.2l.1-.1a2 2 0 112.8 2.8l-.1.1A1.7 1.7 0 0020.4 11a2 2 0 110 4z',
  plus: 'M12 5v14M5 12h14',
  organize: 'M4 7h16M4 12h10M4 17h7M18 14v6M15 17h6',
};

function SideIcon({ name }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name] || ICONS.doc} />
    </svg>
  );
}

const NAV = {
  INVESTOR: [
    { to: '/dashboard', label: 'Overview', icon: 'dashboard' },
    { to: '/portfolio', label: 'My Portfolio', icon: 'wallet' },
    { to: '/portfolio/requests', label: 'Requests & Contributions', icon: 'list' },
    { to: '/watchlist', label: 'Watchlist', icon: 'star' },
    { to: '/funds', label: 'Mutual Funds', icon: 'fund' },
    { to: '/crowdfunding', label: 'Crowdfunding', icon: 'organize' },
    { to: '/assistant', label: 'AI Assistant', icon: 'chat' },
    { to: '/notifications', label: 'Notifications', icon: 'bell' },
    { to: '/complaints', label: 'Complaints', icon: 'alert' },
    { to: '/profile', label: 'Profile', icon: 'user' },
  ],
  ORGANIZER: [
    { to: '/organizer/campaigns', label: 'My Campaigns', icon: 'organize' },
    { to: '/organizer/campaigns/new', label: 'New Campaign', icon: 'plus' },
    { to: '/crowdfunding', label: 'Browse Campaigns', icon: 'fund' },
    { to: '/assistant', label: 'AI Assistant', icon: 'chat' },
    { to: '/notifications', label: 'Notifications', icon: 'bell' },
    { to: '/profile', label: 'Profile', icon: 'user' },
  ],
  ADMIN: [
    { to: '/admin', label: 'Overview', icon: 'dashboard' },
    { to: '/admin/users', label: 'Users & Roles', icon: 'users' },
    { to: '/admin/campaigns', label: 'Campaign Review', icon: 'doc' },
    { to: '/manage/funds', label: 'Fund Management', icon: 'fund' },
    { to: '/admin/investments', label: 'Investment Requests', icon: 'wallet' },
    { to: '/admin/organizers', label: 'Organizers', icon: 'shield' },
    { to: '/admin/complaints', label: 'Complaints', icon: 'alert' },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: 'list' },
    { to: '/profile', label: 'Profile', icon: 'user' },
  ],
  FUND_MANAGER: [
    { to: '/manage/funds', label: 'My Funds', icon: 'fund' },
    { to: '/manage/funds/new', label: 'New Fund', icon: 'plus' },
    { to: '/assistant', label: 'AI Assistant', icon: 'chat' },
    { to: '/notifications', label: 'Notifications', icon: 'bell' },
    { to: '/profile', label: 'Profile', icon: 'user' },
  ],
};

export function Sidebar({ onNavigate }) {
  const { user } = useAuth();
  const items = NAV[user?.role] || [];

  return (
    <aside className="w-full lg:w-60 lg:shrink-0" aria-label="Dashboard navigation">
      <div className="fb-card p-3 lg:sticky lg:top-20">
        <p className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted">{user?.role?.replaceAll('_', ' ')} workspace</p>
        <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard' || item.to === '/admin'}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive ? 'bg-brand text-white shadow-sm' : 'text-muted hover:bg-canvas hover:text-navy'
                }`
              }
            >
              <SideIcon name={item.icon} />
              <span className="whitespace-nowrap">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
}

export default Sidebar;
