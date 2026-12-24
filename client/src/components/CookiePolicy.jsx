import React, { useState } from 'react';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import ChatBot from './ChatBot.jsx';

export default function CookiePolicy() {
  const [signedIn, setSignedIn] = useState(false);
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header innerPage={true} signedIn={signedIn} />
      <main id="main">
        <section className="section" id="cookie-policy">
          <div className="container narrow">
            <div className="section-head">
              <p className="eyebrow"><span className="dot" aria-hidden="true"></span>Legal</p>
              <h1>Cookie Policy</h1>
              <p className="micro-note">Last updated 24 December 2026.</p>
            </div>
            <div className="about-card">
              <h2 className="legal-h">1. Intro</h2>
              <p>Heck Media ("we") uses cookies and similar browser storage on https://heckmedia.in. This page explains what they are, which ones we use, and how you can control them.</p>

              <h2 className="legal-h">2. What are cookies?</h2>
              <p>Cookies are small text files a website saves in your browser. We also use local storage, which works in a similar way.</p>

              <h2 className="legal-h">3. Why we use them</h2>
              <p>We use them to keep you signed in, to remember your cookie choice, and — only if you accept — to understand how visitors use the site so we can improve it.</p>

              <h2 className="legal-h">4. Types of cookies and storage we use</h2>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--line)' }}>
                      <th style={{ textAlign: 'left', padding: '0.5rem 0.4rem', fontWeight: 700 }}>Type</th>
                      <th style={{ textAlign: 'left', padding: '0.5rem 0.4rem', fontWeight: 700 }}>What it does</th>
                      <th style={{ textAlign: 'left', padding: '0.5rem 0.4rem', fontWeight: 700 }}>Examples on this site</th>
                      <th style={{ textAlign: 'left', padding: '0.5rem 0.4rem', fontWeight: 700 }}>How long</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid var(--line)', verticalAlign: 'top' }}>
                      <td style={{ padding: '0.5rem 0.4rem', fontWeight: 600 }}>Essential</td>
                      <td style={{ padding: '0.5rem 0.4rem', color: 'var(--muted)' }}>Needed for the site to work. Cannot be switched off in our banner; the site may not work properly without them.</td>
                      <td style={{ padding: '0.5rem 0.4rem', color: 'var(--muted)' }}>Login session (Google sign-in via Supabase), security, remembering your Accept/Reject choice.</td>
                      <td style={{ padding: '0.5rem 0.4rem', color: 'var(--muted)' }}>Session / until you sign out or clear storage.</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid var(--line)', verticalAlign: 'top' }}>
                      <td style={{ padding: '0.5rem 0.4rem', fontWeight: 600 }}>Analytics</td>
                      <td style={{ padding: '0.5rem 0.4rem', color: 'var(--muted)' }}>Only after you tap Accept: pages visited, device/browser type and approximate location, to improve the site. Not loaded at all if you tap Reject.</td>
                      <td style={{ padding: '0.5rem 0.4rem', color: 'var(--muted)' }}>Google Analytics 4 and Google Tag Manager.</td>
                      <td style={{ padding: '0.5rem 0.4rem', color: 'var(--muted)' }}>Per Google's default retention.</td>
                    </tr>
                    <tr style={{ verticalAlign: 'top' }}>
                      <td style={{ padding: '0.5rem 0.4rem', fontWeight: 600 }}>Advertising</td>
                      <td style={{ padding: '0.5rem 0.4rem', color: 'var(--muted)' }}>We do NOT use advertising or targeted-ads cookies. No Flash cookies.</td>
                      <td style={{ padding: '0.5rem 0.4rem', color: 'var(--muted)' }}>None.</td>
                      <td style={{ padding: '0.5rem 0.4rem', color: 'var(--muted)' }}>Not applicable.</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p>We do not use session-replay or keystroke-recording cookies or tools.</p>

              <h2 className="legal-h">5. How you can control cookies</h2>
              <ul className="tick-list">
                <li><strong>Our banner:</strong> analytics loads only after you tap Accept. If you tap Reject, analytics is not loaded, and you can still use the full site.</li>
                <li><strong>Browser settings:</strong> you can block or delete cookies in your browser (Chrome, Safari, Firefox, Edge). Check your browser's help or settings for how to do this.</li>
                <li><strong>Clearing browser data:</strong> clearing this site's cookies or browser storage resets your choice, and the banner shows again.</li>
              </ul>

              <h2 className="legal-h">6. Changes to this policy</h2>
              <p>We may update this policy from time to time. When we do, the date at the top of this page changes.</p>

              <h2 className="legal-h">7. Contact</h2>
              <p>Email: adi.personal.works27@gmail.com. Phone: +91 7827813368.</p>
              <p>Grievance Officer: Aditya Chaubey (Founder), adi.personal.works27@gmail.com, +91 7827813368.</p>
              <p>See also our <a href="/privacy">Privacy Policy</a>.</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ChatBot />
    </>
  );
}
