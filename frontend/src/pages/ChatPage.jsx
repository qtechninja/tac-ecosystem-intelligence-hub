import { useState, useRef, useEffect } from 'react';
import { api } from '../lib/api';
import { LoadingSpinner } from '../components/ui/Loading';
import { MessageSquare, Send, User, Bot, Sparkles } from 'lucide-react';

const SUGGESTED = [
  'Which sectors are over-concentrated?',
  'What is the average portfolio health score?',
  'How much capital has been deployed in total?',
  'Which companies are at risk or on watch status?',
  'How is the portfolio distributed by stage?',
  'What mission themes are most common?',
];

function MessageBubble({ msg }) {
  const isUser = msg.role === 'user';
  const lines = msg.content.split('\n');

  const renderLine = (line, i) => {
    if (line.startsWith('**') && line.endsWith('**')) {
      return <p key={i} className="font-semibold">{line.slice(2, -2)}</p>;
    }
    if (line.startsWith('- **')) {
      const match = line.match(/^- \*\*(.+?)\*\*(.*)$/);
      if (match) return <li key={i}><strong>{match[1]}</strong>{match[2]}</li>;
    }
    if (line.startsWith('- ')) {
      return <li key={i}>{renderInline(line.slice(2))}</li>;
    }
    if (line === '') return <div key={i} className="h-2" />;
    return <p key={i}>{renderInline(line)}</p>;
  };

  const renderInline = (text) => {
    const parts = text.split(/\*\*(.+?)\*\*/g);
    return parts.map((p, i) => i % 2 === 1 ? <strong key={i}>{p}</strong> : p);
  };

  const hasList = lines.some(l => l.startsWith('- '));

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isUser ? 'bg-primary-600' : 'bg-gray-100'}`}>
        {isUser ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-gray-600" />}
      </div>
      <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${isUser ? 'bg-primary-600 text-white rounded-tr-sm' : 'bg-white border border-gray-200 text-gray-700 rounded-tl-sm'}`}>
        {hasList ? (
          <ul className="space-y-1 list-none">
            {lines.map((line, i) => renderLine(line, i))}
          </ul>
        ) : (
          <div className="space-y-1">
            {lines.map((line, i) => renderLine(line, i))}
          </div>
        )}
        {msg.sources?.length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <p className="text-xs text-gray-400">Sources: {msg.sources.map(s => s.name).join(', ')}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ChatPage() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: 'Hello! I\'m your TAC Ecosystem Intelligence assistant. I have full context on your portfolio — ask me anything about sector concentration, health scores, capital deployment, at-risk companies, or mission alignment.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput('');
    const userMsg = { id: Date.now(), role: 'user', content: msg };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);
    try {
      const r = await api.post('/chat', { message: msg, history: messages.slice(-6) });
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        content: r.data.message,
        sources: r.data.sources,
      }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
      }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">AI Portfolio Chat</h1>
        <p className="text-sm text-gray-500 mt-1">Ask natural-language questions about the ecosystem, backed by live portfolio data</p>
      </div>

      <div className="card flex flex-col" style={{ height: 'calc(100vh - 280px)', minHeight: 480 }}>
        <div className="flex items-center gap-2 px-5 py-3 border-b border-gray-100">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-medium text-gray-500">Portfolio context loaded · {new Date().toLocaleDateString()}</span>
          <Sparkles className="w-3.5 h-3.5 text-primary-400 ml-auto" />
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {messages.map(msg => <MessageBubble key={msg.id} msg={msg} />)}
          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                <Bot className="w-4 h-4 text-gray-600" />
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3">
                <div className="flex gap-1.5 items-center h-5">
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {messages.length === 1 && (
          <div className="px-5 pb-4">
            <p className="text-xs text-gray-400 mb-2">Suggested questions</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED.map(q => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="text-xs px-3 py-1.5 bg-gray-50 hover:bg-primary-50 hover:text-primary-700 text-gray-600 rounded-full border border-gray-200 hover:border-primary-200 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="px-5 pb-5 border-t border-gray-100 pt-3">
          <div className="flex gap-3">
            <textarea
              ref={inputRef}
              className="input-field flex-1 resize-none"
              rows={2}
              placeholder="Ask about the portfolio..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
            />
            <button
              onClick={() => send()}
              disabled={!input.trim() || loading}
              className="btn-primary self-end gap-2 shrink-0"
            >
              {loading ? <LoadingSpinner size="sm" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-2">Press Enter to send · Shift+Enter for new line</p>
        </div>
      </div>
    </div>
  );
}
