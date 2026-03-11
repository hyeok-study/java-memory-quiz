import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const HEAP_MAX = 100; // 100%

const Level8_StopTheWorld = ({ onLevelComplete, setGlobalStw }) => {
  const [heapUsage, setHeapUsage] = useState(0);
  const [gameStatus, setGameStatus] = useState('playing'); // playing, won, lost
  const [timeLeft, setTimeLeft] = useState(25); // survive 25s
  const [stwActiveLocal, setStwActiveLocal] = useState(false);
  
  // Heap growing
  useEffect(() => {
    if (gameStatus !== 'playing' || stwActiveLocal) return;

    const interval = setInterval(() => {
      setHeapUsage(prev => {
        if (prev >= HEAP_MAX) {
          setGameStatus('lost'); // Out of Memory
          addScore(-1000); // Massive penalty for OOM
          return prev;
        }
        
        // Random memory spike (10% chance to jump heavily)
        const isSpike = Math.random() > 0.9;
        const extra = isSpike ? (Math.random() * 15 + 10) : 0;
        
        return prev + Math.random() * 5 + 3 + extra; // +3~8% per tick + spike
      });
    }, 500);

    return () => clearInterval(interval);
  }, [gameStatus, stwActiveLocal, addScore]);

  // Timer
  useEffect(() => {
    if (gameStatus !== 'playing' || stwActiveLocal) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameStatus('won');
          addScore(1500); // Level completion bonus
          setTimeout(onLevelComplete, 2500);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStatus, stwActiveLocal, onLevelComplete, addScore]);

  const triggerMajorGC = () => {
    if (gameStatus !== 'playing' || stwActiveLocal) return;

    // Trigger STW
    setStwActiveLocal(true);
    setGlobalStw(true);
    
    // Major GC clears a lot of heap
    setHeapUsage(Math.max(0, heapUsage - 60));
    addScore(200); // good GC trigger

    // Freeze everything for 2.5 seconds!
    setTimeout(() => {
      setStwActiveLocal(false);
      setGlobalStw(false);
    }, 2500);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '20px' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 className="glow-text-cyan">[LEVEL 8] Stop-The-World (STW)</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          The Old Gen is filling up! Press <strong className="glow-text-pink">MAJOR GC</strong> before it hits 100% (OOM). <br/>
          WARNING: Major GC causes a <strong className="glow-text-pink">Stop-The-World</strong> freeze. Time will stop.
        </p>
        
        <div style={{ display: 'flex', justifyContent: 'center', gap: '30px', marginTop: '10px', fontWeight: 'bold' }}>
          <div className={timeLeft <= 5 ? 'glow-text-pink glitch-wrapper' : 'glow-text-cyan'}>
            SURVIVE: {timeLeft}s
          </div>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        
        {/* Heap Bar */}
        <div style={{ width: '80%', height: '50px', border: '2px solid var(--text-muted)', background: 'var(--bg-panel)', position: 'relative', overflow: 'hidden' }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(heapUsage, 100)}%` }}
            transition={{ type: 'tween', duration: 0.5 }}
            style={{ 
              height: '100%', 
              background: heapUsage > 80 ? 'var(--neon-pink)' : (heapUsage > 50 ? 'var(--neon-yellow)' : 'var(--neon-cyan)'),
              boxShadow: heapUsage > 80 ? '0 0 15px var(--neon-pink)' : 'none'
            }}
          />
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontFamily: 'var(--font-mono)', fontWeight: 'bold' }}>
            {Math.floor(heapUsage)}% / 100%
          </div>
        </div>

        {/* Major GC Button */}
        <div style={{ marginTop: '50px' }}>
          <button 
            className="cyber-btn danger" 
            onClick={triggerMajorGC} 
            disabled={stwActiveLocal || gameStatus !== 'playing'}
            style={{ fontSize: '2rem', padding: '20px 40px', opacity: stwActiveLocal ? 0.5 : 1 }}
          >
            {stwActiveLocal ? 'STW ACTIVE (FROZEN)' : 'TRIGGER MAJOR GC'}
          </button>
        </div>
      </div>

      {gameStatus === 'lost' && (
        <div style={{ textAlign: 'center', marginTop: '10px' }}>
          <h2 className="glow-text-pink glitch-wrapper">OUT OF MEMORY (OOM)</h2>
          <button className="cyber-btn" onClick={() => {
            setHeapUsage(0);
            setTimeLeft(25);
            setGameStatus('playing');
          }}>REBOOT</button>
        </div>
      )}
      {gameStatus === 'won' && (
        <div style={{ textAlign: 'center', marginTop: '10px' }}>
          <h2 className="glow-text-cyan">LEVEL CLEARED! You survived.</h2>
        </div>
      )}
    </div>
  );
};

export default Level8_StopTheWorld;
