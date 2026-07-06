import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { LoadingCards } from '../components/ui/Loading';
import { ErrorState, EmptyState } from '../components/ui/EmptyState';
import { StageBadge, StatusBadge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import { Building2, Search, DollarSign, TrendingUp, Heart, ChevronRight, X, Plus } from 'lucide-react';

function HealthScore({ score }) {
  const color = score >= 80 ? 'text-emerald-600' : score >= 60 ? 'text-amber-600' : 'text-red-600';
  const bg = score >= 80 ? 'bg-emerald-50' : score >= 60 ? 'bg-amber-50' : 'bg-red-50';
  const bar = score >= 80 ? 'bg-emerald-500' : score >= 60 ? 'bg-amber-500' : 'bg-red-500';
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${bg}`}>
      <div className="flex-1 h-1.5 bg-white/60 rounded-full overflow-hidden">
        <div className={`h-full ${bar} rounded-full`} style={{ width: `${score}%` }} />
      </div>
      <span className={`text-xs font-bold ${color}`}>{score}</span>
    </div>
  );
}

function CompanyCard({ company, onClick }) {
  return (
    <div
      onClick={() => onClick(company)}
      className="card card-body cursor-pointer hover:shadow-md hover:border-primary-200 transition-all group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
            <Building2 className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">{company.name}</h3>
            <p className="text-xs text-gray-500">{company.sector}</p>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-primary-400 transition-colors mt-1" />
      </div>

      <HealthScore score={company.healthScore} />

      <div className="flex items-center justify-between mt-3">
        <StageBadge stage={company.stage} />
        <StatusBadge status={company.status} />
      </div>

      <div className="flex items-center gap-1 mt-3 pt-3 border-t border-gray-100">
        <DollarSign className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-xs text-gray-500">${(company.capitalDeployed / 1e6).toFixed(1)}M deployed</span>
      </div>

      {company.missionTags?.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {company.missionTags.slice(0, 3).map(tag => (
            <span key={tag} className="text-xs px-2 py-0.5 bg-gray-50 text-gray-500 rounded-full border border-gray-100">
              {tag.replace(/-/g, ' ')}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function KpiRow({ label, value }) {
  return (
    <div className="flex justify-between py-2 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-900">{value}</span>
    </div>
  );
}

function CompanyModal({ company, onClose }) {
  if (!company) return null;
  const kpis = company.kpis || {};

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center">
          <Building2 className="w-6 h-6 text-primary-600" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-gray-900">{company.name}</h3>
            <StageBadge stage={company.stage} />
            <StatusBadge status={company.status} />
          </div>
          <p className="text-sm text-gray-500">{company.sector}</p>
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">Health Score</p>
        <HealthScore score={company.healthScore} />
      </div>

      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">Key Performance Indicators</p>
        <div className="bg-gray-50 rounded-xl p-4">
          {Object.keys(kpis).length === 0 ? (
            <p className="text-sm text-gray-400">No KPIs recorded</p>
          ) : Object.entries(kpis).map(([k, v]) => (
            <KpiRow
              key={k}
              label={k.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              value={typeof v === 'number' && v > 10000 ? `$${(v/1e6).toFixed(1)}M` : String(v)}
            />
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">Capital Deployed</p>
        <p className="text-2xl font-bold text-gray-900">${(company.capitalDeployed / 1e6).toFixed(1)}M</p>
      </div>

      {company.missionTags?.length > 0 && (
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Mission Alignment</p>
          <div className="flex flex-wrap gap-2">
            {company.missionTags.map(tag => (
              <span key={tag} className="text-sm px-3 py-1 bg-primary-50 text-primary-700 rounded-full border border-primary-100">
                {tag.replace(/-/g, ' ')}
              </span>
            ))}
          </div>
        </div>
      )}

      {company.reflections?.length > 0 && (
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Founder Reflections</p>
          <div className="space-y-3">
            {company.reflections.map(r => (
              <div key={r.id} className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                <p className="text-sm text-gray-700 italic">"{r.content}"</p>
                <p className="text-xs text-amber-600 mt-2 capitalize">{r.source.replace(/-/g, ' ')}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function PortfolioPage() {
  const [companies, setCompanies] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [sectorFilter, setSectorFilter] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    api.get('/portfolio')
      .then(r => setCompanies(r.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSelect = async (company) => {
    setDetailLoading(true);
    setSelected(company);
    try {
      const r = await api.get(`/portfolio/${company.id}`);
      setSelected(r.data);
    } catch {
      addToast('Could not load company details', 'error');
    } finally {
      setDetailLoading(false);
    }
  };

  if (loading) return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Portfolio</h1>
        <p className="text-sm text-gray-500 mt-1">All funds and companies in the ecosystem</p>
      </div>
      <LoadingCards count={6} />
    </div>
  );
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  const sectors = [...new Set(companies.map(c => c.sector))].sort();
  const stages = [...new Set(companies.map(c => c.stage))].sort();

  const filtered = companies.filter(c => {
    const q = search.toLowerCase();
    if (q && !c.name.toLowerCase().includes(q) && !c.sector.toLowerCase().includes(q)) return false;
    if (sectorFilter && c.sector !== sectorFilter) return false;
    if (stageFilter && c.stage !== stageFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Portfolio</h1>
          <p className="text-sm text-gray-500 mt-1">{companies.length} entities across the ecosystem</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="input-field pl-9"
            placeholder="Search companies..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="input-field w-auto" value={sectorFilter} onChange={e => setSectorFilter(e.target.value)}>
          <option value="">All sectors</option>
          {sectors.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="input-field w-auto" value={stageFilter} onChange={e => setStageFilter(e.target.value)}>
          <option value="">All stages</option>
          {stages.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        {(search || sectorFilter || stageFilter) && (
          <button onClick={() => { setSearch(''); setSectorFilter(''); setStageFilter(''); }} className="btn-secondary gap-1">
            <X className="w-4 h-4" /> Clear
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Building2} title="No companies found" message="Try adjusting your search or filters" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(c => (
            <CompanyCard key={c.id} company={c} onClick={handleSelect} />
          ))}
        </div>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Company Details" size="lg">
        {detailLoading ? (
          <div className="p-6 space-y-3 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4" />
            <div className="h-3 bg-gray-200 rounded w-1/2" />
          </div>
        ) : (
          <CompanyModal company={selected} onClose={() => setSelected(null)} />
        )}
      </Modal>
    </div>
  );
}
