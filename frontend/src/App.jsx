import { useState } from 'react';
import { Bot, Plus, Send, PanelLeftClose, PanelLeftOpen, Sparkles, MessageSquare, Sun, Moon, Trash2 } from 'lucide-react';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'https://backend-beige-two-84.vercel.app').replace(/\/$/, '');
const starter = [{ role: 'assistant', content: 'Hey! I’m Vasanth AI. What would you like to explore today?' }];
export default function App() {
  const [messages, setMessages] = useState(starter);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [sidebar, setSidebar] = useState(true);
  const [dark, setDark] = useState(true);
  const [history, setHistory] = useState([]);
  const send = async () => {
    const text = input.trim(); if (!text || busy) return;
    const next = [...messages, { role: 'user', content: text }]; setMessages(next); setInput(''); setBusy(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/chat/`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: next.filter(m => m.role !== 'assistant' || m.content !== starter[0].content).map(({ role, content }) => ({ role, content })) }) });
      const data = await res.json(); if (!res.ok) throw new Error(data.error || 'Something went wrong.');
      setMessages([...next, { role: 'assistant', content: data.reply }]);
    } catch (e) { setMessages([...next, { role: 'assistant', content: `**Connection issue**\n\n${e.message}\n\nCheck that the backend URL is correct and the backend has OPENAI_API_KEY configured.` }]); }
    finally { setBusy(false); }
  };
  const newChat = () => { if (messages.length > 1) setHistory([{ id: Date.now(), title: messages.find(m => m.role === 'user')?.content?.slice(0, 32) || 'New conversation' }, ...history]); setMessages(starter); setInput(''); };
  return <div className={`app ${dark ? 'dark' : 'light'}`}>
    {sidebar && <aside className="sidebar"><div className="brand"><span className="brand-icon"><Sparkles size={18}/></span><span>Vasanth <b>AI</b></span></div><button className="new-chat" onClick={newChat}><Plus size={17}/> New chat</button><div className="history-label">RECENTS</div><div className="history">{history.map(h => <div className="history-item" key={h.id}><MessageSquare size={15}/><span>{h.title}</span></div>)}</div><div className="side-bottom"><div className="profile-dot">V</div><div><b>Vasanth AI</b><small>Personal assistant</small></div></div></aside>}
    <main className="main"><header className="topbar"><button className="icon-btn" onClick={() => setSidebar(!sidebar)}>{sidebar ? <PanelLeftClose/> : <PanelLeftOpen/>}</button><div className="model-name">Vasanth AI <span>Preview</span></div><button className="icon-btn" onClick={() => setDark(!dark)}>{dark ? <Sun/> : <Moon/>}</button></header>
      <section className="conversation">{messages.length === 1 ? <div className="welcome"><div className="welcome-mark"><Sparkles size={28}/></div><h1>What can I help you with?</h1><p>Ask a question, explore an idea, or work through a problem.</p><div className="suggestions">{['Explain a complex topic simply','Help me write Python code','Give me ideas for a project','Prepare me for an interview'].map(s => <button key={s} onClick={() => setInput(s)}>{s}<span>↗</span></button>)}</div></div> : <div className="messages">{messages.slice(1).map((m,i) => <article className={`message ${m.role}`} key={i}><div className="avatar">{m.role === 'assistant' ? <Sparkles size={17}/> : 'V'}</div><div className="message-body"><div className="role-name">{m.role === 'assistant' ? 'Vasanth AI' : 'You'}</div><div className="message-text">{m.content}</div></div></article>)}{busy && <article className="message assistant"><div className="avatar"><Sparkles size={17}/></div><div className="message-body"><div className="role-name">Vasanth AI</div><div className="typing"><i/><i/><i/></div></div></article>}</div>}</section>
      <div className="composer-wrap"><div className="composer"><textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} placeholder="Message Vasanth AI..." rows="1"/><button className="send" disabled={!input.trim() || busy} onClick={send}><Send size={18}/></button></div><div className="disclaimer">Vasanth AI can make mistakes. Check important information.</div></div>
    </main>
  </div>;
}
