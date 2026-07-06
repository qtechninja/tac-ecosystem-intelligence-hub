import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Zap, GitBranch, Building2, Lightbulb, MessageSquare } from 'lucide-react';

const NAV_LINKS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/activation', label: 'Activation', icon: Zap },
  { to: '/seeding', label: 'Seeding', icon: GitBranch },
  { to: '/portfolio', label: 'Portfolio', icon: Building2 },
  { to: '/insights', label: 'Insights', icon: Lightbulb },
  { to: '/chat', label: 'AI Chat', icon: MessageSquare },
];

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <div>
                <span className="text-base font-bold text-gray-900">TAC Ecosystem</span>
                <span className="hidden sm:inline text-base font-bold text-primary-600"> Intelligence Hub</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {NAV_LINKS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
                      isActive
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden md:inline">{label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
