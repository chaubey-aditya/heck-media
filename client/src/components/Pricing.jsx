import React, { useEffect, useState } from 'react';
import Header from './Header.jsx';
import ChatBot from './ChatBot.jsx';
import { useReveal } from '../lib/useReveal.js';
import { configured, getClient, TABLES } from '../lib/supabase.js';

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <img src="/assets/logo.jpg" alt="" width="32" height="32" loading="lazy" decoding="async" />
          <div>
            <p className="footer-name">Heck Media</p>
            <p className="footer-tagline">AI-Powered Creative Marketing Agency</p>
            <p className="footer-tag">Regional creators. Transparent deals.</p>
          </div>
        </div>
        <a className="footer-link" href="https://instagram.com/heck_media" target="_blank" rel="noopener noreferrer">Instagram · @heck_media</a>
        <p className="footer-copy">© 2026 Heck Media</p>
      </div>
    </footer>
  );
}

const MONITOR_PLANS = [
  {
    id: 'monthly',
    name: 'Monthly',
    badge: null,
    popular: false,
    price: '₹299',
    per: '/month',
    total: '₹299/month',
    enroll: 'MONITOR MONTHLY',
    dmHref: 'https://ig.me/m/heck_media?text=MONITOR%20MONTHLY'
  },
  {
    id: 'quarterly',
    name: 'Quarterly',
    badge: 'Save 20%',
    popular: false,
    price: '₹239',
    per: '/month',
    total: '₹717/quarter',
    enroll: 'MONITOR QUARTERLY',
    dmHref: 'https://ig.me/m/heck_media?text=MONITOR%20QUARTERLY'
  },
  {
    id: 'annual',
    name: 'Annual',
    badge: 'Save 40%',
    popular: true,
    price: '₹179',
    per: '/month',
    total: '₹2,148/year',
    enroll: 'MONITOR ANNUAL',
    dmHref: 'https://ig.me/m/heck_media?text=MONITOR%20ANNUAL'
  }
];

const BASIC_ROWS = [
  { key: 'basic-account', label: '1 trackable Instagram account, weekly report', help: 'We track one Instagram handle and send a weekly summary of activity.' },
  { key: 'basic-alerts', label: 'Activity alerts (spikes and drops)', help: 'You get a heads-up when your views, reach or followers spike or drop sharply.' },
  { key: 'basic-recent', label: 'Recent followers / following change', help: 'Shows who recently followed or unfollowed and changes in who you follow.' },
];

const AI_MODULES_Q = ['Content performance', 'Audience snapshot', 'Best posting time', 'Hashtag & caption check'];
const AI_MODULES_A = [...AI_MODULES_Q, 'Competitor check', 'Engagement quality', 'Growth forecast', 'Brand-readiness score', 'Monthly content plan'];

const ADVANCED_ROWS = [
  {
    key: 'adv-ai',
    label: 'AI insights modules',
    help: 'Short AI-written insight modules about your account and content.',
    status: { monthly: false, quarterly: true, annual: true },
    notText: 'Not Accessible',
    modules: { quarterly: AI_MODULES_Q, annual: AI_MODULES_A }
  },
  { key: 'adv-historical', label: 'Historical posts & top commenters insight', help: 'Looks back at older posts and highlights your most active commenters.', status: { monthly: false, quarterly: true, annual: true } },
  { key: 'adv-download', label: 'Downloadable reports (CSV/PDF)', help: 'Export your monitoring reports as CSV or PDF files.', status: { monthly: false, quarterly: true, annual: true } },
  { key: 'adv-monthly', label: 'Additional monthly activity report', help: 'An extra monthly activity report on top of the weekly updates.', status: { monthly: true, quarterly: true, annual: true } },
  { key: 'adv-quarterly', label: 'Additional quarterly review', help: 'A deeper review of your quarter’s performance and trends.', status: { monthly: false, quarterly: true, annual: true } },
  { key: 'adv-annual', label: 'Additional annual growth report', help: 'A yearly growth report summarising the full year.', status: { monthly: false, quarterly: false, annual: true } },
  { key: 'adv-competitor', label: 'Competitor tracking (up to 5 accounts)', help: 'Track up to 5 competitor accounts alongside yours.', status: { monthly: false, quarterly: true, annual: true } },
  { key: 'adv-content', label: 'Content suggestions calendar', help: 'A calendar of suggested content ideas and posting times.', status: { monthly: false, quarterly: true, annual: true }, newTag: true },
];

const EXCLUSIVE_ROWS = [
  { key: 'exc-priority', label: 'Priority DM support', help: 'Faster replies to your DMs from the Heck Media team.', status: { monthly: false, quarterly: true, annual: true } },
  { key: 'exc-call', label: '1:1 monthly review call', help: 'A monthly one-to-one call to review your account and plan.', status: { monthly: false, quarterly: false, annual: true } },
];

function statusFor(row, planId) {
  if (row.status) return !!row.status[planId];
  return true;
}

function FeatureRow({ row, planId, helpOpen, setHelpOpen }) {
  const included = statusFor(row, planId);
  const isOpen = helpOpen === row.key + '-' + planId;
  const toggle = () => {
    const id = row.key + '-' + planId;
    setHelpOpen((cur) => (cur === id ? null : id));
  };
  return (
    <li className={'monitor-feature' + (included ? '' : ' not-included')}>
      <div className="monitor-feature-main">
        <span className={'feature-status ' + (included ? 'included' : 'not')} aria-label={included ? 'Included' : 'Not included'}>
          {included ? '✓' : '✕'}
        </span>
        <span className="feature-label">
          {row.label}
          {row.newTag ? <span className="new-tag">New</span> : null}
          {!included && row.notText ? <span className="not-text">{row.notText}</span> : null}
        </span>
        <button
          type="button"
          className="help-btn"
          aria-label={'Help: ' + row.label}
          aria-expanded={isOpen ? 'true' : 'false'}
          aria-controls={'help-' + row.key + '-' + planId}
          onClick={toggle}
        >?</button>
      </div>
      {isOpen && (
        <p className="help-popover" id={'help-' + row.key + '-' + planId} role="tooltip">
          {row.help}
        </p>
      )}
      {row.key === 'adv-ai' && included && row.modules && row.modules[planId] && (
        <div className="module-box">
          <p className="module-title">AI modules included:</p>
          <ul className="module-list">
            {row.modules[planId].map((m) => <li key={m}>{m}</li>)}
          </ul>
        </div>
      )}
    </li>
  );
}

export default function Pricing() {
  useReveal();
  const [signedIn, setSignedIn] = useState(false);
  const [freeReceived, setFreeReceived] = useState(false);
  const [helpOpen, setHelpOpen] = useState(null);

  useEffect(() => {
    document.title = 'Analytics Plans — Heck Media';
  }, []);

  useEffect(() => {
    if (!configured) return;
    let active = true;
    let subscription = null;

    const checkReport = (client, user) => {
      if (!user) { setFreeReceived(false); return; }
      const read = (role) => client.from(TABLES[role]).select('report_status').eq('id', user.id).maybeSingle();
      Promise.all([read('influencer'), read('business')]).then((rows) => {
        if (!active) return;
        const sent = rows.some((r) => r && r.data && r.data.report_status === 'report_sent');
        setFreeReceived(sent);
      }).catch(() => { if (active) setFreeReceived(false); });
    };

    getClient().then((client) => {
      if (!active) return;
      subscription = client.auth.onAuthStateChange((event, session) => {
        if (!active) return;
        if (event === 'SIGNED_OUT' || !session || !session.user) {
          setSignedIn(false);
          setFreeReceived(false);
          return;
        }
        setSignedIn(true);
        window.setTimeout(() => { if (active) checkReport(client, session.user); }, 0);
      });
      return client.auth.getSession().then((res) => {
        if (!active) return;
        const session = res && res.data ? res.data.session : null;
        if (session && session.user) {
          setSignedIn(true);
          checkReport(client, session.user);
        }
      });
    }).catch(() => { /* login optional on pricing */ });

    return () => {
      active = false;
      if (subscription && subscription.data && subscription.data.subscription) {
        subscription.data.subscription.unsubscribe();
      }
    };
  }, []);

  const allSections = [
    { title: 'Basic Features', rows: BASIC_ROWS.map((r) => ({ ...r, status: { monthly: true, quarterly: true, annual: true } })) },
    { title: 'Advanced Features', rows: ADVANCED_ROWS },
    { title: 'Exclusive', rows: EXCLUSIVE_ROWS },
  ];

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header pricingPage={true} signedIn={signedIn} />

      <main id="main">
        <section className="section pricing-page" id="pricing-plans" aria-labelledby="pricing-page-title">
          <div className="container">
            <div className="section-head center">
              <p className="eyebrow"><span className="dot" aria-hidden="true"></span>Analytics plans</p>
              <h1 id="pricing-page-title">Analytics plans</h1>
              <p className="lead">Start with your one free report. Upgrade to full suggestions or 24/7 monitoring when you are ready. Payments are on UPI after DM confirmation.</p>
            </div>

            <div className="price-grid pricing-plans pricing-top-row">
              <article className="price-card pricing-card reveal">
                <p className="price-tag">Free Analytics Report</p>
                <p className="price-big">₹0</p>
                <p className="price-sub">One-time per account</p>
                <ul className="tick-list">
                  <li>Visual report card sent in your Instagram DM</li>
                  <li>Your strengths</li>
                  <li>Your gaps</li>
                  <li>One free report per account</li>
                </ul>
                <div className="pricing-action">
                  {freeReceived ? (
                    <button className="btn btn-outline" id="plan-free-received" type="button" disabled>Received ✓</button>
                  ) : (
                    <a className="btn btn-dark" id="plan-free-claim" href="/account.html">Claim free report</a>
                  )}
                </div>
              </article>

              <article className="price-card dark pricing-card reveal">
                <p className="price-tag">Analytics Report + Suggestions</p>
                <p className="price-big">₹37</p>
                <p className="price-sub">One-time</p>
                <ul className="tick-list">
                  <li>Full analytics report</li>
                  <li>Improvement suggestions</li>
                  <li>What to fix</li>
                  <li>Content direction</li>
                  <li>Posting plan</li>
                </ul>
                <div className="pricing-action">
                  <a className="btn btn-gold" id="plan-report-enroll" href="https://ig.me/m/heck_media" target="_blank" rel="noopener noreferrer">Enroll — ₹37</a>
                  <p className="pricing-helper">Send &quot;37 REPORT&quot; in DM to enroll and pay via UPI.</p>
                </div>
              </article>
            </div>

            <p className="pricing-note">Payments are taken on UPI after DM confirmation. No hidden charges. Suggestions are guidance, results depend on your content and consistency — no income/views guarantee.</p>
          </div>
        </section>

        <section className="section pricing-page" id="monitoring-plans" aria-labelledby="monitoring-title">
          <div className="container">
            <div className="section-head center">
              <p className="eyebrow"><span className="dot" aria-hidden="true"></span>Handle Monitoring Plans</p>
              <h2 id="monitoring-title">Handle Monitoring Plans</h2>
              <p className="lead">24/7 monitoring of your Instagram handle. Pick a billing cycle. Enroll by DM.</p>
            </div>

            <div className="monitor-grid">
              {MONITOR_PLANS.map((plan) => (
                <article
                  key={plan.id}
                  className={'monitor-card' + (plan.popular ? ' is-popular' : '')}
                  aria-labelledby={'monitor-' + plan.id + '-title'}
                >
                  <div className="monitor-head">
                    {plan.badge && <span className="monitor-badge">{plan.badge}</span>}
                    {plan.popular && <span className="monitor-badge popular">Most popular</span>}
                    <p className="monitor-name" id={'monitor-' + plan.id + '-title'}>{plan.name}</p>
                    <p className="monitor-price">{plan.price}<span className="price-sub-inline">{plan.per}</span></p>
                    <p className="monitor-total">{plan.total}</p>
                  </div>

                  <div className="monitor-subscribe-wrap">
                    <a className="btn btn-dark monitor-subscribe" href={plan.dmHref} target="_blank" rel="noopener noreferrer">
                      Subscribe
                    </a>
                    <p className="pricing-helper">Send &quot;{plan.enroll}&quot; in DM to enroll. UPI after confirmation.</p>
                  </div>

                  {allSections.map((section) => (
                    <div className="monitor-section" key={section.title}>
                      <p className="monitor-section-title">{section.title}</p>
                      <ul className="monitor-features">
                        {section.rows.map((row) => (
                          <FeatureRow
                            key={row.key}
                            row={row}
                            planId={plan.id}
                            helpOpen={helpOpen}
                            setHelpOpen={setHelpOpen}
                          />
                        ))}
                      </ul>
                    </div>
                  ))}
                </article>
              ))}
            </div>

            <p className="pricing-note">Payments are taken on UPI after DM confirmation. No hidden charges. Suggestions are guidance, results depend on your content and consistency — no income/views guarantee.</p>
          </div>
        </section>
      </main>

      <Footer />
      <ChatBot />
    </>
  );
}
