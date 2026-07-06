import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { LoadingPage } from '../components/ui/Loading';
import { ErrorState, EmptyState } from '../components/ui/EmptyState';
import { CategoryBadge, StatusBadge } from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';
import { Lightbulb, Check, X, AlertTriangle, TrendingUp, Eye, Target, Filter } from 'lucide-react';

const CATEGORY_ICONS = {
  'blind-spot': AlertTriangle,
  'redundancy': Eye,
  'opportunity': TrendingUp,
  'underserved': Target,
  'concentration': AlertTriangle,
  'redirect': TrendingUp,
};

const CATEGORY_ACCENT = {
  'blind-spot': 'border-l-red-400',
  'redundancy': 'border-l-amber-400',
  'opportunity': 'border-l-emerald-400',
  'underserved': 'border-l-purple-400',
  'concentration': 'border-l-amber-400',
  'redirect': 'border-l-teal-400',
};

function InsightCard({ insight, onAction, onDismiss }) {
  const Icon = CATEGORY_ICONS[insight.category] || Lightbulb;
  const accent = CATEGORY_ACCENT[insight.category] || 'border-l-gray-300';
  const isNew = insight.status === 'new';

  return (
    <div className={`card overflow-hidden border-l-4 ${accent} ${!isNew ? 'opacity-70' : ''}`}>
      <div className="card-body">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0">
            <Icon className="w-4 h-4 text-gray-500" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center flex-wrap gap-2 mb-2">
              <CategoryBadge category={insight.category} />
              <span className="text-xs text-gray-400 uppercase font-medium">{insight.agentType}</span>
              <StatusBadge status={insight.status} />
              <span className="text-xs text-gray-400 ml-auto">
                {new Date(insight.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            </div>
            <h3 className="text-sm font-semibold text-gray-900 mb-1.5">{insight.title}</h3>
            <p className="text-sm text-gray-600 leading-relaxed">{insight.body}</p>
          </div>
        </div>

        {isNew && (
          <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
            <button
              onClick={() => onAction(insight.id)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
            >
              <Check className="w-3.5 h-3.5" /> Mark Actioned
            </button>
            <button
              onClick={() => onDismiss(insight.id)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-3.5 h-3.5" /> Dismiss
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function InsightsPage() {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [agentFilter, setAgentFilter] = useState('');
  const { addToast } = useToast();

  useEffect(() => {
    api.get('/insights')
      .then(r => setInsights(r.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id, status) => {
    try {
      const r = await api.patch(`/insights/${id}`, { status });
      setInsights(prev => prev.map(i => i.id === id ? r.data : i));
      addToast(`Insight ${status === 'actioned' ? 'marked as actioned' : 'dismissed'}`, 'success');
    } catch (err) {
      addToast('Failed to update insight', 'error');
    }
  };

  if (loading) return <LoadingPage />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  const categories = [...new Set(insights.map(i => i.category))].sort();
  const agents = [...new Set(insights.map(i => i.agentType))].sort();

  const filtered = insights.filter(i => {
    if (statusFilter && i.status !== statusFilter) return false;
    if (categoryFilter && i.category !== categoryFilter) return false;
    if (agentFilter && i.agentType !== agentFilter) return false;
    return true;
  });

  const newCount = insights.filter(i => i.status === 'new').length;
  const actionedCount = insights.filter(i => i.status === 'actioned').length;
  const dismissedCount = insights.filter(i => i.status === 'dismissed').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Insight Feed</h1>
        <p className="text-sm text-gray-500 mt-1">Persistent log of AI-generated ecosystem observations</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'New', count: newCount, color: 'text-primary-600 bg-primary-50', filter: 'new' },
          { label: 'Actioned', count: actionedCount, color: 'text-emerald-600 bg-emerald-50', filter: 'actioned' },
          { label: 'Dismissed', count: dismissedCount, color: 'text-gray-600 bg-gray-50', filter: 'dismissed' },
        ].map(({ label, count, color, filter }) => (
          <button
            key={label}
            onClick={() => setStatusFilter(statusFilter === filter ? '' : filter)}
            className={`card card-body text-left transition-all ${statusFilter === filter ? 'ring-2 ring-primary-300' : 'hover:shadow-md'}`}
          >
            <p className={`text-2xl font-bold ${color.split(' ')[0]}`}>{count}</p>
            <p className="text-sm text-gray-500 mt-0.5">{label}</p>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Filter className="w-4 h-4" />
        </div>
        <select className="input-field w-auto text-sm py-1.5" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          <option value="new">New</option>
          <option value="actioned">Actioned</option>
          <option value="dismissed">Dismissed</option>
        </select>
        <select className="input-field w-auto text-sm py-1.5" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
          <option value="">All categories</option>
          {categories.map(c => <option key={c} value={c}>{c.replace(/-/g, ' ')}</option>)}
        </select>
        <select className="input-field w-auto text-sm py-1.5" value={agentFilter} onChange={e => setAgentFilter(e.target.value)}>
          <option value="">All agents</option>
          {agents.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
        {(statusFilter || categoryFilter || agentFilter) && (
          <button
            onClick={() => { setStatusFilter(''); setCategoryFilter(''); setAgentFilter(''); }}
            className="btn-secondary py-1.5 text-sm gap-1"
          >
            <X className="w-3.5 h-3.5" /> Clear
          </button>
        )}
        <span className="ml-auto text-sm text-gray-400">{filtered.length} of {insights.length} insights</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Lightbulb}
          title="No insights match your filters"
          message="Try clearing filters or run the Activation Agent to generate new insights"
          action={statusFilter || categoryFilter || agentFilter ? {
            label: 'Clear filters',
            onClick: () => { setStatusFilter(''); setCategoryFilter(''); setAgentFilter(''); }
          } : undefined}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map(ins => (
            <InsightCard
              key={ins.id}
              insight={ins}
              onAction={(id) => updateStatus(id, 'actioned')}
              onDismiss={(id) => updateStatus(id, 'dismissed')}
            />
          ))}
        </div>
      )}
    </div>
  );
}
