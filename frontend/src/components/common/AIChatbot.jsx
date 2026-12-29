import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, X, Send, Sparkles, ArrowUpRight } from 'lucide-react';
import { apiRequest } from '../../services/api';

const QUICK_QUESTIONS = [
  '3 BHK flat in Vijay Nagar under 75 Lakh',
  '2 BHK flat for rent in Palasia',
  'Commercial office space in Indore',
];

export default function AIChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const inFlightRef = useRef(false);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Hi! I am the EstateIQ AI Assistant. Ask me about properties to buy or rent, budgets, or localities in Indore.',
      properties: [],
    },
  ]);

  const sendMessage = async (textToSend) => {
    const query = String(textToSend ?? input).trim();
    if (!query || loading || inFlightRef.current) return;

    inFlightRef.current = true;
    const historyPayload = messages
      .slice(-8)
      .map((m) => ({ sender: m.sender, text: m.text }));

    setMessages((prev) => [...prev, { sender: 'user', text: query }]);
    setInput('');
    setLoading(true);

    try {
      const res = await apiRequest('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message: query, history: historyPayload }),
      });

      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: res.reply,
          properties: res.suggestedProperties || [],
          aiWarning: res.aiWarning || null,
          aiMode: res.aiMode || null,
        },
      ]);
    } catch (err) {
      const isNetworkError =
        err.message === 'Failed to fetch' ||
        /network|fetch|connection/i.test(err.message || '');

      if (isNetworkError) {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'bot',
            text: 'Unable to connect to the EstateIQ backend server (http://localhost:5000). Please make sure the backend is running ("cd backend && npm run dev") and try again.',
            properties: [],
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'bot',
            text: `AI server returned: ${err.message}. If you recently updated the backend, restart it with "cd backend && npm run dev".`,
            properties: [],
          },
        ]);
      }
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 sm:bottom-5 sm:right-5">
      {open ? (
        <div className="flex h-[500px] max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-white/75 bg-white/90 backdrop-blur-xl shadow-elevated">
          {/* Header */}
          <div className="flex items-center justify-between bg-navy-950 px-5 py-4 text-white">
            <div className="flex items-center gap-2.5">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gold-500 text-navy-950">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <p className="mb-0 text-sm font-extrabold leading-none text-white">
                  EstateIQ AI Assistant
                </p>
                <p className="mb-0 mt-1 text-[11px] text-gold-200/80">
                  Powered by Gemini &amp; Live Listings
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full p-1 text-slate-300 hover:bg-white/10 hover:text-white"
              aria-label="Close AI chat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-ivory p-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-navy-950 text-white'
                      : 'border border-surface-200 bg-white text-ink-800 shadow-sm'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.aiWarning && (
                  <p className="mb-0 mt-1 max-w-[85%] text-[10px] text-amber-700">
                    Note: {msg.aiWarning}
                  </p>
                )}

                {msg.properties?.length > 0 && (
                  <div className="mt-2 w-[90%] space-y-1.5">
                    {msg.properties.map((p) => (
                      <Link
                        key={p.id}
                        to={`/properties/${p.id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl border border-gold-200 bg-gold-50 p-2 text-xs text-navy-950 transition hover:bg-gold-100"
                      >
                        {p.image ? (
                          <img
                            src={p.image}
                            alt={p.title}
                            className="h-11 w-14 shrink-0 rounded-lg object-cover"
                          />
                        ) : null}
                        <div className="min-w-0 flex-1">
                          <p className="mb-0 truncate font-bold text-navy-950">{p.title}</p>
                          <p className="mb-0 truncate text-[10px] text-ink-600">
                            {p.price}
                            {p.bedrooms ? ` • ${p.bedrooms} BHK` : ''}
                            {p.location ? ` • ${p.location}` : ''}
                          </p>
                        </div>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-gold-600" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="inline-block rounded-2xl border border-surface-200 bg-white px-3.5 py-2 text-xs text-ink-500">
                Thinking...
              </div>
            )}
          </div>

          {/* Quick prompts */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-surface-200 bg-white px-3 py-2">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="shrink-0 rounded-full border border-surface-200 bg-surface-50 px-2.5 py-1 text-[11px] font-medium text-ink-700 hover:border-gold-400 hover:bg-gold-50 hover:text-navy-950"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 border-t border-surface-200 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about properties..."
              className="eiq-input flex-1 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy-950 text-gold-400 transition hover:bg-navy-900 disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-navy-950 px-5 py-3.5 text-sm font-bold text-white shadow-elevated transition hover:bg-navy-900"
        >
          <MessageCircle className="h-5 w-5 text-gold-400" />
          <span>Ask AI</span>
        </button>
      )}
    </div>
  );
}
