import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Search,
  UploadCloud,
  Activity,
  FileText,
  AlertTriangle,
  History,
  Sliders,
  Radio,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Home,
  LogOut,
  Download,
} from 'lucide-react';
import { SentinelLogo } from '../ui/SentinelLogo';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { BackgroundDecorations } from '../ui/BackgroundDecorations';
import { SentinelApiService } from '../../services/sentinelApi';

export const SentinelLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadAlerts, setUnreadAlerts] = useState<number>(2);
  const [backendOnline, setBackendOnline] = useState<boolean>(true);
  const storedUser = SentinelApiService.getStoredUser();
  const isAuthenticated = SentinelApiService.isAuthenticated();

  const displayName = storedUser?.full_name || 'Dr. Alex Rivera';
  const displayRole = storedUser?.role?.replace('_', ' ') || 'Security Analyst';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'SM';

  const handleAuthAction = () => {
    if (isAuthenticated) {
      SentinelApiService.logout();
      navigate('/auth');
    } else {
      navigate('/auth');
    }
  };

  // Ping backend health
  useEffect(() => {
    async function checkHealth() {
      try {
        const res = await fetch('/health');
        setBackendOnline(res.ok);
      } catch {
        setBackendOnline(false);
      }
    }
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { label: 'Overview', path: '/app/overview', icon: LayoutDashboard },
    { label: 'App Scanner', path: '/app/scanner', icon: Search },
    { label: 'Upload Application', path: '/app/upload', icon: UploadCloud },
    { label: 'Live Monitoring', path: '/app/monitoring', icon: Activity },
    { label: 'Security Reports', path: '/app/reports', icon: FileText },
    { label: 'Threat Alerts', path: '/app/alerts', icon: AlertTriangle, badge: unreadAlerts },
    { label: 'Scan History', path: '/app/history', icon: History },
    { label: 'Settings & Consent', path: '/app/settings', icon: Sliders },
  ];

  return (
    <div className="relative min-h-screen flex bg-[#0a0a0f] text-white selection:bg-[#0ea5e9]/30 selection:text-white">
      <BackgroundDecorations />

      {/* Left Application Sidebar */}
      <aside className="w-72 flex-shrink-0 flex flex-col border-r border-white/5 bg-[#14141d]/85 backdrop-blur-xl z-20">
        {/* Brand Header */}
        <div className="p-6 border-b border-white/5">
          <NavLink to="/" className="block">
            <SentinelLogo size="sm" />
          </NavLink>
        </div>

        {/* Navigation Section */}
        <div className="px-4 py-3">
          <span className="meta-technical text-[9px] text-slate-500 font-bold px-3">
            PLATFORM CONSOLE
          </span>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path === '/app/reports' && location.pathname.startsWith('/app/reports/'));
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all duration-200 group ${
                  isActive
                    ? 'bg-gradient-to-r from-sky-500/15 to-violet-500/15 text-white font-bold border border-sky-500/30 shadow-sm shadow-sky-500/10'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <item.icon
                    className={`w-4 h-4 transition-colors ${
                      isActive ? 'text-sky-400' : 'text-slate-400 group-hover:text-sky-300'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge && item.badge > 0 ? (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                    {item.badge}
                  </span>
                ) : null}
              </NavLink>
            );
          })}
        </nav>

        {/* Engine Status Pod */}
        <div className="p-4 mx-3 mb-4 rounded-xl border border-white/5 bg-[#0a0a0f]/60 space-y-2">
          <div className="flex items-center justify-between">
            <span className="meta-technical text-[9px] text-slate-400 flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${backendOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              CORE ENGINE
            </span>
            <Badge variant="clean" size="xs">
              {backendOnline ? 'ONLINE' : 'DEGRADED'}
            </Badge>
          </div>
          <p className="text-[11px] text-slate-400 leading-tight">
            FastAPI, MobSF & Deterministic Rule Engine active.
          </p>
          <a
            href="/downloads/SentinelMobile-v1.0.0.apk"
            download="SentinelMobile-v1.0.0.apk"
            className="mt-1 flex items-center justify-center gap-1.5 w-full py-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold transition"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Get Android APK (v1.0.0)</span>
          </a>
        </div>

        {/* User Identity Footer */}
        <div className="p-4 border-t border-white/5 bg-[#0a0a0f]/40 flex items-center justify-between gap-2">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-500 to-violet-600 flex items-center justify-center font-bold text-xs text-white flex-shrink-0">
              {initials}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-white truncate">{displayName}</p>
              <p className="meta-technical text-[9px] text-slate-400 truncate">
                {isAuthenticated ? `${displayRole} • JWT` : 'Demo Session'}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-1 flex-shrink-0">
            <NavLink
              to="/"
              title="Return to Public Landing Page"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition"
            >
              <Home className="w-4 h-4" />
            </NavLink>
            <button
              onClick={handleAuthAction}
              title={isAuthenticated ? 'Sign Out' : 'Sign In with Backend JWT'}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-white/5 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main App Workspace */}
      <div className="flex-1 flex flex-col min-w-0 z-10">
        {/* Top Header Bar */}
        <header className="h-16 border-b border-white/5 px-8 flex items-center justify-between bg-[#14141d]/50 backdrop-blur-md">
          {/* Breadcrumb / Title Indicator */}
          <div className="flex items-center space-x-3 text-xs whitespace-nowrap overflow-hidden">
            <span className="text-slate-500 font-mono">SENTINEL</span>
            <span className="text-slate-700">/</span>
            <span className="meta-technical text-slate-400 font-semibold truncate">
              {location.pathname
                .replace(/^\/app\/?/, '')
                .split('/')
                .filter(Boolean)
                .map((seg) => (seg.length > 20 ? `${seg.slice(0, 8)}...` : seg))
                .join(' / ')
                .toUpperCase() || 'OVERVIEW'}
            </span>
          </div>

          {/* Action Row */}
          <div className="flex items-center space-x-4 flex-shrink-0 whitespace-nowrap">
            <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full border border-white/5 bg-[#0a0a0f]/60 text-xs text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Target Fleet: Protected</span>
            </div>

            <Button
              variant="cta"
              size="sm"
              className="whitespace-nowrap"
              onClick={() => navigate('/app/upload')}
              icon={<UploadCloud className="w-4 h-4" />}
            >
              Analyze Application
            </Button>
          </div>
        </header>

        {/* Dynamic Route View Content */}
        <main className="flex-1 p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
