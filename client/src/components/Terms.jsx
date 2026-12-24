import React, { useState } from 'react';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import ChatBot from './ChatBot.jsx';

export default function Terms() {
  const [signedIn, setSignedIn] = useState(false);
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
              <h2 className="legal-h">Services</h2>
              <p>Heck Media manages regional nano and micro creators and runs creator campaigns for brands. Services include creator matching, brief and approval support, ASCI disclosure checks, and honest outcome reports.</p>

              <h2 className="legal-h">Creators</h2>
              <ul className="tick-list">
                <li>20% commission only on deals Heck Media brings. Zero upfront fee.</li>
                <li>Non-exclusive: you can work with other brands.</li>
                <li>Paid within 7 days after content approval and brand payment received.</li>
                <li>One free analytics report per account.</li>
                <li>Rs37 for the report with suggestions.</li>
                <li>Rs37 for monitoring if work not started or report not delivered (see Refunds).</li>
              </ul>

              <h2 className="legal-h">Brands</h2>
              <ul className="tick-list">
                <li>25% management fee, shown separately from creator spend.</li>
                <li>50–100% advance.</li>
                <li>Usage rights and whitelisting are extra and agreed in writing.</li>
                <li>One free page audit per account.</li>
              </ul>

              <h2 className="legal-h">No guarantees</h2>
              <p>We do not guarantee views, sales or income. We commit to a clear process. Earnings depend on creator performance, profile, niche, views and brand deals, and are not guaranteed.</p>

              <h2 className="legal-h">Disclosure</h2>
              <p>Creators must follow ASCI paid-partnership disclosure rules. You must provide true information.</p>

              <h2 className="legal-h">Content and IP</h2>
              <p>Content IP stays with the creator. Brand usage is only as agreed in writing.</p>

              <h2 className="legal-h">Liability</h2>
              <p>Liability is limited to the fees paid for that service.</p>

              <h2 className="legal-h">Pricing and taxes</h2>
              <p>Prices shown are final payable amounts; taxes, if applicable, will be shown before payment confirmation.</p>

              <h2 className="legal-h">Eligibility</h2>
              <p>You must be 18 years or older to create an account or use our services.</p>

              <h2 className="legal-h">Monitoring plans</h2>
              <p>Monitoring plans do not auto-renew and there is no auto-debit or e-mandate. Renewal happens only after you confirm and pay. You may cancel monitoring anytime by DM or email before renewal, with no cancellation fee. We will remind and confirm before any renewal payment request.</p>

              <h2 className="legal-h">Law and disputes</h2>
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