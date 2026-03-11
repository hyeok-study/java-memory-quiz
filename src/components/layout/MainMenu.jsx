import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play } from 'lucide-react';

const MainMenu = ({ onStart }) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      gap: '2rem'
    }}>
      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8 }}
        style={{ textAlign: 'center' }}
      >
        <h1 style={{ fontSize: '4rem', marginBottom: '10px' }}>
          <span className="glow-text-cyan">JAVA GC</span> <span className="glow-text-pink">MASTER</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', fontFamily: 'var(--font-mono)', maxWidth: '600px', lineHeight: '1.6' }}>
          Welcome to the ultimate JVM Garbage Collection simulator.
          Learn, optimize, and survive the OutOfMemoryError.
        </p>
      </motion.div>

      <motion.button
        className="cyber-btn floating"
        onClick={onStart}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
        style={{ fontSize: '1.5rem', padding: '15px 40px', display: 'flex', alignItems: 'center', gap: '10px' }}
      >
        <Play size={24} /> INITIALIZE JVM
      </motion.button>
    </div>
  );
};

export default MainMenu;
