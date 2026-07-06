import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { LoadingPage, LoadingSpinner } from '../components/ui/Loading';
import { ErrorState, EmptyState } from '../components/ui/EmptyState';
import { CategoryBadge } from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';
import { Zap, ChevronDown, Building2, Lightbulb, Target, AlertTriangle, TrendingUp, Eye } from 'lucide-react';

const CATEGORY_ICONS = {
  'blind-spot': AlertTriangle,
  'redundancy': Eye,
  'opportunity': TrendingUp,
  'underserved': Target,
  'concentration': AlertTriangle,
};

const CATEGORY_COLORS = {
  'blind-spot': 'border-red-200 bg-red-50',
  'redundancy': 'border-amber-200 bg-amber-50',
  'opportunity': 'border-emerald-200 bg-emerald-50',
  'underserved': 'border-purple-200 bg-purple-50',
  'concentration': 'border-amber-200 bg-amber-50',
};

function InsightCard({ insight }) {
  const Icon = CATEGORY_ICONS[insight.category] || Lightbulb;
  const border = CATEGORY_COLORS[insight.category] || 'border-gray-200 bg-gray-50';
  return (
    <div className={`rounded-xl border p-5 ${border}`}>
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/80 flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4 text-gray-600" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <CategoryBadge category={insight.category} />
          </div>
          <h3 className="text-sm font-semibold text-gray-900 mb-1">{insight.title}</h3>
          <p className="text-sm text-gray-600 leading-relaxed">{insight.body}</p>
        </div>
      </div>
    </div>
  );
}

function CompanyCheckbox({ company, checked, onChange }) {
  return (
    <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${checked ? 'border-primary-300 bg-primary-50' : 'border-gray-200 bg-white hover:border-gray-300'}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="mt-0.5 w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
      />
      <div>
        <p className="text-sm font-medium text-gray-900">{company.name}</p>
        <p className="text-xs text-gray-500">{company.sector} · {company.stage}</p>
      </div>
      <div className={`ml-auto w-2 h-2 rounded-full mt-1.5 ${company.healthScore >= 80 ? 'bg-emerald-400' : company.healthScore >= 60 ? 'bg-amber-400' : 'bg-red-400'}`} />
    </label>
  );
}

export default function ActivationPage() {
  const [companies, setCompanies] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [reflection, setReflection] = useState('');
  const [analysisType, setAnalysisType] = useState('full');
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const { addToast } = useToast();

  useEffect(() => {
    api.get('/portfolio')
      .then(r => {
        setCompanies(r.data);
        setSelectedIds(r.data.slice(0, 4).map(c => c.id));
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const toggleCompany = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const selectAll = () => setSelectedIds(companies.map(c => c.id));
  const clearAll = () => setSelectedIds([]);

  const handleAnalyze = async () => {
    if (selectedIds.length === 0) {
      addToast('Select at least one company to analyze', 'error');
      return;
    }
    setAnalyzing(true);
    setResults(null);
    try {
      const r = await api.post('/activation/analyze', {
        companyIds: selectedIds,
        reflectionText: reflection,
        analysisType,
      });
      setResults(r.data);
      addToast(`Analysis complete — ${r.data.insights.length} insights generated`, 'success');
    } catch (err) {
      addToast(err.message || 'Analysis failed', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) return <LoadingPage />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Activation Agent</h1>
        <p className="text-sm text-gray-500 mt-1">AI-powered analysis to surface blind spots, redundancies, and underserved areas in your portfolio</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="card card-body">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-900">Select Companies</h2>
              <div className="flex gap-2">
                <button onClick={selectAll} className="text-xs text-primary-600 hover:text-primary-700">All</button>
                <span className="text-gray-300">|</span>
                <button onClick={clearAll} className="text-xs text-gray-500 hover:text-gray-700">None</button>
              </div>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {companies.map(c => (
                <CompanyCheckbox
                  key={c.id}
                  company={c}
                  checked={selectedIds.includes(c.id)}
                  onChange={() => toggleCompany(c.id)}
                />
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-3">{selectedIds.length} of {companies.length} selected</p>
          </div>

          <div className="card card-body space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Analysis Type</label>
              <select className="input-field" value={analysisType} onChange={e => setAnalysisType(e.target.value)}>
                <option value="full">Full Ecosystem Analysis</option>
                <option value="blind-spots">Blind Spots Only</option>
                <option value="opportunities">Opportunities Only</option>
                <option value="risks">Risk Assessment</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Founder Reflections (optional)</label>
              <textarea
                className="input-field resize-none"
                rows={4}
                placeholder="Paste founder updates, board memos, or any qualitative context here..."
                value={reflection}
                onChange={e => setReflection(e.target.value)}
              />
              <p className="text-xs text-gray-400 mt-1">This context will be factored into the AI analysis</p>
            </div>
            <button
              onClick={handleAnalyze}
              disabled={analyzing || selectedIds.length === 0}
              className="btn-primary w-full gap-2"
            >
              {analyzing ? (
                <>
                  <LoadingSpinner size="sm" />
                  Analyzing ecosystem...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  Run Activation Analysis
                </>
              )}
            </button>
          </div>
        </div>

        <div className="lg:col-span-3">
          {!results && !analyzing && (
            <div className="card card-body h-full flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-primary-50 flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-8 h-8 text-primary-500" />
                </div>
                <h3 className="text-base font-semibold text-gray-900 mb-2">Ready to analyze</h3>
                <p className="text-sm text-gray-500 max-w-xs">Select portfolio companies on the left and run the activation agent to surface ecosystem intelligence.</p>
              </div>
            </div>
          )}

          {analyzing && (
            <div className="card card-body h-full flex items-center justify-center min-h-[400px]">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-primary-50 flex items-center justify-center mx-auto animate-pulse">
                  <Zap className="w-8 h-8 text-primary-500" />
                </div>
                <p className="text-sm font-medium text-gray-700">Analyzing {selectedIds.length} companies...</p>
                <p className="text-xs text-gray-400">Identifying blind spots, redundancies, and opportunities</p>
              </div>
            </div>
          )}

          {results && (
            <div className="space-y-4">
              <div className="card card-body bg-primary-50 border-primary-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center">
                    <Zap className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-primary-900">Analysis Complete</p>
                    <p className="text-xs text-primary-600">
                      {results.summary.companiesAnalyzed} companies · {results.summary.sectorsRepresented.join(', ')} · Avg health {results.summary.avgHealthScore}/100
                    </p>
                  </div>
                  <span className="ml-auto badge-primary">{results.insights.length} insights</span>
                </div>
              </div>

              <div className="space-y-3">
                {results.insights.map(ins => (
                  <InsightCard key={ins.id} insight={ins} />
                ))}
              </div>

              <p className="text-xs text-gray-400 text-center">These insights have been saved to the Insight Feed</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
