import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const MAX_OBJECTS = 35; // Increased difficulty

const Level3_MarkSweep = ({ onLevelComplete, addScore }) => {
  const [objects, setObjects] = useState([]);
  const [gameStatus, setGameStatus] = useState('playing'); // playing, won, lost
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30); // Survive for 30 seconds
  const [markPhase, setMarkPhase] = useState(false);
  const containerRef = useRef(null);

  // Object spawner (starts at 800ms, gets faster)
  useEffect(() => {
    if (gameStatus !== 'playing') return;

    let currentDelay = 800;
    
    const spawnObject = () => {
      setObjects(prev => {
        if (prev.length >= MAX_OBJECTS) {
          setGameStatus('lost');
          addScore(-200);
          return prev;
        }
        
        const newObj = {
          id: Date.now() + Math.random(),
          x: Math.random() * 85 + 5, // 5% to 90% width
          y: Math.random() * 85 + 5, // 5% to 90% height
          size: Math.random() * 20 + 30, // Random size between 30 and 50
          isLive: Math.random() > 0.35, // 65% chance to be a live object
        };
        return [...prev, newObj];
      });
      
      currentDelay = Math.max(300, currentDelay - 10); // speeds up overtime
      if (gameStatus === 'playing') {
        spawnTimeout = setTimeout(spawnObject, currentDelay);
      }
    };
    
    let spawnTimeout = setTimeout(spawnObject, currentDelay);

    return () => clearTimeout(spawnTimeout);
  }, [gameStatus, addScore]);

  // Mark Phase trigger (flashes faster, 400ms)
  useEffect(() => {
    if (gameStatus !== 'playing') return;

    const markInterval = setInterval(() => {
      setMarkPhase(true);
      setTimeout(() => setMarkPhase(false), 400); // Shorter flash time
    }, 2500); // Every 2.5 seconds

    return () => clearInterval(markInterval);
  }, [gameStatus]);

  // Game Timer
  useEffect(() => {
    if (gameStatus !== 'playing') return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameStatus('won');
          addScore(1000); // Big survival bonus
          setTimeout(onLevelComplete, 2500);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStatus, onLevelComplete, addScore]);

  const handleSweep = (id, isLive) => {
    if (gameStatus !== 'playing') return;

    if (isLive) {
      // Swept a live object = error
      setGameStatus('lost');
      addScore(-300);
    } else {
      // Good sweep
      setObjects(prev => prev.filter(obj => obj.id !== id));
      setScore(s => s + 20);
      addScore(20);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '20px' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 className="glow-text-cyan">[LEVEL 3] Mark & Sweep</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          Survive for 30s. Click unmarked objects to Sweep. <br/>
          <span style={{ color: 'var(--neon-green)' }}>Every 3s, live objects will flash green (Mark phase).</span> Do NOT click them!
        </p>
        
        <div style={{ display: 'flex', justifyContent: 'center', gap: '30px', marginTop: '10px', fontWeight: 'bold' }}>
          <div className={timeLeft <= 5 ? 'glow-text-pink glitch-wrapper' : 'glow-text-cyan'}>
            TIME: {timeLeft}s
          </div>
          <div className={objects.length > MAX_OBJECTS * 0.8 ? 'glow-text-pink' : 'glow-text-yellow'}>
            MEMORY: {objects.length} / {MAX_OBJECTS}
          </div>
          <div className="glow-text-cyan">
            SCORE: {score}
          </div>
        </div>
      </div>

      <div 
        ref={containerRef}
        className="glass-panel" 
        style={{ 
          flex: 1, 
          position: 'relative', 
          overflow: 'hidden',
          border: 100 * (objects.length / MAX_OBJECTS) > 80 ? '2px solid var(--neon-pink)' : '2px solid var(--area-heap)',
          transition: 'border 0.3s ease'
        }}
      >
        <AnimatePresence>
          {objects.map(obj => (
            <motion.div
              key={obj.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ 
                scale: 1, 
                opacity: 1,
                boxShadow: (markPhase && obj.isLive) ? '0 0 20px var(--neon-green)' : 'none',
                borderColor: (markPhase && obj.isLive) ? 'var(--neon-green)' : 'var(--text-muted)',
                rotate: obj.isLive ? 0 : [0, 5, -5, 0] // dead objects jitter slightly
              }}
              transition={{ rotate: { repeat: Infinity, duration: 2 } }}
              exit={{ scale: 0, opacity: 0 }}
              onClick={() => handleSweep(obj.id, obj.isLive)}
              style={{
                position: 'absolute',
                left: `${obj.x}%`,
                top: `${obj.y}%`,
                width: '40px',
                height: '40px',
                background: 'var(--bg-panel)',
                border: '2px solid var(--text-muted)',
                borderRadius: '5px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.8rem',
                color: (markPhase && obj.isLive) ? 'var(--neon-green)' : 'var(--text-muted)',
              }}
            >
              OBJ
            </motion.div>
          ))}
        </AnimatePresence>

        {markPhase && (
          <div style={{ position: 'absolute', top: 10, left: 10, color: 'var(--neon-green)', fontWeight: 'bold', fontFamily: 'var(--font-mono)', textShadow: '0 0 5px var(--neon-green)' }}>
            [MARKING PHASE ACTIVE]
          </div>
        )}
      </div>
      
      {gameStatus === 'lost' && (
        <div style={{ textAlign: 'center' }}>
          <h2 className="glow-text-pink">SYSTEM CRASH</h2>
          <p style={{ color: 'var(--neon-pink)', fontSize: '1.2rem', margin: '10px 0' }}>
            {objects.length >= MAX_OBJECTS 
              ? "OUT OF MEMORY (OOM): You failed to Sweep garbage objects fast enough, causing the Heap to overflow!"
              : "ILLEGAL COLLECT: You swept a LIVE object that was still in use by the application!"}
          </p>
          <button className="cyber-btn danger" style={{ marginTop: '10px' }} onClick={() => {
            setObjects([]);
            setScore(0);
            setTimeLeft(30);
            setGameStatus('playing');
          }}>RETRY</button>
        </div>
      )}
      {gameStatus === 'won' && (
        <div style={{ textAlign: 'center' }}>
          <h2 className="glow-text-cyan">LEVEL CLEARED!</h2>
          <p style={{ color: 'var(--neon-cyan)', marginTop: '10px' }}>You successfully managed the memory using the Mark & Sweep algorithm.</p>
        </div>
      )}
    </div>
  );
};

export default Level3_MarkSweep;
