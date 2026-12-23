import React, { useEffect, useState } from 'react';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import ChatBot from './ChatBot.jsx';

export default function Privacy() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => { document.title = 'Privacy Policy — Heck Media'; }, []);
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header innerPage={true} signedIn={signedIn} />
      <main id="main">
        <section className="section" id="privacy">
          <div className="container narrow">
            <div className="section-head">
              <p className="eyebrow"><span className="dot" aria-hidden="true"></span>Legal</p>
              <h1>Privacy Policy</h1>
              <p className="micro-note">Effective date: 23 Dec 2026. Changes are announced on this page.</p>
            </div>
            <div className="about-card">
              <h3>Who we are</h3>
              <p>Heck Media is an AI Creative Influencer Management Agency in India. Legal name: Heck Media. Support and grievance contact: Aditya Chaubey (Founder), adi.personal.works27@gmail.com, +91 7827813368.</p>

              <h3>Data we collect</h3>
              <ul className="tick-list">
                <li><strong>Google account data via Supabase Auth:</strong> your name, email and profile photo when you sign in with Google.</li>
                <li><strong>Influencer form fields:</strong> Instagram handle, niche, city, public/private status.</li>
                <li><strong>Business form fields:</strong> business name, category, state, city, contact email, WhatsApp number, Instagram handle.</li>
                <li><strong>Rate card:</strong> your rates and notes if you add them.</li>
                <li><strong>Instagram handle and Insights screenshots:</strong> sent by you in DM when your account is private.</li>
                <li><strong>Analytics:</strong> only after you accept cookies. GA4 (G-TLK1N4F56K) and GTM (GTM-TXCCR4T3) load only after consent.</li>
              </ul>
              <p>We do not collect passwords, OTPs, bank details or payment credentials. Google is the only sign-in.</p>

              <h3>Why we collect it</h3>
              <p>To prepare your free analytics report or page audit, to contact you about campaigns and reports, to share your rate card with brands for deals, and to run the site.</p>

              <h3>Sharing</h3>
              <ul className="tick-list">
                <li>Supabase for storage and authentication.</li>
                <li>Google OAuth plus GA4/GTM only after cookie consent.</li>
                <li>Vercel for hosting and logs.</li>
                <li>Instagram/Meta only when you click a link or send a DM.</li>
                <li>The chatbot is prewritten in the browser and stores nothing.</li>
              </ul>

              <h3>Retention</h3>
              <p>Account and form data are kept until you ask for deletion, or for 24 months after last activity, then deleted. Analytics follow Google's default retention.</p>

              <h3>Your rights</h3>
              <p>You can ask to access, correct or delete your data by email. Grievance officer: Aditya Chaubey, Founder, adi.personal.works27@gmail.com, +91 7827813368. We acknowledge within 48 hours and resolve within 30 days.</p>

              <h3>Cookies</h3>
              <p>We use cookies only for analytics, and only after you accept. Your choice is saved on your device. To change it, clear this site's cookies or browser storage and reload. Rejecting cookies keeps the full site working with no analytics.</p>

              <h3>Age</h3>
              <p>This service is for people aged 18 and above.</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ChatBot />
    </>
  );
}