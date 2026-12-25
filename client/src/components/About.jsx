import React, { useState } from 'react';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import ChatBot from './ChatBot.jsx';

export default function About() {
  const [signedIn, setSignedIn] = useState(false);
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header innerPage={true} signedIn={signedIn} />
      <main id="main">
        <section className="section">
          <div className="container narrow">
            <div className="section-head">
              <p className="eyebrow"><span className="dot" aria-hidden="true"></span>About</p>
              <h1>About Heck Media — Creator Management Agency in India</h1>
            </div>
            <div className="about-card">
              <h2>What we do</h2>
              <p><strong>Heck Media</strong> is an AI-Powered Creative Influencer Management Agency in India. It manages regional nano and micro creators in beauty, fashion, lifestyle, food, fitness, travel, parenting and tech, and connects them with brands and local businesses.</p>
              <h2>How we charge</h2>
              <p>Model: creators pay a 20% commission only on deals Heck Media brings; brands pay a 25% management fee shown separately. Written terms first. Creators paid within 7 days after content approval and brand payment received. Non-exclusive.</p>
              <h2>Who we help</h2>
              <ul className="tick-list">
                <li><strong>For creators:</strong> free to join, 20% commission only on deals Heck Media brings, 80% kept, non-exclusive, written terms first, paid within 7 days after approval.</li>
                <li><strong>For brands:</strong> reviewed regional creators, one contract and one invoice, brief and approval support, ASCI disclosure checks, honest outcome reports, and a 25% management fee shown separately from creator spend.</li>
                <li><strong>Package types:</strong> Starter creator bundle, Growth bundle and Launch bundle. Each is described by what it includes. Price is decided with you after we understand your goal — no rush.</li>
                <li><strong>Free ways to start:</strong> a 1:1 free consultancy for brands and a one-time free analytics report for creators.</li>
                <li><strong>How to start:</strong> send <strong>JOIN</strong> (creators) or <strong>BRAND</strong> (brands) in an Instagram DM to <a className="link-gold" href="https://instagram.com/heckmedia.in" target="_blank" rel="noopener noreferrer">@heckmedia.in on Instagram (opens in a new tab)</a>, or visit <a className="link-gold" href="https://heckmedia.in/">heckmedia.in</a>.</li>
              </ul>
              <p className="micro-note">Ask about services, package types, percentages, free consultancy, the free analytics report or how to join. No internal or private details are shared.</p>
              <h2>Founder</h2>
              <p>Founder: Aditya Chaubey.</p>
              <h2>Pilot stage</h2>
              <p>Honest early-stage note: Heck Media is in a pilot stage and is onboarding its first pilot creators and brands. Real case studies will be published with permission after first campaigns.</p>
              <h2>Contact</h2>
              <p>Contact: <a href="mailto:adi.personal.works27@gmail.com">adi.personal.works27@gmail.com</a>, +91 7827813368, <a href="https://instagram.com/heckmedia.in" target="_blank" rel="noopener noreferrer">@heckmedia.in on Instagram</a>.</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ChatBot />
    </>
  );
}