import React, { useEffect, useState } from 'react';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import ChatBot from './ChatBot.jsx';
import { useReveal } from '../lib/useReveal.js';
import { configured, getClient } from '../lib/supabase.js';

export default function Services() {
  useReveal();
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    document.title = 'Services — Heck Media';
  }, []);

  useEffect(() => {
    if (!configured) return;
    let active = true;
    let subscription = null;
    getClient().then((client) => {
      if (!active) return;
      subscription = client.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_OUT' || !session || !session.user) setSignedIn(false);
        else if (session && session.user) setSignedIn(true);
      });
      return client.auth.getSession();
    }).then((res) => {
      if (!active) return;
      const session = res && res.data ? res.data.session : null;
      if (session && session.user) setSignedIn(true);
    }).catch(() => { /* login optional */ });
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
      <Header servicesPage={true} signedIn={signedIn} />

      <main id="main">
        <section className="section" id="services" aria-labelledby="services-title">
          <div className="container">
            <div className="section-head center">
              <p className="eyebrow"><span className="dot" aria-hidden="true"></span>Services</p>
              <h1 id="services-title">What Heck Media does.</h1>
              <p className="lead">We manage regional nano and micro influencers and run influencer campaigns for brands. Clear terms, written agreements, honest reports.</p>
            </div>

            <div className="feature-grid">
              <article className="feature reveal">
                <h3>Influencer campaigns</h3>
                <p>Reviewed regional influencers matched to your brief, with one contract and one invoice for the whole package.</p>
              </article>
              <article className="feature reveal">
                <h3>Free 1:1 consultancy</h3>
                <p>Brands can book a free one-to-one consultancy. We suggest the right influencer mix and package type. No pressure, no rush.</p>
              </article>
              <article className="feature reveal">
                <h3>Free analytics report</h3>
                <p>Influencers can request a one-time free analytics report for their profile, with honest next steps.</p>
              </article>
              <article className="feature reveal">
                <h3>Collab management</h3>
                <p>We handle briefs, drafts, approval, ASCI disclosure checks and payment within 7 days after approval.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="section alt" id="pricing-entry" aria-labelledby="pricing-entry-title">
          <div className="container center">
            <div className="section-head center">
              <p className="eyebrow">Pricing</p>
              <h2 id="pricing-entry-title">Analytics plans and monitoring</h2>
              <p className="lead">See our analytics plans, free report and handle monitoring options.</p>
            </div>
            <div className="cta-row center-row">
              <a className="btn btn-dark" href="/pricing">View pricing →</a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <ChatBot />
    </>
  );
}
