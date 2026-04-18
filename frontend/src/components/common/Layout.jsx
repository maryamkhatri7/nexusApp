import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Users, Calendar, FileText, CreditCard, LogOut,
  User, ChevronRight, TrendingUp, BarChart2, Rss, Menu, X
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/feed',      icon: Rss,             label: 'Feed'      },
  { to: '/discover',  icon: Users,           label: 'Discover'  },
  { to: '/meetings',  icon: Calendar,        label: 'Meetings'  },
  { to: '/documents', icon: FileText,        label: 'Documents' },
  { to: '/payments',  icon: CreditCard,      label: 'Payments'  },
  { to: '/insights',  icon: BarChart2,       label: 'Insights'  },
  { to: '/profile',   icon: User,            label: 'Profile'   },
];

const NexusLogo = ({ size = 38 }) => (
  <img
    src="/nexuslogo.jpg"
    alt="Nexus"
    style={{ width: size, height: size, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
    onError={e => {
      // fallback to teal box if image missing
      e.target.style.display = 'none';
      e.target.insertAdjacentHTML('afterend',
        `<div style="width:${size}px;height:${size}px;border-radius:10px;background:linear-gradient(135deg,#0F766E,#2DD4BF);display:flex;align-items:center;justify-content:center;color:white;font-weight:800;font-size:${size/2.2}px;flex-shrink:0">N</div>`
      );
    }}
  />
);

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };
  const colors = ['bg-teal-600','bg-emerald-600','bg-blue-600','bg-purple-600','bg-rose-600','bg-orange-500'];
  const avatarBg = colors[(user?.name?.charCodeAt(0) || 0) % colors.length];

  const SidebarContent = ({ onNav }) => (
    <>
      {/* Logo */}
      <div className="layout-logo-area">
        <Link to="/" className="layout-logo-link" onClick={onNav}>
          <NexusLogo size={36}/>
          <div>
            <p className="layout-logo-name">Nexus</p>
            <p className="layout-logo-tagline">Connect &amp; Close Deals</p>
          </div>
        </Link>
      </div>

      {/* User */}
      <div className="layout-user-area">
        <Link to="/profile" className="layout-user-card" onClick={onNav}>
          <div className={`layout-user-avatar ${avatarBg}`}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="layout-user-name">{user?.name}</p>
            <span className={user?.role === 'investor' ? 'badge-investor' : 'badge-entrepreneur'}>{user?.role}</span>
          </div>
          <ChevronRight size={13} className="text-gray-300 shrink-0"/>
        </Link>
      </div>

      {/* Nav */}
      <nav className="layout-nav">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} onClick={onNav} className={({ isActive }) =>
            `layout-nav-item${isActive ? ' active' : ''}`
          }>
            {({ isActive }) => (<>
              <Icon size={17}/><span className="flex-1">{label}</span>
              {isActive && <ChevronRight size={13} className="opacity-60"/>}
            </>)}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="layout-bottom">
        <div className="layout-status">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp size={11} className="text-teal-500"/>
            <p className="text-[10px] font-bold text-teal-600 uppercase tracking-wider">Platform Status</p>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-teal-500 rounded-full animate-pulse"/>
            <p className="text-xs text-teal-700 font-medium">All systems operational</p>
          </div>
        </div>
        <button onClick={handleLogout} className="layout-logout">
          <LogOut size={16}/><span>Sign out</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="layout-root">
      {/* Desktop sidebar */}
      <aside className="layout-sidebar" >
        <SidebarContent onNav={() => {}}/>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="layout-mobile-overlay" onClick={() => setSidebarOpen(false)}>
          <aside className="layout-mobile-sidebar" onClick={e => e.stopPropagation()}>
            <button className="layout-mobile-close" onClick={() => setSidebarOpen(false)}><X size={18}/></button>
            <SidebarContent onNav={() => setSidebarOpen(false)}/>
          </aside>
        </div>
      )}

      {/* Main */}
      <main className="layout-main">
        {/* Top bar */}
        <div className="layout-topbar ">
          <div className="layout-topbar-left">
            <button className="layout-hamburger" onClick={() => setSidebarOpen(true)}>
              <Menu size={20}/>
            </button>
            <span className="layout-topbar-date">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
          <div className="layout-topbar-right">
            <Link to="/meetings" className="layout-topbar-icon-btn" title="Meetings">
              <Calendar size={17}/>
            </Link>
            <Link to="/feed" className="layout-topbar-icon-btn" title="Feed">
              <Rss size={17}/>
            </Link>
            <Link to="/discover" className="layout-topbar-cta">
              <Users size={13}/> Find Connections
            </Link>
          </div>
        </div>

        <div className="layout-content">
          <Outlet/>
        </div>
      </main>
    </div>
  );
}
