import React, { useEffect, useState } from 'react';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import ChatBot from './ChatBot.jsx';

export default function About() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => { document.title = 'About Us — Heck Media'; }, []);
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header innerPage={true} signedIn={signedIn} />
      <main id="main">
        <section className="section">
          <div className="container narrow">
            <div className="section-head">
              <p className="eyebrow"><span className="dot" aria-hidden="true"></span>About</p>
              <h1>About Heck Media</h1>
            </div>
            <div className="about-card">
              <p><strong>Heck Media</strong> is an AI Creative Influencer Management Agency in India. It manages regional nano and micro influencers in beauty, fashion, lifestyle and food, and connects them with brands and local businesses.</p>
              <p>Model: influencers pay a 20% commission only on deals Heck Media brings; brands pay a 25% management fee shown separately. Written terms first. Influencers paid within 7 days after content approval and brand payment received. Non-exclusive.</p>
              <p>Founder: Aditya Chaubey.</p>
              <p>Honest early-stage note: Heck Media is in a pilot stage and is onboarding its first pilot influencers and brands. Real case studies will be published with permission after first campaigns.</p>
              <p>Contact: <a href="mailto:adi.personal.works27@gmail.com">adi.personal.works27@gmail.com</a>, +91 7827813368, <a href="https://instagram.com/heck_media" target="_blank" rel="noopener noreferrer">@heck_media on Instagram</a>.</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ChatBot />
    </>
  );
}