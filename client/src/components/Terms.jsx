import React, { useEffect, useState } from 'react';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import ChatBot from './ChatBot.jsx';

export default function Terms() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => { document.title = 'Terms — Heck Media'; }, []);
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header innerPage={true} signedIn={signedIn} />
      <main id="main">
        <section className="section">
          <div className="container narrow">
            <div className="section-head">
              <p className="eyebrow"><span className="dot" aria-hidden="true"></span>Legal</p>
              <h1>Terms of Service</h1>
              <p className="micro-note">Effective date: 23 Dec 2026. Changes are announced on this page.</p>
            </div>
            <div className="about-card">
              <h3>Services</h3>
              <p>Heck Media manages regional nano and micro influencers and runs influencer campaigns for brands. Services include influencer matching, brief and approval support, ASCI disclosure checks, and honest outcome reports.</p>

              <h3>Influencers</h3>
              <ul className="tick-list">
                <li>20% commission only on deals Heck Media brings. Zero upfront fee.</li>
                <li>Non-exclusive: you can work with other brands.</li>
                <li>Paid within 7 days after content approval and brand payment received.</li>
                <li>One free analytics report per account.</li>
                <li>Rs37 for the report with suggestions.</li>
                <li>Rs37 for monitoring if work not started or report not delivered (see Refunds).</li>
              </ul>

              <h3>Brands</h3>
              <ul className="tick-list">
                <li>25% management fee, shown separately from influencer spend.</li>
                <li>50–100% advance.</li>
                <li>Usage rights and whitelisting are extra and agreed in writing.</li>
                <li>One free page audit per account.</li>
              </ul>

              <h3>No guarantees</h3>
              <p>We do not guarantee views, sales or income. We commit to a clear process. Earnings depend on influencer performance, profile, niche, views and brand deals, and are not guaranteed.</p>

              <h3>Disclosure</h3>
              <p>Influencers must follow ASCI paid-partnership disclosure rules. You must provide true information.</p>

              <h3>Content and IP</h3>
              <p>Content IP stays with the influencer. Brand usage is only as agreed in writing.</p>

              <h3>Liability</h3>
              <p>Liability is limited to the fees paid for that service.</p>

              <h3>Pricing and taxes</h3>
              <p>Prices shown are final payable amounts; taxes, if applicable, will be shown before payment confirmation.</p>

              <h3>Law and disputes</h3>
              <p>Indian law applies. Disputes are first discussed by email.</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ChatBot />
    </>
  );
}