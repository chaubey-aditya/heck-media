import React, { useState } from 'react';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import ChatBot from './ChatBot.jsx';

export default function Privacy() {
  const [signedIn, setSignedIn] = useState(false);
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
              <h2 className="legal-h">Who we are</h2>
              <p>Heck Media is an AI-Powered Creative Influencer Management Agency in India. Legal name: Heck Media. Support and grievance contact: Aditya Chaubey (Founder), adi.personal.works27@gmail.com, +91 7827813368.</p>

              <h2 className="legal-h">Data we collect</h2>
              <ul className="tick-list">
                <li><strong>Google account data via Supabase Auth:</strong> your name, email and profile photo when you sign in with Google.</li>
              <li><strong>Account data:</strong> your name, email, account type (Influencer or Business) and 18+ confirmation when you sign up or log in.</li>
              <li><strong>Password:</strong> your password is handled by our auth provider with secure hashing. Heck Media cannot see or read it.</li>
              <li><strong>Session:</strong> after login a signed session token (JWT) is stored in your browser to keep you logged in. It is used only to verify your session.</li>
                <li><strong>Creator form fields:</strong> Instagram handle, niche, city, public/private status.</li>
                <li><strong>Business form fields:</strong> business name, category, state, city, contact email, WhatsApp number, Instagram handle.</li>
                <li><strong>Rate card:</strong> your rates and notes if you add them.</li>
                <li><strong>Instagram handle and Insights screenshots:</strong> sent by you in DM when your account is private.</li>
                <li><strong>Analytics:</strong> only after you accept cookies. GA4 (G-TLK1N4F56K) and GTM (GTM-TXCCR4T3) load only after consent.</li>
              </ul>
              <p>Passwords are stored only as secure hashes by our auth provider. We do not collect OTPs, bank details or payment credentials.</p>

              <h2 className="legal-h">Why we collect it</h2>
              <p>To prepare your free analytics report or page audit, to contact you about campaigns and reports, to share your rate card with brands for deals, and to run the site.</p>

              <h2 className="legal-h">Sharing</h2>
              <ul className="tick-list">
                <li>Supabase for storage and authentication.</li>
                <li>Google OAuth plus GA4/GTM only after cookie consent.</li>
                <li>Vercel for hosting and logs.</li>
                <li>Instagram/Meta only when you click a link or send a DM.</li>
                <li>The chatbot is prewritten in the browser and stores nothing.</li>
              </ul>

              <h2 className="legal-h">Retention</h2>
              <p>Account and form data are kept until you ask for deletion, or for 24 months after last activity, then deleted. Analytics follow Google's default retention.</p>

              <h2 className="legal-h">Your rights</h2>
              <p>You can ask to access, correct or delete your data by email. Grievance officer: Aditya Chaubey, Founder, adi.personal.works27@gmail.com, +91 7827813368. We acknowledge within 48 hours and resolve within 30 days.</p>

              <h2 className="legal-h">Cookies</h2>
              <p>We use cookies only for analytics, and only after you accept. Your choice is saved on your device. To change it, clear this site's cookies or browser storage and reload. Rejecting cookies keeps the full site working with no analytics.</p>

              <h2 className="legal-h">Age</h2>
              <p>This service is for people aged 18 and above.</p>

              <h2 className="legal-h">Children</h2>
              <p>Accounts are for adults aged 18 and above. We do not knowingly collect data from children under 18. If a child's data was shared with us, contact the grievance email above and we will delete it.</p>

              <h2 className="legal-h">No session replay</h2>
              <p>We do not use session-replay or keystroke-recording tools. Analytics loads only after you accept cookies.</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ChatBot />
    </>
  );
}