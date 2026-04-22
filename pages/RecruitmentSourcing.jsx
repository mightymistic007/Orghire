import React, { useEffect, useRef } from 'react';
import { Check, Zap, Target, Globe, ShieldCheck } from 'lucide-react';

const RecruitmentSourcing = () => {
  const revealRefs = useRef([]);
  revealRefs.current = [];

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-visible');
        } else {
          entry.target.classList.remove('reveal-visible');
        }
      });
    }, { threshold: 0.1 });

    revealRefs.current.forEach(el => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const addToRefs = (el) => {
    if (el && !revealRefs.current.includes(el)) {
      revealRefs.current.push(el);
    }
  };

  return (
    <div style={{ width: '100%', paddingBottom: '0', position: 'relative' }}>

      <div className="marquee-container" style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: '100vw', height: '1100px', zIndex: -1 }}>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="marquee-row" style={{ 
            animation: `${i % 2 === 0 ? 'marquee-left' : 'marquee-right'} ${160 + i * 30}s linear infinite`,
            opacity: 1 - i * 0.12,
            width: 'max-content',
            marginBottom: '4.5rem'
          }}>
            ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE ORGHIRE
          </div>
        ))}
      </div>

      {/* Hero Section */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '8rem 2rem 6rem 2rem', width: '100%' }}>
        <h1 style={{ fontSize: '4.2rem', fontWeight: '900', color: 'var(--text-primary)', marginBottom: '3.5rem', lineHeight: '1.1', maxWidth: '1000px', margin: '0 auto 3.5rem auto' }}>
          Building Software For The <span style={{ background: 'linear-gradient(to right, #6366f1, #00d2ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>SME Recruitment</span> Agencies
        </h1>

        <button
          className="btn btn-primary"
          onClick={() => window.dispatchEvent(new Event('open-signup-modal'))}
          style={{ fontSize: '1.2rem', padding: '1.2rem 4rem', borderRadius: '9999px', background: 'linear-gradient(135deg, var(--accent-start), var(--accent-end))', boxShadow: '0 10px 30px var(--accent-glow)', border: 'none', color: 'white', marginBottom: '5rem' }}>
          Start for free
        </button>

        <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: '3rem', justifyContent: 'center', alignItems: 'center', color: 'var(--text-secondary)', fontSize: '1.2rem', margin: '0 auto', maxWidth: '1200px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Check color="var(--accent-primary)" size={28} />
            <span>Free Forever Platform</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Check color="var(--accent-primary)" size={28} />
            <span>Rolling Monthly Contracts</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Check color="var(--accent-primary)" size={28} />
            <span>Your Data Is Your Data</span>
          </div>
        </div>
      </div>

      <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', width: '80%', margin: '0 auto' }}></div>

      {/* Philosophy Section */}
      <div style={{ padding: '10rem 2rem', textAlign: 'center', width: '100%' }}>
        <h2 style={{ fontSize: '3.5rem', fontWeight: '800', marginBottom: '2rem', margin: '0 auto 2rem auto', maxWidth: '800px', color: 'var(--text-primary)' }}>
          A Recruitment CRM That Doesn't Lock You In
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.3rem', marginBottom: '6rem', margin: '0 auto 6rem auto', maxWidth: '700px', lineHeight: '1.6' }}>
          We put you first in every decision we've made.
        </p>

        {/* Perfect 2x2 Feature Table */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6rem', textAlign: 'left', maxWidth: '1200px', margin: '0 auto' }}>

          <div ref={addToRefs} className="reveal-on-scroll reveal-left glass-card" style={{ transitionDelay: '0ms', borderLeft: '4px solid var(--accent-start)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <Zap size={28} color="var(--accent-start)" />
              <h3 style={{ fontSize: '1.4rem' }}>Candidate Intelligence</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>Our proprietary scanning engine matches candidates to roles in milliseconds based on skill density and technical proficiency.</p>
          </div>

          <div ref={addToRefs} className="reveal-on-scroll reveal-right glass-card" style={{ transitionDelay: '200ms', borderLeft: '4px solid var(--accent-end)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <Target size={28} color="var(--accent-end)" />
              <h3 style={{ fontSize: '1.4rem' }}>Precision Sourcing</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>Search globally, source locally. Orghire optimizes your talent search based on regional availability and spread.</p>
          </div>

          <div ref={addToRefs} className="reveal-on-scroll reveal-left glass-card" style={{ transitionDelay: '100ms', borderLeft: '4px solid var(--accent-start)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <Globe size={28} color="var(--accent-start)" />
              <h3 style={{ fontSize: '1.4rem' }}>Global Talent Pool</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>Access millions of pre-vetted profiles across 50+ countries, fully synchronized with local data sovereignty laws.</p>
          </div>

          <div ref={addToRefs} className="reveal-on-scroll reveal-right glass-card" style={{ transitionDelay: '300ms', borderLeft: '4px solid var(--accent-end)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <ShieldCheck size={28} color="var(--accent-end)" />
              <h3 style={{ fontSize: '1.4rem' }}>Data Sovereignty</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>Candidate data never leaves your control. Built for organizations requiring the ultimate security standards.</p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default RecruitmentSourcing;
