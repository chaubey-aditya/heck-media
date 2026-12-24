import React, { useState } from 'react';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import ChatBot from './ChatBot.jsx';

export default function Refunds() {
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
              <h1>Refund &amp; Cancellation Policy</h1>
            </div>
            <div className="about-card">
              <p>Request a refund within 7 days of payment or before delivery, whichever is earlier, by email to adi.personal.works27@gmail.com.</p>

              <h2 className="legal-h">Rs37 report with suggestions</h2>
              <p>Full refund if work has not started or the report is not delivered.</p>

              <h2 className="legal-h">Campaign advance</h2>
              <p>Refund before creator booking or content start. After start, minus work done.</p>

              <h2 className="legal-h">Non-refundable</h2>
              <ul className="tick-list">
                <li>Delivered report.</li>
                <li>Used monitoring period.</li>
                <li>Published content.</li>
              </ul>

              <h2 className="legal-h">Approved refunds</h2>
              <p>Approved refunds go to the original UPI within 5–7 working days.</p>

              <h2 className="legal-h">Digital service</h2>
              <p>This is a digital service. No shipping. No auto-debit or auto-renew. Monitoring can be cancelled anytime by DM or email before renewal, with no cancellation fee. Payment is made on UPI after DM confirmation.</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ChatBot />
    </>
  );
}