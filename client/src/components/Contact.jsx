import React, { useState } from 'react';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import ChatBot from './ChatBot.jsx';

export default function Contact() {
  const [signedIn, setSignedIn] = useState(false);
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header innerPage={true} signedIn={signedIn} />
      <main id="main">
        <section className="section">
          <div className="container narrow">
            <div className="section-head">
              <p className="eyebrow"><span className="dot" aria-hidden="true"></span>Contact</p>
              <h1>Contact Heck Media for Creator Campaigns &amp; Brand Deals</h1>
            </div>
            <div className="about-card">
              <p><strong>Email:</strong> <a href="mailto:adi.personal.works27@gmail.com">adi.personal.works27@gmail.com</a></p>
              <p><strong>Phone:</strong> +91 7827813368</p>
              <p><strong>Instagram:</strong> <a href="https://instagram.com/heckmedia.in" target="_blank" rel="noopener noreferrer">@heckmedia.in</a></p>
              <h2 className="legal-h">Grievance officer</h2>
              <p>Aditya Chaubey, Founder. Email: adi.personal.works27@gmail.com. Phone: +91 7827813368. Response within 48 hours; resolution within 30 days.</p>
              <p className="micro-note">We reply on Instagram DM and email. No postal address.</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ChatBot />
    </>
  );
}