import React from 'react';
import { motion } from 'framer-motion';

const GameOver = ({ score, onRestart }) => {
  return (
    <div className="glass-panel" style={{ 
      maxWidth: '600px', 
      margin: '100px auto', 
      padding: '40px', 
      textAlign: 'center',
      border: '2px solid var(--neon-cyan)'
    }}>
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="glow-text-cyan glitch-wrapper" style={{ fontSize: '3rem', marginBottom: '20px' }}>
          SYSTEM HALTED
        </h1>
        <h2 style={{ color: 'var(--text-main)', marginBottom: '30px' }}>
          JVM MASTER CERTIFICATION
        </h2>
        
        <div style={{ margin: '40px 0', padding: '20px', background: 'rgba(0,0,0,0.5)', borderRadius: '10px' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', marginBottom: '10px' }}>FINAL SCORE</p>
          <div className="glow-text-yellow" style={{ fontSize: '4rem', fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}>
            {score.toLocaleString()}
          </div>
        </div>

        <button 
          className="cyber-btn" 
          onClick={onRestart}
          style={{ padding: '15px 40px', fontSize: '1.2rem' }}
        >
          REBOOT SYSTEM
        </button>
      </motion.div>
    </div>
  );
};

export default GameOver;
