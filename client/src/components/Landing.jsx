import React, { useCallback, useEffect, useRef, useState } from 'react';
import Header from './Header.jsx';
import AuthModal from './AuthModal.jsx';
import ChatBot from './ChatBot.jsx';
import { useReveal } from '../lib/useReveal.js';
import { configured, getClient, urlAuthError } from '../lib/supabase.js';

function HeroVisual() {
  const sceneRef = useRef(null);
  const heroRef = useRef(null);
  const copyRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(pointer: fine)');
    const scene = sceneRef.current;
    const hero = heroRef.current;
    const heroCopy = copyRef.current;
    const canvas = canvasRef.current;
    const layers = Array.prototype.slice.call(document.querySelectorAll('.layer'));
    const cleanups = [];

    /* Header state + hero copy parallax */
    let scrollTicking = false;
    const onScroll = () => {
      if (hero && heroCopy && !reduceMotion.matches) {
        const offset = Math.min(window.scrollY, 520) * 0.06;
        heroCopy.style.setProperty('--py-copy', offset.toFixed(1) + 'px');
      }
      scrollTicking = false;
    };
    const onScrollWrap = () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(onScroll);
      }
    };
    window.addEventListener('scroll', onScrollWrap, { passive: true });
    cleanups.push(() => window.removeEventListener('scroll', onScrollWrap));

    /* Tilt + layer parallax */
    let targetX = 6, targetY = -10;
    let currentX = 6, currentY = -10;
    let tiltRaf = 0, tiltActive = false;

    const applyScene = () => {
      if (!scene) return;
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      scene.style.setProperty('--rx', currentX.toFixed(2) + 'deg');
      scene.style.setProperty('--ry', currentY.toFixed(2) + 'deg');
      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        tiltRaf = window.requestAnimationFrame(applyScene);
      } else {
        tiltActive = false;
        tiltRaf = 0;
      }
    };
    const nudgeTilt = () => {
      if (!tiltActive) {
        tiltActive = true;
        tiltRaf = window.requestAnimationFrame(applyScene);
      }
    };
    const setLayerParallax = (px, py) => {
      for (let i = 0; i < layers.length; i++) {
        const depth = parseFloat(layers[i].getAttribute('data-depth')) || 12;
        layers[i].style.setProperty('--tx', (px * depth).toFixed(1) + 'px');
        layers[i].style.setProperty('--ty', (py * depth).toFixed(1) + 'px');
      }
    };

    if (scene && !reduceMotion.matches) {
      if (finePointer.matches) {
        const onPointerMove = (e) => {
          const nx = (e.clientX / window.innerWidth) - 0.5;
          const ny = (e.clientY / window.innerHeight) - 0.5;
          targetY = -10 + nx * 22;
          targetX = 6 - ny * 16;
          setLayerParallax(-nx * 0.55, -ny * 0.55);
          nudgeTilt();
        };
        const onPointerLeave = () => {
          targetX = 6; targetY = -10;
          setLayerParallax(0, 0);
          nudgeTilt();
        };
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        document.addEventListener('pointerleave', onPointerLeave);
        cleanups.push(() => {
          window.removeEventListener('pointermove', onPointerMove);
          document.removeEventListener('pointerleave', onPointerLeave);
        });
      }

      let heroVisible = true;
      let pRaf = false;
      let pIo = null;
      const onScrollParallax = () => {
        if (!heroVisible || pRaf) return;
        pRaf = true;
        window.requestAnimationFrame(() => {
          const y = Math.min(window.scrollY, 600);
          setLayerParallax(0, -y * 0.0009);
          pRaf = false;
        });
      };
      window.addEventListener('scroll', onScrollParallax, { passive: true });
      cleanups.push(() => window.removeEventListener('scroll', onScrollParallax));
      if (hero && 'IntersectionObserver' in window) {
        pIo = new IntersectionObserver((entries) => {
          heroVisible = entries[0].isIntersecting;
        }, { threshold: 0.01 });
        pIo.observe(hero);
        cleanups.push(() => pIo.disconnect());
      }
    }

    /* Gold dust particles (optional, capped, light) */
    let dustRaf = 0;
    let dustIo = null;
    if (canvas && hero && !reduceMotion.matches) {
      const ctx = canvas.getContext && canvas.getContext('2d');
      if (ctx && window.requestAnimationFrame) {
        const MAX = 40;
        let W = 0, H = 0;
        let particles = [];
        let dustOn = false;
        let tabVisible = !document.hidden;

        const makeParticle = () => ({
          x: Math.random() * W,
          y: Math.random() * H,
          r: 0.8 + Math.random() * 1.8,
          vx: (Math.random() - 0.5) * 0.18,
          vy: -0.08 - Math.random() * 0.22,
          a: 0.15 + Math.random() * 0.5,
          p: Math.random() * Math.PI * 2
        });

        const resize = () => {
          const rect = canvas.getBoundingClientRect();
          W = Math.max(1, rect.width);
          H = Math.max(1, rect.height);
          canvas.width = Math.floor(W);
          canvas.height = Math.floor(H);
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          const count = Math.min(MAX, Math.max(12, Math.round(W / 26)));
          particles = [];
          for (let i = 0; i < count; i++) particles.push(makeParticle());
        };

        const draw = () => {
          if (!dustOn || !tabVisible) { dustRaf = 0; return; }
          ctx.clearRect(0, 0, W, H);
          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.p += 0.012;
            p.x += p.vx + Math.sin(p.p) * 0.12;
            p.y += p.vy;
            if (p.y < -8) { p.y = H + 8; p.x = Math.random() * W; }
            if (p.x < -8) p.x = W + 8;
            if (p.x > W + 8) p.x = -8;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(193,154,61,' + p.a.toFixed(2) + ')';
            ctx.fill();
          }
          dustRaf = window.requestAnimationFrame(draw);
        };

        const start = () => {
          if (dustOn && tabVisible && !dustRaf) dustRaf = window.requestAnimationFrame(draw);
        };
        const stop = () => {
          if (dustRaf) { window.cancelAnimationFrame(dustRaf); dustRaf = 0; }
        };
        const syncDust = (inView) => {
          dustOn = inView && !document.hidden;
          if (dustOn) start(); else stop();
        };

        resize();
        syncDust(true);

        window.addEventListener('resize', resize, { passive: true });
        cleanups.push(() => window.removeEventListener('resize', resize));

        const onVisibility = () => {
          tabVisible = !document.hidden;
          if (document.hidden) stop();
          else if (dustOn) start();
        };
        document.addEventListener('visibilitychange', onVisibility);
        cleanups.push(() => document.removeEventListener('visibilitychange', onVisibility));

        if ('IntersectionObserver' in window) {
          dustIo = new IntersectionObserver((entries) => {
            syncDust(entries[0].isIntersecting);
          }, { threshold: 0.01 });
          dustIo.observe(canvas);
        }
      }
    }

    return () => {
      cleanups.forEach((fn) => fn());
      if (tiltRaf) window.cancelAnimationFrame(tiltRaf);
      if (dustRaf) window.cancelAnimationFrame(dustRaf);
      if (dustIo) dustIo.disconnect();
    };
  }, []);

  return (
    <section className="hero" id="top" aria-labelledby="hero-title" ref={heroRef}>
      <canvas className="dust" id="dust" aria-hidden="true" ref={canvasRef}></canvas>
      <div className="container hero-grid">
        <div className="hero-copy reveal" ref={copyRef}>
          <p className="eyebrow"><span className="dot" aria-hidden="true"></span>Influencer Management · India</p>
          <p className="hero-tagline">AI-Powered Creative Marketing Agency</p>
          <h1 id="hero-title">Regional creators.<br /><em>Transparent deals.</em></h1>
          <p className="lead">Managed micro-creator packages with transparent fees, written terms and creators paid within 7 days.</p>
          <div className="cta-row">
            <a className="btn btn-dark" href="https://ig.me/m/heck_media?text=JOIN" target="_blank" rel="noopener noreferrer" aria-label="Open a Heck Media Instagram DM to join as a creator (opens in a new tab)">DM JOIN on Instagram</a>
            <a className="btn btn-outline" href="https://ig.me/m/heck_media?text=BRAND" target="_blank" rel="noopener noreferrer" aria-label="Open a Heck Media Instagram DM for a brand campaign (opens in a new tab)">DM BRAND on Instagram</a>
          </div>
          <p className="micro-note">No upfront fee for creators. No invented numbers. Just clear terms.</p>
          <p className="micro-note">Tap JOIN or BRAND — it opens our Instagram DM.</p>
        </div>

        <div className="hero-visual reveal" id="hero-visual" aria-hidden="true">
          <div className="scene" id="scene" ref={sceneRef}>
            <div className="layer layer-back card" data-depth="14">
              <div className="card-top"><span className="chip">Brand package</span></div>
              <p className="card-title">5 creators</p>
              <ul className="mini-list">
                <li>Beauty</li><li>Fashion</li><li>Lifestyle</li><li>Food</li>
              </ul>
              <p className="card-foot">Fees shown separately</p>
            </div>

            <div className="layer layer-main card" data-depth="26">
              <img className="layer-logo" src="/assets/logo.jpg" alt="" width="72" height="72" decoding="async" />
              <p className="card-kicker">Creator card</p>
              <p className="card-title">Onboarded</p>
              <ul className="mini-list">
                <li>Written terms</li>
                <li>Media kit + rate card</li>
                <li>Non-exclusive</li>
              </ul>
              <p className="card-foot gold">Heck Media</p>
            </div>

            <div className="layer layer-top card" data-depth="38">
              <div className="card-top"><span className="chip gold-chip">Payment</span></div>
              <p className="card-title"><span className="gold">₹</span> Paid in 7 days</p>
              <p className="card-foot">After campaign sign-off</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const SWIPE_CARDS = [
  {
    key: 'consultancy',
    className: 'swipe-card swipe-card-main',
    title: 'Free 1:1 consultancy',
    tag: 'For brands',
    heading: 'Book a 1:1 free consultancy',
    text: 'Talk to us one to one about your brand goal. We will suggest the right creator mix, package type and next step. No pressure and no rush.',
    ticks: ['Free 1:1 meeting for brands', 'Clear advice on creators and package type', 'Decide only when it feels right'],
    cta: { href: 'https://ig.me/m/heck_media?text=BRAND', label: 'Book free consultancy', aria: 'Book a free 1:1 consultancy by opening a Heck Media Instagram DM for brands (opens in a new tab)' }
  },
  {
    key: 'analytics',
    className: 'swipe-card swipe-card-gold',
    title: 'Free analytics report',
    tag: 'For creators',
    heading: 'Get a one-time free analytics report',
    text: 'Send JOIN and we will look at your creator profile. You get a one-time free analytics report with clear, honest next steps for your content and rates.',
    ticks: ['One-time free report for creators', 'Simple notes on views, content and pricing', 'No upfront fee and no obligation'],
    cta: { href: 'https://ig.me/m/heck_media?text=JOIN', label: 'Get free analytics report', aria: 'Request a free analytics report by opening a Heck Media Instagram DM for creators (opens in a new tab)' }
  },
  {
    key: 'earn',
    className: 'swipe-card swipe-card-earn',
    title: 'What creators can earn',
    tag: 'For creators',
    heading: 'What creators can earn — Up to Rs30,000 a month*',
    chips: ['Paid for every collab', 'Payouts to UPI or bank'],
    text: 'Join free. You keep 80% of every deal Heck Media brings you, and you pay 20% commission only on those deals. No upfront fee.',
    footnote: '*Earnings depend on creator performance, profile, niche, views and brand deals. Not guaranteed.',
    cta: { href: 'https://ig.me/m/heck_media?text=JOIN', label: 'DM JOIN on Instagram', aria: 'Join Heck Media as a creator by opening an Instagram DM (opens in a new tab)' }
  },
  {
    key: 'managed',
    className: 'swipe-card swipe-card-managed',
    title: 'We manage your collabs',
    tag: 'For creators',
    heading: 'We manage your collabs — and get you paid',
    text: 'Heck Media manages your brand collabs end to end, so you can focus on making content.',
    ticks: [
      'Negotiation handled for you',
      'Written terms before you shoot',
      'Payment within 7 days after approval',
      'Zero upfront fee and non-exclusive',
      '20% commission only on deals we bring'
    ],
    cta: { href: 'https://ig.me/m/heck_media?text=JOIN', label: 'DM JOIN on Instagram', aria: 'Join Heck Media as a creator by opening an Instagram DM (opens in a new tab)' }
  }
];

function SwipeDeck() {
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const stageRef = useRef(null);
  const count = SWIPE_CARDS.length;
  const touch = useRef({ x: 0, y: 0, on: false });

  const goTo = useCallback((i) => {
    setIndex(((i % count) + count) % count);
  }, [count]);
  const go = useCallback((step) => {
    setIndex((prev) => ((prev + step + count) % count));
  }, [count]);

  useEffect(() => { setReady(true); }, []);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); go(-1); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); go(1); }
    else if (e.key === 'Home') { e.preventDefault(); goTo(0); }
    else if (e.key === 'End') { e.preventDefault(); goTo(count - 1); }
  };

  const onTouchStart = (e) => {
    if (!e.touches || e.touches.length !== 1) return;
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, on: true };
  };
  const onTouchEnd = (e) => {
    if (!touch.current.on) return;
    touch.current.on = false;
    const t = e.changedTouches && e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - touch.current.x;
    const dy = t.clientY - touch.current.y;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)) return;
    go(dx < 0 ? 1 : -1);
  };

  return (
    <div className={'swipe-deck' + (ready ? ' swipe-ready' : '')} id="swipe-deck" role="region" aria-roledescription="carousel" aria-label="Free consultancy, free analytics report and package cards" onKeyDown={onKeyDown}>
      <div className="swipe-stage" id="swipe-stage" tabIndex={0} ref={stageRef} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onTouchCancel={() => { touch.current.on = false; }}>
        {SWIPE_CARDS.map((card, i) => {
          const diff = (i - index + count) % count;
          const pos = diff === 0 ? 'active' : diff === 1 ? 'next' : diff === count - 1 ? 'prev' : 'back';
          const active = diff === 0;
          return (
            <article
              key={card.key}
              className={card.className}
              data-swipe-card={i}
              data-swipe-title={card.title}
              data-pos={pos}
              aria-hidden={active ? 'false' : 'true'}
              inert={active ? undefined : ''}
            >
              <p className="price-tag">{card.tag}</p>
              <h3>{card.heading}</h3>
              {card.chips && (
                <ul className="swipe-chips" aria-label="Creator payment facts">
                  {card.chips.map((c) => <li key={c}>{c}</li>)}
                </ul>
              )}
              <p className="swipe-text">{card.text}</p>
              {card.footnote && <p className="swipe-footnote">{card.footnote}</p>}
              {card.ticks && (
                <ul className="tick-list">
                  {card.ticks.map((t) => <li key={t}>{t}</li>)}
                </ul>
              )}
              <div className="cta-row">
                <a className="btn btn-dark" href={card.cta.href} target="_blank" rel="noopener noreferrer" aria-label={card.cta.aria} tabIndex={active ? undefined : -1}>{card.cta.label}</a>
              </div>
            </article>
          );
        })}
      </div>

      <div className="swipe-controls">
        <button className="swipe-arrow" id="swipe-prev" type="button" aria-label="Show previous card" onClick={() => go(-1)}>
          <span aria-hidden="true">←</span>
        </button>
        <div className="swipe-dots" id="swipe-dots" role="group" aria-label="Choose a card">
          {SWIPE_CARDS.map((c, i) => (
            <button
              key={c.key}
              type="button"
              className={'swipe-dot' + (i === index ? ' is-active' : '')}
              aria-label={'Show card ' + (i + 1) + ' of ' + count + ': ' + c.title}
              aria-current={i === index ? 'true' : 'false'}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
        <button className="swipe-arrow" id="swipe-next" type="button" aria-label="Show next card" onClick={() => go(1)}>
          <span aria-hidden="true">→</span>
        </button>
      </div>
      <p className="swipe-live sr-only" id="swipe-live" aria-live="polite">{'Card ' + (index + 1) + ' of ' + count + ': ' + SWIPE_CARDS[index].title}</p>
      <p className="swipe-hint">On a phone: swipe left for the next card and right for the previous card. On a keyboard: use the arrow keys.</p>
    </div>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <img src="/assets/logo.jpg" alt="" width="32" height="32" loading="lazy" decoding="async" />
          <div>
            <p className="footer-name">Heck Media</p>
            <p className="footer-tagline">AI-Powered Creative Marketing Agency</p>
            <p className="footer-tag">Regional creators. Transparent deals.</p>
          </div>
        </div>
        <a className="footer-link" href="https://instagram.com/heck_media" target="_blank" rel="noopener noreferrer">Instagram · @heck_media</a>
        <p className="footer-copy">© 2026 Heck Media</p>
      </div>
    </footer>
  );
}

const FAQS = [
  {
    q: 'What does it cost creators?',
    a: 'Nothing upfront. Heck Media takes a 20% commission only on deals we bring you, so you keep 80%. There is no joining fee.'
  },
  {
    q: 'Is it exclusive?',
    a: 'No. Creators stay non-exclusive and can work with other brands. Exclusivity is only ever extra, paid for by a brand and time-bound in writing.'
  },
  {
    q: 'How fast do creators get paid?',
    a: 'Within 7 days after the campaign is approved and the brand pays on the agreed terms. Payment timing is stated in the written terms before shooting.'
  },
  {
    q: 'What is the minimum brand budget?',
    a: 'There is no fixed package price list. Tell us your goal and we suggest the right package and price. Decide only when it feels right. Creator spend is separate, with a 25% management fee shown separately. Usage rights or exclusivity are extra and time-bound.'
  },
  {
    q: 'Are the example numbers real?',
    a: 'No. Every number in the examples is illustrative only, not a client result and not your data. We prepare your real report after you DM us.'
  },
  {
    q: 'Do you guarantee views or sales?',
    a: 'No. No one can honestly guarantee views or sales. We guarantee the process: vetted creators, written terms, disclosure checks and an honest outcome report.'
  },
  {
    q: 'Do you offer free consultancy or a free analytics report?',
    a: 'Yes. Brands can book a 1:1 free consultancy by sending BRAND on Instagram. Creators can get a one-time free analytics report by sending JOIN on Instagram. No rush. Reach out when you are ready.'
  }
];

export default function Landing() {
  useReveal();
  const [signedIn, setSignedIn] = useState(false);
  const [modal, setModal] = useState({ open: false, mode: 'login', message: '', error: false });

  useEffect(() => {
    if (!configured) return;
    let active = true;
    let subscription = null;
    const errText = urlAuthError();
    getClient().then((client) => {
      if (!active) return;
      subscription = client.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_OUT') setSignedIn(false);
        else if (session && session.user) setSignedIn(true);
      });
      return client.auth.getSession();
    }).then((res) => {
      if (!active) return;
      const session = res && res.data ? res.data.session : null;
      if (session && session.user) setSignedIn(true);
      else if (errText) {
        setModal({ open: true, mode: 'login', message: 'Google login did not finish: ' + errText, error: true });
      }
    }).catch(() => { /* login optional on landing */ });
    return () => {
      active = false;
      if (subscription && subscription.data && subscription.data.subscription) {
        subscription.data.subscription.unsubscribe();
      }
    };
  }, []);

  const openAuth = (mode) => setModal({ open: true, mode: mode || 'login', message: '', error: false });
  const closeAuth = () => setModal((m) => ({ ...m, open: false }));

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header accountPage={false} signedIn={signedIn} onOpenAuth={openAuth} />

      <main id="main">
        <HeroVisual />

        {/* TRUST STRIP */}
        <section className="trust" aria-label="Our commitments">
          <div className="container">
            <ul className="trust-list">
              <li>Transparent fees</li>
              <li>Written terms</li>
              <li>Paid in 7 days</li>
              <li>Disclosure-checked</li>
            </ul>
          </div>
        </section>

        {/* 3D SWIPE CARDS: FREE WAYS TO START */}
        <section className="section swipe-section" id="start" aria-labelledby="start-title">
          <div className="container">
            <div className="section-head center">
              <p className="eyebrow">Start with zero pressure</p>
              <h2 id="start-title">Two free ways to start.</h2>
              <p className="lead">No rush. Browse the cards. Tell us your goal when you are ready, and we will suggest the right next step.</p>
            </div>
            <SwipeDeck />
          </div>
        </section>

        {/* CREATORS */}
        <section className="section reveal" id="creators" aria-labelledby="creators-title">
          <div className="container split">
            <div className="section-head">
              <p className="eyebrow">For Creators</p>
              <h2 id="creators-title">You keep more. We bring the deals.</h2>
              <p className="lead">For regional nano and micro creators who want brand work without confusing contracts or late payments.</p>
              <a className="btn btn-dark" href="https://ig.me/m/heck_media?text=JOIN" target="_blank" rel="noopener noreferrer" aria-label="Open a Heck Media Instagram DM to join as a creator (opens in a new tab)">DM JOIN on Instagram</a>
            </div>
            <ul className="feature-grid">
              <li className="feature"><h3>Zero upfront fee</h3><p>You pay nothing to join or to be matched.</p></li>
              <li className="feature"><h3>20% commission</h3><p>Only on deals we bring you. You keep 80%.</p></li>
              <li className="feature"><h3>Non-exclusive</h3><p>You stay free to work with other brands and platforms.</p></li>
              <li className="feature"><h3>Pricing guidance</h3><p>Rate advice based on your median views, not follower hype.</p></li>
              <li className="feature"><h3>Written terms first</h3><p>You see scope, deliverables and pay before you shoot.</p></li>
              <li className="feature"><h3>Paid in 7 days</h3><p>Payment within 7 days after the campaign is approved.</p></li>
              <li className="feature"><h3>Media kit help</h3><p>We help you build a simple media kit and rate card.</p></li>
            </ul>
          </div>
        </section>

        {/* BRANDS */}
        <section className="section alt reveal" id="brands" aria-labelledby="brands-title">
          <div className="container split reverse">
            <div className="section-head">
              <p className="eyebrow">For Brands</p>
              <h2 id="brands-title">Regional reach, handled end to end.</h2>
              <p className="lead">One contract and one invoice for a package of vetted regional creators.</p>
              <a className="btn btn-dark" href="https://ig.me/m/heck_media?text=BRAND" target="_blank" rel="noopener noreferrer" aria-label="Open a Heck Media Instagram DM for a brand campaign (opens in a new tab)">DM BRAND on Instagram</a>
            </div>
            <ul className="feature-grid two">
              <li className="feature"><h3>One contract, one invoice</h3><p>We handle creator coordination so your team talks to one partner.</p></li>
              <li className="feature"><h3>Vetted creators</h3><p>Regional nano and micro creators reviewed before we pitch them.</p></li>
              <li className="feature"><h3>Brief to approval</h3><p>We manage briefs, drafts and approval steps with each creator.</p></li>
              <li className="feature"><h3>ASCI disclosure checks</h3><p>We check that ads carry clear, correct disclosure before they go live.</p></li>
              <li className="feature"><h3>Outcome report</h3><p>You get a report of what ran and what happened, stated honestly.</p></li>
              <li className="feature"><h3>Fees shown separately</h3><p>Creator spend and management fee are split on the invoice.</p></li>
              <li className="feature"><h3>Start small</h3><p>Begin with one package, then add more if it fits your goals.</p></li>
            </ul>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="section reveal" id="how" aria-labelledby="how-title">
          <div className="container">
            <div className="section-head center">
              <p className="eyebrow">How it works</p>
              <h2 id="how-title">Three steps. Both sides.</h2>
            </div>
            <ol className="steps">
              <li className="step reveal">
                <span className="step-no">01</span>
                <h3>Match</h3>
                <p><strong>Creators:</strong> DM JOIN and share your niche and rates. <strong>Brands:</strong> DM BRAND and share your brief, budget and goal. We match creators to the brief.</p>
              </li>
              <li className="step reveal">
                <span className="step-no">02</span>
                <h3>Create</h3>
                <p>We share written terms with scope and pay. Creators make the content. We check drafts, approval and ASCI disclosure.</p>
              </li>
              <li className="step reveal">
                <span className="step-no">03</span>
                <h3>Report &amp; pay</h3>
                <p>Content goes live. Brands get an honest outcome report. Creators are paid within 7 days after approval.</p>
              </li>
            </ol>
          </div>
        </section>

        {/* PRICING */}
        <section className="section alt reveal" id="pricing" aria-labelledby="pricing-title">
          <div className="container">
            <div className="section-head center">
              <p className="eyebrow">Transparent pricing</p>
              <h2 id="pricing-title">Every number on the table.</h2>
            </div>
            <div className="price-grid">
              <article className="price-card reveal">
                <p className="price-tag">Creators</p>
                <p className="price-big">20%</p>
                <p className="price-sub">commission on deals we bring</p>
                <ul className="tick-list">
                  <li>You keep 80%</li>
                  <li>Zero upfront fee</li>
                  <li>Non-exclusive</li>
                </ul>
              </article>
              <article className="price-card dark reveal">
                <p className="price-tag">Brands</p>
                <p className="price-big">25%</p>
                <p className="price-sub">management fee, shown separately from creator spend</p>
                <ul className="tick-list">
                  <li>No fixed package price. It is decided with you after we understand your goal</li>
                  <li>50–100% advance</li>
                  <li>Usage rights or exclusivity: extra and time-bound</li>
                </ul>
              </article>
              <article className="price-card example reveal">
                <p className="price-tag">Example maths — not a client result</p>
                <dl className="maths">
                  <div><dt>Creator spend</dt><dd>₹20,000</dd></div>
                  <div><dt>Management fee (25%)</dt><dd>₹5,000</dd></div>
                  <div className="total"><dt>Total</dt><dd>₹25,000</dd></div>
                </dl>
                <p className="price-sub">All figures in Indian rupees. Fees are always itemised.</p>
              </article>
            </div>
            <div className="cta-row center-row">
              <a className="btn btn-outline" id="see-analytics-plans" href="/pricing">See analytics plans →</a>
            </div>
          </div>
        </section>

        {/* PLANS & PACKAGES */}
        <section className="section reveal" id="plans" aria-labelledby="plans-title">
          <div className="container">
            <div className="section-head center">
              <p className="eyebrow">Plans &amp; packages</p>
              <h2 id="plans-title">Clear plans. Both sides.</h2>
              <p className="lead">Creators join free. Brands choose a package type by goal. Price is decided with you after we understand your goal. No rush. Reach out, tell us your goal, we will suggest the right package and price — decide only when it feels right.</p>
            </div>

            <div className="sub-block">
              <h3 className="sub-title">Influencer plans</h3>
              <div className="plan-grid">
                <article className="plan-card">
                  <p className="price-tag">Representation</p>
                  <h4>Free to join</h4>
                  <ul className="tick-list">
                    <li>Non-exclusive agreement</li>
                    <li>20% commission only on deals we bring</li>
                    <li>Zero upfront fee</li>
                    <li>Part of brand campaigns, sponsorships &amp; collabs</li>
                    <li>Deals negotiated for you</li>
                    <li>Paid within 7 days</li>
                  </ul>
                </article>
                <article className="plan-card gold-card">
                  <p className="price-tag">Growth Support</p>
                  <h4>After revenue</h4>
                  <ul className="tick-list">
                    <li>Media kit</li>
                    <li>Rate card</li>
                    <li>Content and pricing guidance</li>
                  </ul>
                  <p className="plan-note">Pricing is discussed after your first deals. No upfront fee.</p>
                </article>
              </div>
              <h3 className="sub-title">How joining works</h3>
              <ol className="flow">
                <li><span>01</span>DM JOIN on Instagram</li>
                <li><span>02</span>Agreement (written, non-exclusive)</li>
                <li><span>03</span>Campaigns &amp; collabs</li>
                <li><span>04</span>Paid in 7 days</li>
              </ol>
              <div className="cta-row plan-cta">
                <a className="btn btn-dark" href="https://ig.me/m/heck_media?text=JOIN" target="_blank" rel="noopener noreferrer" aria-label="Open a Heck Media Instagram DM to join as a creator (opens in a new tab)">DM JOIN on Instagram</a>
              </div>
            </div>

            <div className="sub-block">
              <h3 className="sub-title">Brand package types by goal</h3>
              <p className="plan-note">Price is not fixed on this page. Tell us your goal and we will suggest the right package and price — no rush, decide only when it feels right.</p>
              <div className="pkg-grid">
                <article className="plan-card">
                  <p className="price-tag">Starter creator bundle</p>
                  <p className="plan-for">For cafes, restaurants and salons.</p>
                  <ul className="tick-list">
                    <li>5 regional nano or micro creators to start</li>
                    <li>Posts, reels or stories with your location</li>
                    <li>Coupon or footfall tracking if used</li>
                    <li>Honest report on content live and views</li>
                    <li>Ad creative support if you need it</li>
                  </ul>
                </article>
                <article className="plan-card">
                  <p className="price-tag">Growth bundle</p>
                  <p className="plan-for">For fashion, beauty brands and local retail.</p>
                  <ul className="tick-list">
                    <li>5–10 creators matched to your niche</li>
                    <li>Reels, stories and posts with offer-led content</li>
                    <li>Honest report: posts live, views, comments and coupon use if used</li>
                    <li>Ad creative support if you need it</li>
                  </ul>
                </article>
                <article className="plan-card gold-card">
                  <p className="price-tag">Launch bundle</p>
                  <p className="plan-for">For launches and real estate properties.</p>
                  <ul className="tick-list">
                    <li>5 creators start across relevant niches</li>
                    <li>Launch reels, posts and stories with approval before posting</li>
                    <li>Honest outcome report after the campaign</li>
                    <li>Ad creative support if you need it</li>
                  </ul>
                </article>
              </div>
              <ul className="plan-facts">
                <li>Package price is decided after we understand your goal, creators and deliverables. There is no fixed price list.</li>
                <li>Creator spend is separate. A 25% management fee is always shown separately.</li>
                <li>UGC add-on: priced per brief once the goal is clear.</li>
                <li>Monthly option: available after a repeat campaign.</li>
                <li>No rush. Ask questions first and decide when it feels right.</li>
              </ul>
              <p className="chip-label">Categories we serve</p>
              <ul className="chip-row">
                <li>Cafes</li><li>Restaurants</li><li>Salons</li><li>Real Estate</li><li>Beauty brands</li><li>Fashion</li><li>Local retail</li>
              </ul>
              <div className="cta-row plan-cta">
                <a className="btn btn-dark" href="https://ig.me/m/heck_media?text=BRAND" target="_blank" rel="noopener noreferrer" aria-label="Open a Heck Media Instagram DM for a brand campaign (opens in a new tab)">DM BRAND on Instagram</a>
              </div>
            </div>
          </div>
        </section>

        {/* PROOF & EXAMPLES */}
        <section className="section alt reveal" id="proof" aria-labelledby="proof-title">
          <div className="container">
            <div className="section-head center">
              <p className="eyebrow">Proof &amp; examples</p>
              <h2 id="proof-title">Honest examples. Real process.</h2>
              <p className="lead">We are new. We do not show fake reviews or invented results. The cards below are illustrative examples that show how our maths and reports work.</p>
            </div>

            <div className="proof-grid">
              <article className="proof-card">
                <p className="example-tag">Illustrative example — not a client result</p>
                <h3>Cafe package maths</h3>
                <p className="proof-sub">5 creators. Example fees:</p>
                <dl className="maths">
                  <div><dt>Creator fees</dt><dd>₹20,000</dd></div>
                  <div><dt>Management fee (25%)</dt><dd>₹5,000</dd></div>
                  <div className="total"><dt>Total</dt><dd>₹25,000</dd></div>
                </dl>
                <p className="proof-sub">What the report shows: posts live, views, comments, and coupon or footfall tracking if used.</p>
              </article>

              <article className="proof-card">
                <p className="example-tag">Illustrative example — not a client result</p>
                <h3>Creator reel deal</h3>
                <p className="proof-sub">One reel deal at ₹4,000:</p>
                <dl className="maths">
                  <div><dt>Creator keeps (80%)</dt><dd>₹3,200</dd></div>
                  <div><dt>Heck Media (20%)</dt><dd>₹800</dd></div>
                  <div className="total"><dt>Deal value</dt><dd>₹4,000</dd></div>
                </dl>
                <p className="proof-sub">Paid within 7 days after approval.</p>
              </article>

              <article className="proof-card">
                <p className="example-tag">Illustrative example — not a client result</p>
                <h3>Example package structure</h3>
                <ul className="tick-list">
                  <li><strong>Salon:</strong> 5 creators, one reel or post each, location tag, report after the campaign.</li>
                  <li><strong>Real estate:</strong> 5 creators, walkthrough reel per property, approval before posting, report after the campaign.</li>
                </ul>
                <p className="proof-sub">In both: creator spend and 25% management fee are shown separately.</p>
              </article>
            </div>

            <div className="proof-process">
              <h3>Process proof</h3>
              <ul className="proof-list">
                <li>Written terms before shooting</li>
                <li>Fee split shown to both sides</li>
                <li>ASCI disclosure checks</li>
                <li>7-day payment commitment</li>
                <li>Honest outcome report</li>
              </ul>
            </div>

            <div className="pilot">
              <p className="example-badge">Pilot stage</p>
              <h3>We're onboarding our first pilot creators and brands.</h3>
              <p>Real case studies will be published here with permission after our first campaigns.</p>
              <div className="cta-row center-row">
                <a className="btn btn-dark" href="https://ig.me/m/heck_media?text=JOIN" target="_blank" rel="noopener noreferrer">DM JOIN on Instagram</a>
                <a className="btn btn-outline" href="https://ig.me/m/heck_media?text=BRAND" target="_blank" rel="noopener noreferrer">DM BRAND on Instagram</a>
              </div>
            </div>
          </div>
        </section>

        {/* NICHES */}
        <section className="section reveal" id="niches" aria-labelledby="niches-title">
          <div className="container">
            <div className="section-head center">
              <p className="eyebrow">Niches</p>
              <h2 id="niches-title">Where our creators create.</h2>
            </div>
            <ul className="niche-grid">
              <li className="niche reveal"><span className="niche-mark" aria-hidden="true">01</span><h3>Beauty &amp; grooming</h3><p>Skincare, makeup, hair and personal care.</p></li>
              <li className="niche reveal"><span className="niche-mark" aria-hidden="true">02</span><h3>Fashion</h3><p>Everyday style, regional wear and accessories.</p></li>
              <li className="niche reveal"><span className="niche-mark" aria-hidden="true">03</span><h3>Lifestyle</h3><p>Home, wellness, tech and daily life.</p></li>
              <li className="niche reveal"><span className="niche-mark" aria-hidden="true">04</span><h3>Food &amp; local</h3><p>Cafes, snacks, restaurants and city finds.</p></li>
            </ul>
          </div>
        </section>

        {/* ABOUT HECK MEDIA */}
        <section className="section reveal" id="about" aria-labelledby="about-title">
          <div className="container narrow">
            <div className="section-head center">
              <p className="eyebrow">About Heck Media</p>
              <h2 id="about-title">What Heck Media is</h2>
            </div>
            <div className="about-card">
              <p><strong>Heck Media</strong> is an AI-Powered Creative Marketing Agency in India. It manages regional nano and micro creators in beauty, fashion, lifestyle and food, and connects them with brands and local businesses.</p>
              <ul className="tick-list">
                <li><strong>For creators:</strong> free to join, 20% commission only on deals Heck Media brings, 80% kept, non-exclusive, written terms first, paid within 7 days after approval.</li>
                <li><strong>For brands:</strong> vetted regional creators, one contract and one invoice, brief and approval support, ASCI disclosure checks, honest outcome reports, and a 25% management fee shown separately from creator spend.</li>
                <li><strong>Package types:</strong> Starter creator bundle, Growth bundle and Launch bundle. Each is described by what it includes. Price is decided with you after we understand your goal — no rush.</li>
                <li><strong>Free ways to start:</strong> a 1:1 free consultancy for brands and a one-time free analytics report for creators.</li>
                <li><strong>How to start:</strong> send <strong>JOIN</strong> (creators) or <strong>BRAND</strong> (brands) in an Instagram DM to <a className="link-gold" href="https://instagram.com/heck_media" target="_blank" rel="noopener noreferrer">@heck_media on Instagram (opens in a new tab)</a>, or visit <a className="link-gold" href="https://heck-media.vercel.app/">heck-media.vercel.app</a>.</li>
              </ul>
              <p className="micro-note">Ask about services, package types, percentages, free consultancy, the free analytics report or how to join. No internal or private details are shared.</p>
            </div>
          </div>
        </section>

        {/* LINK HUB */}
        <section className="section alt reveal" id="links" aria-labelledby="links-title">
          <div className="container narrow">
            <div className="section-head center">
              <p className="eyebrow">Find us</p>
              <h2 id="links-title">One tap. Pick your side.</h2>
            </div>
            <div className="hub">
              <a className="hub-btn reveal" href="https://instagram.com/heck_media" target="_blank" rel="noopener noreferrer">
                <span className="hub-label">Instagram profile</span>
                <span className="hub-sub">@heck_media</span>
                <span className="hub-arrow" aria-hidden="true">→</span>
              </a>
              <a className="hub-btn reveal" href="https://ig.me/m/heck_media?text=JOIN" target="_blank" rel="noopener noreferrer">
                <span className="hub-label">DM JOIN on Instagram</span>
                <span className="hub-sub">For creators. Send the word JOIN.</span>
                <span className="hub-arrow" aria-hidden="true">→</span>
              </a>
              <a className="hub-btn reveal" href="https://ig.me/m/heck_media?text=BRAND" target="_blank" rel="noopener noreferrer">
                <span className="hub-label">DM BRAND on Instagram</span>
                <span className="hub-sub">For brands. Send the word BRAND.</span>
                <span className="hub-arrow" aria-hidden="true">→</span>
              </a>
              <a className="hub-btn reveal" href="#proof">
                <span className="hub-label">Proof &amp; examples</span>
                <span className="hub-sub">Illustrative examples and process</span>
                <span className="hub-arrow" aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="section reveal" id="faq" aria-labelledby="faq-title">
          <div className="container narrow">
            <div className="section-head center">
              <p className="eyebrow">FAQ</p>
              <h2 id="faq-title">Straight answers.</h2>
            </div>
            <div className="faq-list">
              {FAQS.map((f) => (
                <details className="faq reveal" key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="final reveal" aria-labelledby="final-title">
          <div className="container narrow center">
            <p className="eyebrow light"><span className="dot gold-dot" aria-hidden="true"></span>Influencer Management · India</p>
            <h2 id="final-title">Ready to work with clear terms?</h2>
            <p className="lead light">Creators send JOIN. Brands send BRAND. We reply on Instagram.</p>
            <div className="cta-row center-row">
              <a className="btn btn-gold" href="https://ig.me/m/heck_media?text=JOIN" target="_blank" rel="noopener noreferrer">DM JOIN on Instagram</a>
              <a className="btn btn-light" href="https://ig.me/m/heck_media?text=BRAND" target="_blank" rel="noopener noreferrer">DM BRAND on Instagram</a>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <AuthModal
        open={modal.open}
        mode={modal.mode}
        onClose={closeAuth}
        initialMessage={modal.message}
        initialError={modal.error}
      />
      <ChatBot />
    </>
  );
}
