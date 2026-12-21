import React, { useEffect, useRef, useState } from 'react';
import { FLOW, INITIAL_QUESTIONS, LINKS, WELCOME, respondToFreeText } from '../lib/assistant.js';

function canAutoFocus() {
  if (typeof window === 'undefined' || !window.matchMedia) return true;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [suggestions, setSuggestions] = useState(INITIAL_QUESTIONS);
  const [input, setInput] = useState('');
  const greeted = useRef(false);
  const logRef = useRef(null);
  const inputRef = useRef(null);
  const launcherRef = useRef(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages, suggestions, open]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && open) closePanel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  function addMessage(role, text, source, cta) {
    setMessages((prev) => [...prev, { role, text, source, cta }]);
  }

  function openPanel() {
    setOpen(true);
    if (!greeted.current) {
      greeted.current = true;
      addMessage('bot', WELCOME, 'Heck Media assistant · public website facts only');
      setSuggestions(INITIAL_QUESTIONS);
    }
    if (canAutoFocus() && inputRef.current) {
      try { inputRef.current.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
  }

  function closePanel() {
    setOpen(false);
    try { if (launcherRef.current) launcherRef.current.focus(); } catch (e) { /* ignore */ }
  }

  function askPrepared(id) {
    const node = FLOW[id];
    if (!node) return;
    addMessage('user', node.question);
    addMessage('bot', node.answer, 'Source: ' + node.source, node.cta);
    setSuggestions(node.next || INITIAL_QUESTIONS);
  }

  function onSubmit(e) {
    e.preventDefault();
    const text = String(input || '').trim();
    if (!text) return;
    setInput('');
    addMessage('user', text);
    const out = respondToFreeText(text);
    addMessage('bot', out.text, 'Source: ' + out.source, out.cta);
    setSuggestions(out.questions || INITIAL_QUESTIONS);
  }

  return (
    <>
      <button
        className={'chat-launcher' + (open ? ' is-open' : '')}
        id="chat-launcher"
        type="button"
        aria-label="Open Heck Media assistant"
        aria-expanded={open ? 'true' : 'false'}
        aria-controls="chat-panel"
        onClick={() => (open ? closePanel() : openPanel())}
        ref={launcherRef}
      >
        <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" focusable="false">
          <path d="M16 4v3.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="16" cy="3.4" r="1.5" fill="#c19a3d" />
          <rect x="5.5" y="8" width="21" height="16" rx="6" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="15.6" r="1.9" fill="#c19a3d" />
          <circle cx="20" cy="15.6" r="1.9" fill="#c19a3d" />
          <path d="M11.8 20.2c1.3 1.1 2.7 1.6 4.2 1.6s2.9-.5 4.2-1.6" fill="none" stroke="#c19a3d" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M2.8 15.5v2.4M29.2 15.5v2.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>
      <section className="chat-panel" id="chat-panel" aria-label="Heck Media assistant" hidden={!open}>
        <header className="chat-head">
          <div className="chat-id">
            <span className="chat-avatar" aria-hidden="true">HM</span>
            <div>
              <h2 className="chat-title">Heck Media Assistant</h2>
              <p className="chat-sub">Guided answers from this website</p>
            </div>
          </div>
          <button className="chat-close" id="chat-close" type="button" aria-label="Minimise Heck Media assistant" onClick={closePanel}>×</button>
        </header>
        <div className="chat-log" id="chat-log" role="log" aria-live="polite" ref={logRef}>
          {messages.map((m, i) => (
            <div key={i} className={'chat-msg ' + (m.role === 'user' ? 'from-user' : 'from-bot')}>
              <p className="chat-bubble">{m.text}</p>
              {m.source && <p className="chat-source">{m.source}</p>}
              {m.cta && m.cta.length > 0 && (
                <div className="chat-cta-row">
                  {m.cta.map((key) => {
                    const link = LINKS[key];
                    if (!link) return null;
                    return (
                      <a key={key} className="btn btn-dark btn-sm chat-cta" href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="chat-suggestions" id="chat-suggestions" role="group" aria-label="Suggested questions">
          {suggestions.map((id) => {
            const node = FLOW[id];
            if (!node) return null;
            return (
              <button key={id} type="button" className="chat-suggestion" onClick={() => askPrepared(id)}>
                {node.question}
              </button>
            );
          })}
        </div>
        <form className="chat-form" id="chat-form" autoComplete="off" onSubmit={onSubmit}>
          <label className="sr-only" htmlFor="chat-input">Ask the Heck Media assistant</label>
          <input
            id="chat-input"
            type="text"
            maxLength={200}
            placeholder="Or type a question"
            aria-describedby="chat-privacy"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            ref={inputRef}
          />
          <button className="chat-send" type="submit">Send</button>
        </form>
        <p className="chat-privacy" id="chat-privacy">Heck Media assistant. Answers come only from public website content. Suggested questions are the quickest way to a clear answer. No data is stored beyond this session.</p>
      </section>
    </>
  );
}
