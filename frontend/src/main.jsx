import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import starter from './skills';
import './styles.css';

const API = import.meta.env.VITE_API_URL;
const empty = { name: '', teach: '', learn: '' };

async function request(path, options) {
  const res = await fetch(API + path, options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.message || 'The server could not complete the request.');
  return body;
}

function App() {
  const [skills, setSkills] = useState(API ? [] : starter);
  const [loading, setLoading] = useState(Boolean(API));
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [sending, setSending] = useState(false);

  const load = () => {
    if (!API) return;
    setLoading(true); setLoadError('');
    request('/api/skills').then(setSkills)
      .catch(() => setLoadError('Skills could not be loaded.'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const shown = skills.filter(s =>
    (category === 'All' || s.category === category) &&
    (s.name + ' ' + s.description).toLowerCase().includes(query.trim().toLowerCase()));

  const pick = name => {
    setForm(f => ({ ...f, learn: name }));
    document.getElementById('join').scrollIntoView();
  };

  async function submit(e) {
    e.preventDefault();
    const data = { name: form.name.trim(), teach: form.teach.trim(), learn: form.learn.trim() };
    if (Object.values(data).some(v => v.length < 2))
      return setStatus({ type: 'error', text: 'Enter at least 2 characters in every field.' });
    setSending(true); setStatus({ type: '', text: '' });
    try {
      if (API) await request('/api/submissions', { method: 'POST',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      setStatus({ type: 'ok', text: `Thanks, ${data.name}. You offered ${data.teach} and want to learn ${data.learn}.` +
        (API ? ' Your swap is saved.' : ' This demo does not store your details.') });
      setForm(empty);
    } catch (err) {
      setStatus({ type: 'error', text: err.message + ' Please try again.' });
    } finally { setSending(false); }
  }

  const field = (key, label, hint) => (
    <label>{label}
      <input required minLength="2" maxLength="60" placeholder={hint} value={form[key]}
        onChange={e => setForm({ ...form, [key]: e.target.value })} />
    </label>);

  return (<>
    <header><a href="#top" className="logo">SkillSwap</a>
      <nav><a href="#skills">Skills</a><a href="#join">Offer a swap</a></nav></header>
    <main id="top">
      <section className="hero">
        <h1>Teach what you know. Learn what you don’t.</h1>
        <p>SkillSwap helps students trade skills with each other. Find something you want to learn and say what you can teach in return.</p>
        <a className="button" href="#skills">Browse skills</a>
      </section>
      <section id="skills">
        <h2>Skills you can learn</h2>
        <div className="filters">
          <input type="search" aria-label="Search skills" placeholder="Search skills" value={query} onChange={e => setQuery(e.target.value)} />
          <select aria-label="Category" value={category} onChange={e => setCategory(e.target.value)}>
            {['All', ...new Set(skills.map(s => s.category))].map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        {loading && <p role="status">Loading skills…</p>}
        {loadError && <p className="error" role="alert">{loadError} <button onClick={load}>Try again</button></p>}
        {!loading && !loadError && !shown.length &&
          <p>No skills match. <button onClick={() => { setQuery(''); setCategory('All'); }}>Clear filters</button></p>}
        <div className="grid">{shown.map(s => (
          <article key={s.id}><small>{s.category}</small><h3>{s.name}</h3><p>{s.description}</p>
            <button onClick={() => pick(s.name)}>Learn this</button></article>))}
        </div>
      </section>
      <section id="join">
        <h2>Offer a swap</h2>
        <form onSubmit={submit}>
          {field('name', 'Your name', 'Asha')}
          {field('teach', 'A skill you can teach', 'Photography')}
          {field('learn', 'A skill you want to learn', 'Web development')}
          <button disabled={sending}>{sending ? 'Sending…' : 'Send my swap'}</button>
          <p role="status" className={status.type}>{status.text}</p>
        </form>
      </section>
    </main>
    <footer>SkillSwap, built for students.</footer>
  </>);
}
createRoot(document.getElementById('root')).render(<App />);
