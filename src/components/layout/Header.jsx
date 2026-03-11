import React from 'react';
import { Cpu, Terminal, ShieldAlert } from 'lucide-react';

const Header = ({ currentLevel, score, stwActive }) => {
  return (
    <header className="header glass-panel" style={{ borderRadius: 0, borderTop: 0, borderLeft: 0, borderRight: 0 }}>
      {stwActive && (
        <div className="stw-overlay">
          <div className="stw-text">STOP THE WORLD</div>
        </div>
      )}
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Cpu size={28} className={stwActive ? "glow-text-pink glitch-wrapper" : "glow-text-cyan"} />
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>
          <span className={stwActive ? "glow-text-pink" : "glow-text-cyan"}>JVM</span> GC MASTER
        </h1>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Terminal size={18} className="glow-text-cyan" />
          <span style={{ fontSize: '1.2rem', fontFamily: 'var(--font-mono)' }}>
            LEVEL: {currentLevel} / 10
          </span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldAlert size={18} className={score < 0 ? "glow-text-pink" : "glow-text-yellow"} />
          <span style={{ fontSize: '1.2rem', fontFamily: 'var(--font-mono)' }}>
            SCORE: {score.toLocaleString()}
          </span>
        </div>
      </div>
    </header>
  );
};

export default Header;
