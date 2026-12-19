import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, X, Send, Sparkles, ArrowUpRight } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { DEMO_PROPERTIES } from '../../data/demoProperties';
import { normalizeProperty } from '../../utils/propertyMapper';

const QUICK_QUESTIONS = [
  '3 BHK flat in Vijay Nagar under 75 Lakh',
  '2 BHK flat for rent in Palasia',
  'Commercial office space in Indore',
];

function searchDemoPropertiesLocally(query) {
  const lower = query.toLowerCase();
  const normalized = DEMO_PROPERTIES.map(normalizeProperty);

  const wantsRent = /\b(rent|rental|lease|pg|hostel)\b/.test(lower);
  const wantsBuy = /\b(buy|purchase|sale)\b/.test(lower);
  const bhkMatch = lower.match(/(\d+)\s*(?:bhk|bed|beds|bedroom)/);
  const bedrooms = bhkMatch ? Number(bhkMatch[1]) : null;

  const maxMatch = lower.match(/(?:under|below|max|within)\s*(?:₹|rs\.?)?\s*(\d+(?:\.\d+)?)\s*(cr|crore|lakh|lac|l|k)?/);
  let maxPrice = null;
  if (maxMatch) {
    const val = parseFloat(maxMatch[1]);
    const unit = (maxMatch[2] || '').toLowerCase();
    if (unit.startsWith('cr')) maxPrice = val * 10000000;
    else if (unit.startsWith('l')) maxPrice = val * 100000;
    else if (unit === 'k') maxPrice = val * 1000;
    else maxPrice = val;
  }

  const localityHints = ['vijay nagar', 'palasia', 'nipania', 'bhawarkua', 'super corridor', 'ab road', 'scheme no. 140', 'bicholi'];
  const matchedLocality = localityHints.find((loc) => lower.includes(loc));

  const matches = normalized.filter((p) => {
    if (wantsRent && p.listingType !== 'Rent') return false;
    if (wantsBuy && p.listingType !== 'Buy') return false;
    if (bedrooms && (p.bedrooms || 0) < bedrooms) return false;
    if (maxPrice && p.price > maxPrice) return false;
    if (matchedLocality && !`${p.locality} ${p.title}`.toLowerCase().includes(matchedLocality)) return false;
    if (/\b(commercial|office|shop)\b/.test(lower) && p.category !== 'commercial') return false;
    if (/\b(plot|land)\b/.test(lower) && p.category !== 'land') return false;
    if (/\b(pg|hostel)\b/.test(lower) && p.category !== 'rental') return false;
    return true;
  });

  const top = matches.slice(0, 4).map((p) => ({
    id: p.id,
    title: p.title,
    price: p.priceFormatted,
    purpose: p.listingType,
    location: `${p.locality}, ${p.city}`,
  }));

  if (top.length > 0) {
    const lines = top.map((p) => `• ${p.title} (${p.purpose} • ${p.price} • ${p.location})`);
    return {
      text: `Live backend server (port 5000) is currently offline, so here are matching sample listings:\n${lines.join('\n')}\n\nStart the backend with "cd backend && npm run dev" for live MongoDB & Gemini AI responses.`,
      properties: top,
    };
  }

  return {
    text: 'Live backend server (http://localhost:5000) is not reachable right now. Start it with "cd backend && npm run dev", or browse & filter listings directly on the Explore page!',
    properties: [],
  };
}

export default function AIChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Hi! I am the EstateIQ AI Assistant. Ask me about properties to buy or rent, budgets, or localities in Indore.',
      properties: [],
    },
  ]);

  const sendMessage = async (textToSend) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    setMessages((prev) => [...prev, { sender: 'user', text: query }]);
    setInput('');
    setLoading(true);

    try {
      const res = await apiRequest('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message: query }),
      });

      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: res.reply,
          properties: res.suggestedProperties || [],
        },
      ]);
    } catch (err) {
      const isNetworkError =
        err.message === 'Failed to fetch' ||
        /network|fetch|connection/i.test(err.message || '');

      if (isNetworkError) {
        const localResult = searchDemoPropertiesLocally(query);
        setMessages((prev) => [
          ...prev,
          {
            sender: 'bot',
            text: localResult.text,
            properties: localResult.properties,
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
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open ? (
        <div className="flex h-[500px] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-surface-200 bg-white shadow-elevated">
          {/* Header */}
          <div className="flex items-center justify-between bg-ink-900 px-5 py-4 text-white">
            <div className="flex items-center gap-2.5">
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-brand-500 text-ink-950">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-extrabold leading-none">EstateIQ AI Assistant</p>
                <p className="mt-1 text-[11px] text-slate-300">Powered by Gemini &amp; Live Listings</p>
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
          <div className="flex-1 space-y-3 overflow-y-auto bg-surface-50 p-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-brand-600 text-white'
                      : 'border border-surface-200 bg-white text-ink-800 shadow-sm'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.properties?.length > 0 && (
                  <div className="mt-2 w-[85%] space-y-1.5">
                    {msg.properties.map((p) => (
                      <Link
                        key={p.id}
                        to={`/properties/${p.id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-bold text-brand-900 hover:bg-brand-100"
                      >
                        <span className="truncate pr-2">
                          {p.title} • {p.price}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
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
                className="shrink-0 rounded-full border border-surface-200 bg-surface-50 px-2.5 py-1 text-[11px] font-medium text-ink-600 hover:border-brand-300 hover:text-brand-700"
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
              className="flex-1 rounded-xl border border-surface-200 bg-surface-50 px-3 py-2 text-xs outline-none focus:border-brand-500 focus:bg-white"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-50"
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
          className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-5 py-3.5 text-sm font-bold text-white shadow-elevated transition hover:bg-brand-700"
        >
          <MessageCircle className="h-5 w-5 text-teal-300" />
          <span>Ask AI</span>
        </button>
      )}
    </div>
  );
}
