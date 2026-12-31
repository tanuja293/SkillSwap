
import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import starter from './skills';
import './styles.css';

const API = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const empty = { name: '', teach: '', learn: '' };
const icons = { Technology: '✳', Communication: '◉', Creative: '✦' };

async function request(path, options) {
  const response = await fetch(`${API}${path}`, options);
  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(body.message || `Request failed (${response.status}).`);
  }

  return body;
}

function App() {
  const [skills, setSkills] = useState(API ? [] : starter);
  const [submissions, setSubmissions] = useState([]);
  const [submissionsLoading, setSubmissionsLoading] = useState(Boolean(API));
  const [submissionsError, setSubmissionsError] = useState('');

  const [connectingTo, setConnectingTo] = useState(null);
  const [connectionForm, setConnectionForm] = useState({
    requesterName: '',
    requesterEmail: ''
  });
  const [connectionStatus, setConnectionStatus] = useState({
    type: '',
    text: ''
  });
  const [connectionSending, setConnectionSending] = useState(false);

  const [myConnectionTokens, setMyConnectionTokens] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('skillswap_connection_tokens') || '[]'
      );
    } catch {
      return [];
    }
  });

  const [myConnections, setMyConnections] = useState([]);
  const [myConnectionsLoading, setMyConnectionsLoading] = useState(false);
  const [myConnectionsError, setMyConnectionsError] = useState('');

  const [loading, setLoading] = useState(Boolean(API));
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('az');
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [sending, setSending] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState('');

  // Load skills
  const load = async () => {
    
    setLoading(true);
    setLoadError('');

    try {
      const result = await request('/api/skills');

      if (!Array.isArray(result)) {
        throw new Error('The skills response was not in the expected format.');
      }

      setSkills(result);
    } catch (error) {
      setLoadError(error.message || 'We couldn’t load the skills. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Load community submissions
  const loadSubmissions = async () => {
    

    setSubmissionsLoading(true);
    setSubmissionsError('');

    try {
      const result = await request('/api/submissions');

      if (!Array.isArray(result)) {
        throw new Error('Unexpected submissions response.');
      }

      setSubmissions(result);
    } catch (error) {
      setSubmissionsError(
        error.message || 'Could not load community requests.'
      );
    } finally {
      setSubmissionsLoading(false);
    }
  };

  // Send a connection request
  const sendConnectionRequest = async (submissionId) => {
    if (
      !connectionForm.requesterName.trim() ||
      !connectionForm.requesterEmail.trim()
    ) {
      setConnectionStatus({
        type: 'error',
        text: 'Please enter your name and email.'
      });
      return;
    }

    setConnectionSending(true);
    setConnectionStatus({ type: '', text: '' });

    try {
      const result = await request('/api/connections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requesterName: connectionForm.requesterName,
          requesterEmail: connectionForm.requesterEmail,
          submissionId
        })
      });

      if (!result.accessToken) {
        throw new Error('Access token was not returned by the server.');
      }

      setMyConnectionTokens(current => {
        const updated = [...current, result.accessToken];

        localStorage.setItem(
          'skillswap_connection_tokens',
          JSON.stringify(updated)
        );

        return updated;
      });

      setConnectionStatus({
        type: 'success',
        text: 'Connection request sent successfully!'
      });

      setConnectionForm({
        requesterName: '',
        requesterEmail: ''
      });

      setConnectingTo(null);
    } catch (error) {
      setConnectionStatus({
        type: 'error',
        text: error.message || 'Could not send connection request.'
      });
    } finally {
      setConnectionSending(false);
    }
  };

  // Load the user's private connection requests
  const loadMyConnections = async () => {
    if (!myConnectionTokens.length) {
      setMyConnections([]);
      setMyConnectionsError('');
      return;
    }

    setMyConnectionsLoading(true);
    setMyConnectionsError('');

    try {
      const results = await Promise.all(
        myConnectionTokens.map(token =>
          request('/api/connections', {
            headers: {
              'X-Access-Token': token
            }
          })
        )
      );


setMyConnections(results.flat());
    } catch (error) {
      setMyConnectionsError(
        error.message || 'Could not load your connections.'
      );
    } finally {
      setMyConnectionsLoading(false);
    }
  };

  // Initial data loading
  useEffect(() => {
    load();
    loadSubmissions();
  }, []);

  // Reload connections when tokens change
  useEffect(() => {
    loadMyConnections();
  }, [myConnectionTokens]);

  // Close mobile navigation using Escape
  useEffect(() => {
    const closeOnEscape = event => {
      if (event.key === 'Escape') setMenuOpen(false);
    };

    window.addEventListener('keydown', closeOnEscape);

    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);

  // Skill filtering and sorting
  const categories = useMemo(
    () => ['All', ...new Set(skills.map(skill => skill.category).filter(Boolean))],
    [skills]
  );

  const shown = useMemo(
    () =>
      skills
        .filter(
          skill =>
            (category === 'All' || skill.category === category) &&
            `${skill.name} ${skill.description} ${skill.category}`
              .toLowerCase()
              .includes(query.trim().toLowerCase())
        )
        .sort((a, b) =>
          sort === 'za'
            ? b.name.localeCompare(a.name)
            : a.name.localeCompare(b.name)
        ),
    [skills, category, query, sort]
  );

  const pick = name => {
    setForm(current => ({ ...current, learn: name }));
    setSelectedSkill(name);
    setStatus({ type: '', text: '' });

    document.getElementById('join')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });

    window.setTimeout(
      () => document.getElementById('your-name')?.focus({ preventScroll: true }),
      450
    );
  };

  const updateField = (key, value) => {
    setForm(current => ({ ...current, [key]: value }));

    if (key === 'learn') setSelectedSkill('');
    if (status.text) setStatus({ type: '', text: '' });
  };

  // Submit a new skill exchange
  async function submit(event) {
    event.preventDefault();

    const data = {
      name: form.name.trim(),
      teach: form.teach.trim(),
      learn: form.learn.trim()
    };

    if (Object.values(data).some(value => value.length < 2)) {
      setStatus({
        type: 'error',
        text: 'Please complete all three fields using at least 2 characters each.'
      });
      return;
    }

    if (data.teach.toLowerCase() === data.learn.toLowerCase()) {
      setStatus({
        type: 'error',
        text: 'Choose two different skills so your exchange can work both ways.'
      });
      return;
    }

    setSending(true);
    setStatus({ type: '', text: '' });

    try {
      if (API) {
        await request('/api/submissions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });

        await loadSubmissions();
      }

      setStatus({
        type: 'ok',
        text: API
          ? `Thanks, ${data.name}! Your swap request has been submitted successfully.`
          : `Thanks, ${data.name}! Your request preview is ready. Connect the Java API to save requests permanently.`
      });

      setForm(empty);
      setSelectedSkill('');
    } catch (error) {
      setStatus({
        type: 'error',
        text: `${error.message} Please check the server and try again.`
      });
    } finally {
      setSending(false);
    }
  }

  const field = (key, label, hint, id, autoComplete = 'off') => (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      <input
        id={id}
        name={key}
        type="text"
        required
        minLength={2}
        maxLength={60}
        autoComplete={autoComplete}
        placeholder={hint}
        value={form[key]}
        onChange={event => updateField(key, event.target.value)}
      />
    </label>
  );

  return (
    <div className={dark ? 'app dark' : 'app'}>
      <a className="skip-link" href="#main-content">Skip to content</a>

      <header className="site-header">
        <a href="#top" className="brand" aria-label="SkillSwap home">
          <span className="brand-mark">S</span>
          <span>skill<span>swap</span></span>
        </a>

        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen(open => !open)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <nav
          id="primary-navigation"
          className={menuOpen ? 'nav-links open' : 'nav-links'}
          aria-label="Main navigation"
        >
          <a href="#skills" onClick={() => setMenuOpen(false)}>Explore skills</a>
          <a href="#my-connections" onClick={() => setMenuOpen(false)}>My Connections</a>
          <a href="#how" onClick={() => setMenuOpen(false)}>How it works</a>
          <a
            href="#join"
            className="nav-cta"
            onClick={() => setMenuOpen(false)}
          >
            Start swapping <span>↗</span>
          </a>
        </nav>

        <button
          className="theme-toggle"
          type="button"
          onClick={() => setDark(value => !value)}
          aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
          title={dark ? 'Light theme' : 'Dark theme'}
        >
          {dark ? '☀' : '☾'}
        </button>
      </header>

      <main id="main-content">
        <section id="top" className="hero">
          <div className="hero-glow glow-one" />
          <div className="hero-glow glow-two" />

          <div className="hero-inner">
            <div className="hero-copy">
              <div className="eyebrow">
                <span className="live-dot" /> LEARN TOGETHER. GROW TOGETHER.
              </div>

              <h1>
                Your skills are<br />
                <span>someone’s next</span><br />
                superpower.
              </h1>

              <p className="hero-text">
                A community where you trade what you know for what you want to learn.
                No fees. Just people helping people grow.
              </p>

              <div className="hero-actions">
                <a className="primary-btn" href="#skills">
                  Explore skills <span>↗</span>
                </a>
                <a className="text-link" href="#how">
                  See how it works <span>↓</span>
                </a>
              </div>

              <div className="hero-note">
                <span className="avatar-stack" aria-hidden="true">
                  <i>A</i><i>J</i><i>M</i>
                </span>
                <span>Share knowledge. Build confidence. Make connections.</span>
              </div>
            </div>

            <div
              className="hero-art"
              role="img"
              aria-label="Illustration showing two people exchanging teaching and learning skills"
            >
              <div className="orbit orbit-a" />
              <div className="orbit orbit-b" />

              <div className="art-card card-top">
                <span className="art-icon purple">✦</span>
                <div>
                  <b>Teach a skill</b>
                  <small>Share your superpower</small>
                </div>
                <span className="arrow-mini">↗</span>
              </div>

              <div className="swap-symbol">
                <span>↗</span><span>↙</span>
              </div>

              <div className="art-card card-bottom">
                <span className="art-icon yellow">✳</span>
                <div>
                  <b>Learn something new</b>
                  <small>Unlock your next level</small>
                </div>
                <span className="arrow-mini">↗</span>
              </div>

              <div className="floating-star star-one">✦</div>
              <div className="floating-star star-two">✳</div>
              <div className="art-caption">
                GOOD THINGS GROW<br />WHEN KNOWLEDGE FLOWS.
              </div>
            </div>
          </div>

          <div className="hero-bottom">
            <span>01 / COMMUNITY-POWERED LEARNING</span>
            <span>SCROLL TO DISCOVER ↓</span>
          </div>
        </section>

        <section className="stats-strip" aria-label="SkillSwap highlights">
          <div>
            <strong>{String(skills.length).padStart(2, '0')}</strong>
            <span>SKILLS CURRENTLY LISTED</span>
          </div>
          <div>
            <strong>01 <em>↔</em> 01</strong>
            <span>A FAIR SKILL-FOR-SKILL EXCHANGE</span>
          </div>
          <div>
            <strong>∞</strong>
            <span>POSSIBILITIES TO GROW</span>
          </div>
        </section>

        <section id="skills" className="section skills-section">
          <div className="section-heading">
            <div>
              <div className="eyebrow dark-eyebrow">FIND YOUR NEXT THING</div>
              <h2>Curiosity looks<br /><span>good on you.</span></h2>
            </div>
            <p>
              From creative sparks to career-ready skills, find something that
              excites you — then meet someone who can help you learn it.
            </p>
          </div>

          <div className="skill-toolbar">
            <div className="search-wrap">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                aria-label="Search skills"
                placeholder="Search for a skill..."
                value={query}
                onChange={event => setQuery(event.target.value)}
              />
              {query && (
                <button
                  className="clear-search"
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </div>

            <label className="sort-wrap">
              <span>Sort</span>
              <select
                aria-label="Sort skills"
                value={sort}
                onChange={event => setSort(event.target.value)}
              >
                <option value="az">A to Z</option>
                <option value="za">Z to A</option>
              </select>
            </label>
          </div>

          <div className="category-row" aria-label="Filter by category">
            {categories.map(item => (
              <button
                type="button"
                key={item}
                aria-pressed={category === item}
                className={category === item ? 'category-chip active' : 'category-chip'}
                onClick={() => setCategory(item)}
              >
                {item === 'All' ? '✳' : icons[item] || '✦'}
                {' '}<span>{item}</span>
                {item === 'All' && <small>{skills.length}</small>}
              </button>
            ))}
          </div>

          {loading && (
            <div className="empty-state" role="status">
              <span className="loader" />Loading skills for you…
            </div>
          )}

          {loadError && (
            <div className="message error" role="alert">
              {loadError} <button type="button" onClick={load}>Try again</button>
            </div>
          )}

          {!loading && !loadError && !shown.length && (
            <div className="empty-state">
              <span className="empty-icon">⌕</span>
              <h3>No matches just yet</h3>
              <p>Try another keyword or clear your filters to see all skills.</p>
              <button
                type="button"
                className="outline-btn"
                onClick={() => {
                  setQuery('');
                  setCategory('All');
                }}
              >
                Clear filters
              </button>
            </div>
          )}

          <div className="skills-grid">
            {!loading && !loadError && shown.map((skill, index) => (
              <article
                className={`skill-card card-${index % 4}`}
                key={skill.id ?? skill.name}
              >
                <div className="skill-card-top">
                  <span className="skill-symbol">{icons[skill.category] || '✦'}</span>
                  <span className="skill-number">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <span className="skill-category">{skill.category}</span>
                <h3>{skill.name}</h3>
                <p>{skill.description}</p>
                <button
                  className="learn-link"
                  type="button"
                  onClick={() => pick(skill.name)}
                >
                  I want to learn this <span>↗</span>
                </button>
              </article>
            ))}
          </div>

          {!loading && !loadError && (
            <div className="results-note" aria-live="polite">
              SHOWING <b>{shown.length}</b> OF <b>{skills.length}</b> SKILLS
              <span>·</span> YOUR NEXT CHAPTER STARTS HERE.
            </div>
          )}
        </section>

        <section id="community" className="community-section">
          <div className="section-heading">
            <span className="eyebrow">GROW TOGETHER</span>
            <h2>Community Skill Exchanges</h2>
            <p>Connect with people who have the skills you want to learn.</p>
          </div>

          <div className="community-grid">
            {submissionsLoading ? (
              <p>Loading community requests...</p>
            ) : submissionsError ? (
              <p>{submissionsError}</p>
            ) : submissions.length === 0 ? (
              <p>Be the first to share a skill exchange!</p>
            ) : (
              submissions.map(item => (
                <div className="community-card" key={item.id}>
                  <h3>{item.name}</h3>
                  <p><strong>Can teach:</strong> {item.teach}</p>
                  <p><strong>Wants to learn:</strong> {item.learn}</p>

                  <button
                    type="button"
                    className="connect-button"
                    onClick={() => {
                      setConnectingTo(item.id);
                      setConnectionStatus({ type: '', text: '' });
                    }}
                  >
                    Connect
                  </button>

                  {connectingTo === item.id && (
                    <form
                      className="connection-form"
                      onSubmit={event => {
                        event.preventDefault();
                        sendConnectionRequest(item.id);
                      }}
                    >
                      <h4>Send a Connection Request</h4>

                      <input
                        type="text"
                        placeholder="Your name"
                        maxLength={100}
                        value={connectionForm.requesterName}
                        onChange={event =>
                          setConnectionForm({
                            ...connectionForm,
                            requesterName: event.target.value
                          })
                        }
                        required
                      />

                      <input
                        type="email"
                        placeholder="Your email address"
                        maxLength={150}
                        value={connectionForm.requesterEmail}
                        onChange={event =>
                          setConnectionForm({
                            ...connectionForm,
                            requesterEmail: event.target.value
                          })
                        }
                        required
                      />

                      <button type="submit" disabled={connectionSending}>
                        {connectionSending ? 'Sending...' : 'Send Request'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setConnectingTo(null)}
                      >
                        Cancel
                      </button>
                    </form>
                  )}
                </div>
              ))
            )}
          </div>

          {connectionStatus.text && (
            <p
              className={`connection-message ${connectionStatus.type}`}
              role="status"
            >
              {connectionStatus.text}
            </p>
          )}
        </section>

        {/* My Connections dashboard */}
        <section id="my-connections" className="community-section">
          <div className="section-heading">
            <span className="eyebrow">YOUR ACTIVITY</span>
            <h2>My Connections</h2>
            <p>Track your sent connection requests and their status.</p>
          </div>

          {myConnectionsLoading && (
            <div className="empty-state" role="status">
              <span className="loader" />
              Loading your connections...
            </div>
          )}

          {myConnectionsError && (
            <div className="message error" role="alert">
              {myConnectionsError}
              <button type="button" onClick={loadMyConnections}>
                Try again
              </button>
            </div>
          )}

          {!myConnectionsLoading &&
            !myConnectionsError &&
            myConnections.length === 0 && (
              <div className="empty-state">
                <h3>Your connections will appear here.</h3>
                <p>Send a connection request to get started.</p>
              </div>
            )}

          {!myConnectionsLoading && myConnections.length > 0 && (
            <div className="community-grid">
              {myConnections.map(connection => (
                <article className="community-card" key={connection.id}>
                  <h3>{connection.member_name}</h3>

                  <p>
                    <strong>Can teach:</strong> {connection.teach}
                  </p>

                  <p>
                    <strong>Wants to learn:</strong> {connection.learn}
                  </p>

                  <p>
                    <strong>Request status:</strong>{' '}
                    <span className={`connection-status ${String(connection.status).toLowerCase()}`}>
                      {connection.status}
                    </span>
                  </p>

                  {connection.created_at && (
                    <p>
                      <small>
                        Requested: {new Date(
                          connection.created_at.replace(' ', 'T')
                        ).toLocaleString()}
                      </small>
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}

          {myConnectionTokens.length > 0 && (
            <button
              type="button"
              className="outline-btn"
              onClick={loadMyConnections}
              disabled={myConnectionsLoading}
            >
              Refresh connections
            </button>
          )}
        </section>

        <section id="how" className="how-section">
          <div className="how-inner">
            <div className="eyebrow">SIMPLE AS 1, 2, 3</div>
            <h2>Good skills deserve<br /><span>to be shared.</span></h2>

            <div className="steps-grid">
              <article>
                <span className="step-no">01</span>
                <div className="step-icon">⌕</div>
                <h3>Find your spark</h3>
                <p>
                  Explore skills that you’ve always wanted to learn.
                  Your next favourite thing might be one click away.
                </p>
              </article>

              <article>
                <span className="step-no">02</span>
                <div className="step-icon">↔</div>
                <h3>Share your skill</h3>
                <p>
                  Tell the community what you can teach.
                  Everyone has something valuable to offer.
                </p>
              </article>

              <article>
                <span className="step-no">03</span>
                <div className="step-icon">✦</div>
                <h3>Grow together</h3>
                <p>
                  Connect through a fair exchange and turn a little
                  shared knowledge into big progress.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section id="join" className="join-section">
          <div className="join-copy">
            <div className="eyebrow">YOUR TURN TO MAKE A MOVE</div>
            <h2>What can you<br /><span>teach the world?</span></h2>
            <p>
              Pick a skill you’re proud of, choose one you’re curious about,
              and let’s make a swap happen.
            </p>
            <div className="join-stamp">
              KNOWLEDGE<br />GOES BOTH<br />WAYS <span>↗</span>
            </div>
          </div>

          <div className="form-panel">
            <div className="form-heading">
              <span>LET’S GET MATCHED</span>
              <span className="form-step">01 — 01</span>
            </div>

            <h3>Start your skill swap.</h3>
            <p className="form-subtitle">
              A few details are all we need to get started.
            </p>

            <form onSubmit={submit}>
              {field('name', 'YOUR NAME', 'e.g. Alex Morgan', 'your-name', 'name')}
              {field('teach', 'I CAN TEACH', 'e.g. Graphic design', 'your-teach')}
              {field('learn', 'I WANT TO LEARN', 'e.g. Java programming', 'your-learn')}

              {selectedSkill && (
                <p className="selected-hint">
                  ✦ You selected <strong>{selectedSkill}</strong> from the skills list.
                </p>
              )}

              <div className="swap-preview" aria-live="polite">
                <span className="preview-label">YOUR EXCHANGE PREVIEW</span>
                <div className="preview-flow">
                  <span>{form.teach.trim() || 'Your skill'}</span>
                  <b>↔</b>
                  <span>{form.learn.trim() || 'Your next skill'}</span>
                </div>
                <small>
                  {form.name.trim()
                    ? `A swap request by ${form.name.trim()}`
                    : 'Your exchange will appear here as you type.'}
                </small>
              </div>

              <button className="submit-btn" type="submit" disabled={sending}>
                {sending ? 'Sending your request…' : 'Send my swap request'}
                <span>↗</span>
              </button>

              <p
                role="status"
                aria-live="polite"
                className={`form-status ${status.type}`}
              >
                {status.text}
              </p>

              <p className="privacy-note">
                ✦ Your details are only used for this skill-swap request.
              </p>
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a href="#top" className="brand">
          <span className="brand-mark">S</span>
          <span>skill<span>swap</span></span>
        </a>
        <span>MADE FOR THE CURIOUS. BUILT TO SHARE.</span>
        <a href="#top" className="back-top">BACK TO TOP ↑</a>
        <small>© {new Date().getFullYear()} SkillSwap</small>
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
