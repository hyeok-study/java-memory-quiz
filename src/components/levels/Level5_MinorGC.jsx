import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const MAX_EDEN = 6;
const MAX_SURVIVOR = 4;

const Level5_MinorGC = ({ onLevelComplete, addScore }) => {
  const [eden, setEden] = useState([]);
  const [survivor0, setSurvivor0] = useState([]);
  const [survivor1, setSurvivor1] = useState([]);
  const [activeSurvivor, setActiveSurvivor] = useState(0); // 0 or 1
  const [spawnRate, setSpawnRate] = useState(1500); // gets faster
  
  const [gameStatus, setGameStatus] = useState('playing'); // playing, stw, won, lost
  const [minorGcCount, setMinorGcCount] = useState(0);

  // Auto spawn objects in Eden
  useEffect(() => {
    if (gameStatus !== 'playing') return;

    const interval = setInterval(() => {
      setEden(prev => {
        if (prev.length >= MAX_EDEN) {
          // Trigger Minor GC (Stop-The-World)
          setGameStatus('stw');
          return prev;
        }
        // As GC count increases, survival chance also randomly shifts slightly
        const survivalChance = Math.min(0.4 + (minorGcCount * 0.05), Math.random() + 0.1); 
        return [...prev, { id: Date.now(), isLive: Math.random() < survivalChance }]; 
      });
    }, spawnRate);

    return () => clearInterval(interval);
  }, [gameStatus, spawnRate, minorGcCount]);

  // Check win condition
  useEffect(() => {
    if (minorGcCount >= 4) { // Increased to 4 cycles
      setGameStatus('won');
      addScore(1000); // Win bonus
      setTimeout(onLevelComplete, 2500);
    }
  }, [minorGcCount, onLevelComplete, addScore]);

  const handleSweepEden = () => {
    if (gameStatus !== 'stw') return;
  };

  const handleObjectClick = (obj, source) => {
    if (gameStatus !== 'stw') return;
    if (!obj.isLive) {
      addScore(-50); // Penalty for clicking dead object
      return; 
    }

    const targetArea = activeSurvivor === 0 ? survivor0 : survivor1;
    if (targetArea.length >= MAX_SURVIVOR) {
      alert("Survivor is full! OOM Hazard!");
      return;
    }

    // Move to target Survivor
    if (source === 'eden') setEden(prev => prev.filter(o => o.id !== obj.id));
    if (source === 's0') setSurvivor0(prev => prev.filter(o => o.id !== obj.id));
    if (source === 's1') setSurvivor1(prev => prev.filter(o => o.id !== obj.id));

    if (activeSurvivor === 0) setSurvivor0(prev => [...prev, obj]);
    else setSurvivor1(prev => [...prev, obj]);
    
    addScore(50); // Reward for moving
  };

  const finishMinorGC = () => {
    // Check if player missed any live objects in Eden or inactive Survivor
    const missedEden = eden.some(o => o.isLive);
    const missedInactive = activeSurvivor === 0 ? survivor1.some(o => o.isLive) : survivor0.some(o => o.isLive);
    
    if (missedEden || missedInactive) {
      addScore(-200);
      alert("WARNING: Missed Live Objects during sweep!");
    } else {
      addScore(200); // Good sweep reward
    }

    // Clear all un-moved objects (Sweep dead)
    setEden([]);
    if (activeSurvivor === 0) setSurvivor1([]); // Clear inactive
    else setSurvivor0([]);

    setActiveSurvivor(prev => prev === 0 ? 1 : 0); // Swap roles
    setMinorGcCount(prev => prev + 1);
    setSpawnRate(prev => Math.max(500, prev - 300)); // Make it faster!
    setGameStatus('playing');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '20px' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 className="glow-text-cyan">[LEVEL 5] Minor GC & Survivor Ping-Pong</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          Eden fills up automatically. When full, a <strong className="glow-text-pink">Minor GC (STW)</strong> triggers. <br/>
          Click the <strong style={{color:'var(--neon-green)'}}>GREEN (Live)</strong> objects to move them to the active Survivor space, then click FINISH.
        </p>
        <div className="glow-text-cyan" style={{ marginTop: '10px' }}>
          Completed GCs: {minorGcCount} / 3
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', gap: '20px' }}>
        {/* Eden */}
        <div className="glass-panel" style={{ flex: 1, border: '2px solid var(--eden-color)', position: 'relative' }}>
          <h3 style={{ textAlign: 'center', marginTop: '10px', color: 'var(--eden-color)' }}>EDEN</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', padding: '20px' }}>
            <AnimatePresence>
              {eden.map(obj => (
                <motion.div
                  key={obj.id}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  onClick={() => handleObjectClick(obj, 'eden')}
                  style={{
                    width: '50px', height: '50px',
                    background: obj.isLive && gameStatus === 'stw' ? 'var(--neon-green)' : 'var(--bg-panel)',
                    border: `2px solid ${obj.isLive && gameStatus === 'stw' ? 'var(--neon-green)' : 'var(--text-muted)'}`,
                    cursor: (gameStatus === 'stw' && obj.isLive) ? 'pointer' : 'default',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}
                  whileHover={(gameStatus === 'stw' && obj.isLive) ? { scale: 1.1 } : {}}
                >
                  OBJ
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Survivors */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* S0 */}
          <div className="glass-panel" style={{ flex: 1, border: activeSurvivor === 0 ? '2px solid var(--neon-cyan)' : '2px dashed var(--text-muted)', position: 'relative' }}>
            <h3 style={{ textAlign: 'center', marginTop: '10px', color: activeSurvivor === 0 ? 'var(--neon-cyan)' : 'var(--text-muted)' }}>
              SURVIVOR 0 {activeSurvivor === 0 && '(ACTIVE)'}
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', padding: '20px' }}>
              <AnimatePresence>
                {survivor0.map(obj => (
                  <motion.div
                    key={obj.id}
                    layout
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    onClick={() => handleObjectClick(obj, 's0')}
                    style={{
                      width: '40px', height: '40px',
                      background: obj.isLive && gameStatus === 'stw' && activeSurvivor !== 0 ? 'var(--neon-green)' : 'var(--bg-panel)',
                      border: '2px solid var(--survivor-color)',
                      cursor: (gameStatus === 'stw' && activeSurvivor !== 0) ? 'pointer' : 'default',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem'
                    }}
                  >
                    OBJ
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* S1 */}
          <div className="glass-panel" style={{ flex: 1, border: activeSurvivor === 1 ? '2px solid var(--neon-cyan)' : '2px dashed var(--text-muted)', position: 'relative' }}>
            <h3 style={{ textAlign: 'center', marginTop: '10px', color: activeSurvivor === 1 ? 'var(--neon-cyan)' : 'var(--text-muted)' }}>
              SURVIVOR 1 {activeSurvivor === 1 && '(ACTIVE)'}
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', padding: '20px' }}>
              <AnimatePresence>
                {survivor1.map(obj => (
                  <motion.div
                    key={obj.id}
                    layout
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    onClick={() => handleObjectClick(obj, 's1')}
                    style={{
                      width: '40px', height: '40px',
                      background: obj.isLive && gameStatus === 'stw' && activeSurvivor !== 1 ? 'var(--neon-green)' : 'var(--bg-panel)',
                      border: '2px solid var(--survivor-color)',
                      cursor: (gameStatus === 'stw' && activeSurvivor !== 1) ? 'pointer' : 'default',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem'
                    }}
                  >
                    OBJ
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
      
      {gameStatus === 'stw' && (
        <div style={{ textAlign: 'center', padding: '10px' }} className="glass-panel glow-text-pink glitch-wrapper">
          <h3>[STW] MINOR GC IN PROGRESS!</h3>
          <p>Move LIVE objects to the ACTIVE Survivor space, then sweep the rest.</p>
          <button className="cyber-btn" style={{ marginTop: '10px' }} onClick={finishMinorGC}>
            SWEEP & RESUME
          </button>
        </div>
      )}

      {gameStatus === 'won' && (
        <div style={{ textAlign: 'center', marginTop: '10px' }}>
          <h2 className="glow-text-cyan glitch-wrapper">MINOR GC MASTERED</h2>
        </div>
      )}
    </div>
  );
};

export default Level5_MinorGC;
