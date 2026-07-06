import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { LoadingPage, LoadingSpinner } from '../components/ui/Loading';
import { ErrorState, EmptyState } from '../components/ui/EmptyState';
import { ResourceTypeBadge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import { GitBranch, Plus, Trash2, DollarSign, BookOpen, Users, ArrowRight, Filter } from 'lucide-react';

const RESOURCE_COLORS = {
  capital: { fill: '#10b981', stroke: '#059669', text: 'text-emerald-700', bg: 'bg-emerald-50' },
  knowledge: { fill: '#3b82f6', stroke: '#2563eb', text: 'text-blue-700', bg: 'bg-blue-50' },
  talent: { fill: '#8b5cf6', stroke: '#7c3aed', text: 'text-purple-700', bg: 'bg-purple-50' },
};

const RESOURCE_ICONS = { capital: DollarSign, knowledge: BookOpen, talent: Users };

function SankeyDiagram({ flows, companies }) {
  if (!flows.length || !companies.length) return null;

  const companyMap = {};
  companies.forEach(c => { companyMap[c.id] = c; });

  const byType = { capital: [], knowledge: [], talent: [] };
  flows.forEach(f => { if (byType[f.resourceType]) byType[f.resourceType].push(f); });

  const W = 600, H = 400;
  const leftX = 60, rightX = 540, barW = 8;

  const sources = [...new Set(flows.map(f => f.fromEntityId))];
  const targets = [...new Set(flows.map(f => f.toEntityId))];
  const allNodes = [...new Set([...sources, ...targets])];

  const srcMap = {}, tgtMap = {};
  sources.forEach((id, i) => { srcMap[id] = { y: 40 + i * ((H - 80) / Math.max(sources.length - 1, 1)), id }; });
  targets.forEach((id, i) => { tgtMap[id] = { y: 40 + i * ((H - 80) / Math.max(targets.length - 1, 1)), id }; });

  const paths = flows.map(f => {
    const src = srcMap[f.fromEntityId];
    const tgt = tgtMap[f.toEntityId];
    if (!src || !tgt) return null;
    const x1 = leftX + barW;
    const x2 = rightX;
    const y1 = src.y, y2 = tgt.y;
    const cx = (x1 + x2) / 2;
    const color = RESOURCE_COLORS[f.resourceType] || RESOURCE_COLORS.capital;
    return { path: `M${x1},${y1} C${cx},${y1} ${cx},${y2} ${x2},${y2}`, color: color.fill, f };
  }).filter(Boolean);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: 400 }}>
      {paths.map((p, i) => (
        <path
          key={i}
          d={p.path}
          fill="none"
          stroke={p.color}
          strokeWidth="2"
          strokeOpacity="0.5"
        />
      ))}
      {Object.entries(srcMap).map(([id, node]) => {
        const c = companyMap[id];
        if (!c) return null;
        return (
          <g key={`src-${id}`}>
            <rect x={leftX} y={node.y - 4} width={barW} height={8} rx={2} fill="#6b7280" />
            <text x={leftX - 6} y={node.y + 4} textAnchor="end" fontSize={10} fill="#374151" className="font-sans">
              {c.name.length > 16 ? c.name.slice(0, 14) + '…' : c.name}
            </text>
          </g>
        );
      })}
      {Object.entries(tgtMap).map(([id, node]) => {
        const c = companyMap[id];
        if (!c) return null;
        return (
          <g key={`tgt-${id}`}>
            <rect x={rightX} y={node.y - 4} width={barW} height={8} rx={2} fill="#6b7280" />
            <text x={rightX + barW + 6} y={node.y + 4} fontSize={10} fill="#374151" className="font-sans">
              {c.name.length > 16 ? c.name.slice(0, 14) + '…' : c.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function FlowRow({ flow, onDelete }) {
  const Icon = RESOURCE_ICONS[flow.resourceType] || GitBranch;
  const colors = RESOURCE_COLORS[flow.resourceType] || RESOURCE_COLORS.capital;
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors group">
      <div className={`w-8 h-8 rounded-lg ${colors.bg} flex items-center justify-center shrink-0`}>
        <Icon className={`w-4 h-4 ${colors.text}`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-900 truncate">{flow.fromName}</span>
          <ArrowRight className="w-3 h-3 text-gray-400 shrink-0" />
          <span className="text-sm font-medium text-gray-900 truncate">{flow.toName}</span>
        </div>
        {flow.note && <p className="text-xs text-gray-400 mt-0.5 truncate">{flow.note}</p>}
        {flow.amount > 0 && (
          <p className="text-xs text-emerald-600 mt-0.5">${(flow.amount / 1e6).toFixed(1)}M</p>
        )}
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <ResourceTypeBadge type={flow.resourceType} />
        <button
          onClick={() => onDelete(flow.id)}
          className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all rounded"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export default function SeedingPage() {
  const [flows, setFlows] = useState(null);
  const [companies, setCompanies] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterType, setFilterType] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ fromEntityId: '', toEntityId: '', resourceType: 'capital', amount: '', note: '' });
  const [formErrors, setFormErrors] = useState({});
  const { addToast } = useToast();

  useEffect(() => {
    Promise.all([api.get('/seeding/flows'), api.get('/portfolio')])
      .then(([f, p]) => { setFlows(f.data); setCompanies(p.data); })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const validate = () => {
    const errors = {};
    if (!form.fromEntityId) errors.fromEntityId = 'Required';
    if (!form.toEntityId) errors.toEntityId = 'Required';
    if (form.fromEntityId && form.toEntityId && form.fromEntityId === form.toEntityId) errors.toEntityId = 'Cannot be same as source';
    if (!form.resourceType) errors.resourceType = 'Required';
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length) { setFormErrors(errors); return; }
    setSubmitting(true);
    try {
      const r = await api.post('/seeding/flows', {
        fromEntityId: Number(form.fromEntityId),
        toEntityId: Number(form.toEntityId),
        resourceType: form.resourceType,
        amount: form.amount ? Number(form.amount) : 0,
        note: form.note || undefined,
      });
      setFlows(prev => [r.data, ...prev]);
      setShowAdd(false);
      setForm({ fromEntityId: '', toEntityId: '', resourceType: 'capital', amount: '', note: '' });
      setFormErrors({});
      addToast('Flow added successfully', 'success');
    } catch (err) {
      addToast(err.message || 'Failed to add flow', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/seeding/flows/${id}`);
      setFlows(prev => prev.filter(f => f.id !== id));
      addToast('Flow removed', 'info');
    } catch (err) {
      addToast('Failed to remove flow', 'error');
    }
  };

  if (loading) return <LoadingPage />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  const filtered = filterType ? flows.filter(f => f.resourceType === filterType) : flows;
  const capitalTotal = flows.filter(f => f.resourceType === 'capital').reduce((s, f) => s + f.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Seeding Flow Visualizer</h1>
          <p className="text-sm text-gray-500 mt-1">Capital, knowledge, and talent moving across the ecosystem</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary gap-2">
          <Plus className="w-4 h-4" /> Add Flow
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {['capital', 'knowledge', 'talent'].map(type => {
          const count = flows.filter(f => f.resourceType === type).length;
          const Icon = RESOURCE_ICONS[type];
          const colors = RESOURCE_COLORS[type];
          return (
            <div key={type} className={`card card-body cursor-pointer border-2 transition-all ${filterType === type ? 'border-gray-400' : 'border-transparent hover:border-gray-200'}`}
              onClick={() => setFilterType(filterType === type ? '' : type)}>
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg ${colors.bg} flex items-center justify-center`}>
                  <Icon className={`w-4 h-4 ${colors.text}`} />
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-900">{count}</p>
                  <p className="text-xs text-gray-500 capitalize">{type} flows</p>
                </div>
              </div>
              {type === 'capital' && capitalTotal > 0 && (
                <p className="text-xs text-emerald-600 mt-2">${(capitalTotal / 1e6).toFixed(1)}M total</p>
              )}
            </div>
          );
        })}
      </div>

      <div className="card card-body">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">Flow Map</h2>
          <div className="flex gap-2">
            {['capital', 'knowledge', 'talent'].map(t => (
              <div key={t} className="flex items-center gap-1.5">
                <div className="w-3 h-1.5 rounded-full" style={{ background: RESOURCE_COLORS[t].fill }} />
                <span className="text-xs text-gray-500 capitalize">{t}</span>
              </div>
            ))}
          </div>
        </div>
        {flows.length === 0 ? (
          <EmptyState icon={GitBranch} title="No flows recorded" message="Add resource flows to visualize ecosystem connections" />
        ) : (
          <div className="overflow-x-auto">
            <SankeyDiagram flows={filtered.length ? filtered : flows} companies={companies} />
          </div>
        )}
      </div>

      <div className="card card-body">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">All Flows</h2>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select className="input-field py-1.5 text-xs" value={filterType} onChange={e => setFilterType(e.target.value)}>
              <option value="">All types</option>
              <option value="capital">Capital</option>
              <option value="knowledge">Knowledge</option>
              <option value="talent">Talent</option>
            </select>
          </div>
        </div>
        {filtered.length === 0 ? (
          <EmptyState icon={GitBranch} title="No flows match filter" />
        ) : (
          <div className="space-y-2">
            {filtered.map(f => <FlowRow key={f.id} flow={f} onDelete={handleDelete} />)}
          </div>
        )}
      </div>

      <Modal open={showAdd} onClose={() => { setShowAdd(false); setFormErrors({}); }} title="Add Resource Flow">
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Source Entity *</label>
            <select
              className={`input-field ${formErrors.fromEntityId ? 'border-red-300' : ''}`}
              value={form.fromEntityId}
              onChange={e => setForm(p => ({ ...p, fromEntityId: e.target.value }))}
            >
              <option value="">Select source...</option>
              {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {formErrors.fromEntityId && <p className="text-xs text-red-600 mt-1">{formErrors.fromEntityId}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Target Entity *</label>
            <select
              className={`input-field ${formErrors.toEntityId ? 'border-red-300' : ''}`}
              value={form.toEntityId}
              onChange={e => setForm(p => ({ ...p, toEntityId: e.target.value }))}
            >
              <option value="">Select target...</option>
              {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {formErrors.toEntityId && <p className="text-xs text-red-600 mt-1">{formErrors.toEntityId}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Resource Type *</label>
            <select
              className="input-field"
              value={form.resourceType}
              onChange={e => setForm(p => ({ ...p, resourceType: e.target.value }))}
            >
              <option value="capital">Capital</option>
              <option value="knowledge">Knowledge</option>
              <option value="talent">Talent</option>
            </select>
          </div>

          {form.resourceType === 'capital' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount ($)</label>
              <input
                type="number"
                className="input-field"
                placeholder="e.g. 5000000"
                value={form.amount}
                onChange={e => setForm(p => ({ ...p, amount: e.target.value }))}
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Note</label>
            <input
              type="text"
              className="input-field"
              placeholder="Describe this flow..."
              value={form.note}
              onChange={e => setForm(p => ({ ...p, note: e.target.value }))}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => { setShowAdd(false); setFormErrors({}); }} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary flex-1 gap-2">
              {submitting ? <LoadingSpinner size="sm" /> : <Plus className="w-4 h-4" />}
              Add Flow
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
