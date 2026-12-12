import { useEffect, useRef, useState, type FormEvent } from 'react';
import axios from 'axios';
import Icon from './layout/Icon';

interface DocumentData {
  name: string;
  text: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const ENDPOINT = 'https://wpa4vo72aituzuijtfptzmjkoi0fqozs.lambda-url.eu-central-1.on.aws/';
const STOPWORDS = new Set(['the', 'a', 'an', 'is', 'are', 'what', 'who', 'how', 'does', 'do', 'of', 'to', 'in', 'and', 'for', 'on', 'his', 'he', 'me', 'about', 'tell']);
const SUGGESTIONS = ['Who is Diego?', 'What has he built with AWS?', 'What is his testing approach?'];

/** Rank documents by how many distinct query terms they contain (simple lexical retrieval). */
function retrieveContext(documents: DocumentData[], query: string, limit = 3): string {
  const terms = [...new Set(query.toLowerCase().match(/[a-z0-9.#+]+/g) ?? [])].filter((t) => !STOPWORDS.has(t));
  if (terms.length === 0) return '';
  return documents
    .map((doc) => {
      const text = doc.text.toLowerCase();
      return { doc, score: terms.reduce((n, t) => n + (text.includes(t) ? 1 : 0), 0) };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => `From ${r.doc.name}: ${r.doc.text}`)
    .join('\n\n');
}

export default function ChatGPTChat() {
  const [query, setQuery] = useState('');
  const [documents, setDocuments] = useState<DocumentData[]>([]);
  const [conversation, setConversation] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/documents/documents.json', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : []))
      .then((data: DocumentData[]) => setDocuments(data))
      .catch(() => setDocuments([]));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const log = logRef.current;
    if (log && conversation.length > 0) log.scrollTop = log.scrollHeight;
  }, [conversation, loading]);

  const ask = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || loading) return;
    setLoading(true);
    setQuery('');
    setConversation((prev) => [...prev, { role: 'user', content: trimmed }]);

    const context = retrieveContext(documents, trimmed);
    const prompt = `Use the following context to answer the question:\n\n${context}\n\nQuestion: ${trimmed}\nAnswer:`;

    try {
      const response = await axios.post<{ choices: { message: { content: string } }[] }>(
        ENDPOINT,
        {
          query: trimmed,
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: 'You are a helpful assistant answering questions about Diego Pitsillidis.' },
            { role: 'user', content: prompt },
          ],
          temperature: 0.7,
        },
        { headers: { 'Content-Type': 'application/json' } },
      );
      const reply = response.data.choices?.[0]?.message?.content ?? 'No answer came back. Try rephrasing.';
      setConversation((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setConversation((prev) => [
        ...prev,
        { role: 'assistant', content: 'The assistant couldn’t be reached just now. Try again in a moment.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void ask(query);
  };

  return (
    <div className="chat">
      <div className="chat__log" ref={logRef} aria-live="polite">
        {conversation.length === 0 && (
          <div className="chat__empty">
            <p>Ask anything about my experience. Answers are grounded in my CV and project notes.</p>
            <div className="chat__suggestions">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" className="chip chip--button" onClick={() => void ask(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {conversation.map((msg, index) => (
          <div key={index} className={`chat__msg chat__msg--${msg.role}`}>
            <span className="sr-only">{msg.role === 'user' ? 'You said:' : 'Assistant:'}</span>
            {msg.content}
          </div>
        ))}
        {loading && <div className="chat__msg chat__msg--assistant chat__msg--pending">Thinking…</div>}
      </div>
      <form onSubmit={onSubmit} className="chat__form">
        <label htmlFor="chat-input" className="sr-only">
          Your question
        </label>
        <input
          id="chat-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask about my experience…"
          autoComplete="off"
        />
        <button type="submit" className="btn btn--ink" disabled={loading || !query.trim()}>
          Ask <Icon name="arrow-right" size={16} />
        </button>
      </form>
    </div>
  );
}
