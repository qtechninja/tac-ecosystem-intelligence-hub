import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { LoadingPage } from '../components/ui/Loading';
import { ErrorState } from '../components/ui/EmptyState';
import { StatusBadge, StageBadge } from '../components/ui/Badge';
import { TrendingUp, Building2, Zap, Lightbulb, GitBranch, DollarSign, Activity, AlertTriangle } from 'lucide-react';

function StatCard({ icon: Icon, label, value, sub, color = 'primary' }) {
  const colors = {
    primary: 'bg-primary-50 text-primary-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
    purple: 'bg-purple-50 text-purple-600',
  };
  return (
    <div className="card card-body">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg ${colors[color]} flex items-center justify-center`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm font-medium text-gray-600 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

function HealthBar({ score }) {
  const color = score >= 80 ? 'bg-emerald-500' : score >= 60 ? 'bg-amber-500' : 'bg-red-500';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${score}%` }} />
      </div>
      <span className="text-xs font-medium text-gray-600 w-6 text-right">{score}</span>
    </div>
  );
}

function SectorBar({ sector, count, total, color }) {
  const pct = Math.round((count / total) * 100);
  const colors = {
    ClimateTech: 'bg-emerald-500',
    EdTech: 'bg-primary-500',
    HealthTech: 'bg-rose-500',
    'Impact Investing': 'bg-purple-500',
    AgriTech: 'bg-amber-500',
    default: 'bg-gray-400',
  };
  const bar = colors[sector] || colors.default;
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-gray-600 w-32 shrink-0">{sector}</span>
      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full ${bar} rounded-full`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-sm font-medium text-gray-700 w-16 text-right">{count} ({pct}%)</span>
    </div>
  );
}

export default function DashboardPage() {
  const [companies, setCompanies] = useState(null);
  const [insights, setInsights] = useState(null);
  const [flows, setFlows] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/portfolio'),
      api.get('/insights'),
      api.get('/seeding/flows'),
    ])
      .then(([p, i, f]) => {
        setCompanies(p.data);
        setInsights(i.data);
        setFlows(f.data);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingPage />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  const totalCapital = companies.reduce((s, c) => s + c.capitalDeployed, 0);
  const avgHealth = Math.round(companies.reduce((s, c) => s + c.healthScore, 0) / companies.length);
  const watchCount = companies.filter(c => c.status === 'watch').length;
  const newInsights = insights.filter(i => i.status === 'new').length;

  const bySector = {};
  companies.forEach(c => { bySector[c.sector] = (bySector[c.sector] || 0) + 1; });
  const sectorEntries = Object.entries(bySector).sort((a, b) => b[1] - a[1]);

  const topCompanies = [...companies].sort((a, b) => b.healthScore - a.healthScore).slice(0, 5);
  const recentInsights = insights.filter(i => i.status === 'new').slice(0, 4);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Ecosystem Overview</h1>
        <p className="text-sm text-gray-500 mt-1">Live intelligence across your Fund of Funds portfolio</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard icon={Building2} label="Portfolio Entities" value={companies.length} sub="funds + companies" color="primary" />
        <StatCard icon={DollarSign} label="Capital Deployed" value={`$${(totalCapital/1e6).toFixed(0)}M`} sub="across ecosystem" color="emerald" />
        <StatCard icon={Activity} label="Avg Health Score" value={`${avgHealth}/100`} sub="portfolio-wide" color="primary" />
        <StatCard icon={AlertTriangle} label="Watch Status" value={watchCount} sub="need attention" color="amber" />
        <StatCard icon={Lightbulb} label="New Insights" value={newInsights} sub="unactioned" color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card card-body lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-gray-900">Top Performers</h2>
            <Link to="/portfolio" className="text-sm text-primary-600 hover:text-primary-700 font-medium">View all</Link>
          </div>
          <div className="space-y-4">
            {topCompanies.map(c => (
              <div key={c.id} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4 text-gray-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-medium text-gray-900 truncate">{c.name}</span>
                    <StageBadge stage={c.stage} />
                  </div>
                  <HealthBar score={c.healthScore} />
                </div>
                <span className="text-xs text-gray-400 shrink-0">{c.sector}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card card-body">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-gray-900">Sector Mix</h2>
          </div>
          <div className="space-y-3">
            {sectorEntries.map(([sector, count]) => (
              <SectorBar key={sector} sector={sector} count={count} total={companies.length} />
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card card-body">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-gray-900">Recent Insights</h2>
            <Link to="/insights" className="text-sm text-primary-600 hover:text-primary-700 font-medium">View all</Link>
          </div>
          <div className="space-y-3">
            {recentInsights.length === 0 ? (
              <p className="text-sm text-gray-500">No new insights</p>
            ) : recentInsights.map(ins => (
              <div key={ins.id} className="flex gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className="w-2 h-2 rounded-full bg-primary-500 mt-1.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{ins.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{ins.body}</p>
                  <span className="text-xs text-primary-600 mt-1 inline-block">{ins.category.replace(/-/g, ' ')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card card-body">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-gray-900">Resource Flows</h2>
            <Link to="/seeding" className="text-sm text-primary-600 hover:text-primary-700 font-medium">View map</Link>
          </div>
          <div className="space-y-3">
            {flows.slice(0, 5).map(flow => (
              <div key={flow.id} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100">
                <div className={`w-2 h-2 rounded-full shrink-0 ${flow.resourceType === 'capital' ? 'bg-emerald-500' : flow.resourceType === 'knowledge' ? 'bg-primary-500' : 'bg-purple-500'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 truncate">
                    <span className="font-medium text-gray-700">{flow.fromName}</span>
                    <span className="mx-1">→</span>
                    <span className="font-medium text-gray-700">{flow.toName}</span>
                  </p>
                  <p className="text-xs text-gray-400">{flow.note}</p>
                </div>
                <span className={`text-xs font-medium capitalize ${flow.resourceType === 'capital' ? 'text-emerald-600' : flow.resourceType === 'knowledge' ? 'text-primary-600' : 'text-purple-600'}`}>
                  {flow.resourceType}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link to="/activation" className="card card-body group hover:border-primary-200 hover:shadow-md transition-all cursor-pointer">
          <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center mb-3 group-hover:bg-primary-100 transition-colors">
            <Zap className="w-5 h-5 text-primary-600" />
          </div>
          <h3 className="text-sm font-semibold text-gray-900">Run Activation Analysis</h3>
          <p className="text-xs text-gray-500 mt-1">Surface blind spots and opportunities across portfolio companies</p>
        </Link>
        <Link to="/seeding" className="card card-body group hover:border-primary-200 hover:shadow-md transition-all cursor-pointer">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center mb-3 group-hover:bg-emerald-100 transition-colors">
            <GitBranch className="w-5 h-5 text-emerald-600" />
          </div>
          <h3 className="text-sm font-semibold text-gray-900">Explore Seeding Flows</h3>
          <p className="text-xs text-gray-500 mt-1">Visualize capital, knowledge, and talent flows across the ecosystem</p>
        </Link>
        <Link to="/chat" className="card card-body group hover:border-primary-200 hover:shadow-md transition-all cursor-pointer">
          <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center mb-3 group-hover:bg-purple-100 transition-colors">
            <TrendingUp className="w-5 h-5 text-purple-600" />
          </div>
          <h3 className="text-sm font-semibold text-gray-900">Ask the AI</h3>
          <p className="text-xs text-gray-500 mt-1">Ask natural-language questions about portfolio composition and trends</p>
        </Link>
      </div>
    </div>
  );
}
