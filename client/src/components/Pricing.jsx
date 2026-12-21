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

export default function Pricing() {
  useReveal();
  const [signedIn, setSignedIn] = useState(false);
  const [freeReceived, setFreeReceived] = useState(false);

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

            <div className="price-grid pricing-plans">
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

              <article className="price-card pricing-card reveal">
                <p className="price-tag">24/7 Handle Monitoring</p>
                <p className="price-big">₹299<span className="price-sub-inline">/month</span></p>
                <p className="price-sub">Monthly</p>
                <ul className="tick-list">
                  <li>Handle monitored 24/7</li>
                  <li>Analytics report with suggestions</li>
                  <li>Alerts on spikes and drops</li>
                  <li>Monthly review</li>
                </ul>
                <div className="pricing-action">
                  <a className="btn btn-dark" id="plan-monitor-enroll" href="https://ig.me/m/heck_media" target="_blank" rel="noopener noreferrer">Enroll — ₹299/month</a>
                  <p className="pricing-helper">Send &quot;MONITOR&quot; in DM to enroll.</p>
                </div>
              </article>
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
