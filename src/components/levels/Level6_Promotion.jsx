import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Level6_Promotion = ({ onLevelComplete, addScore }) => {
  // Randomize max age (2 to 4) and target promotions (4 to 7)
  const MAX_AGE = useMemo(() => Math.floor(Math.random() * 3) + 2, []);
  const TARGET_PROMOTIONS = useMemo(() => Math.floor(Math.random() * 4) + 4, []);

  // Ensure initial objects start with random ages
  const [survivor, setSurvivor] = useState(() => [
    { id: 1, age: Math.floor(Math.random() * MAX_AGE) + 1 },
    { id: 2, age: Math.floor(Math.random() * MAX_AGE) + 1 },
  ]);
  const [oldGen, setOldGen] = useState([]);
  const [gameStatus, setGameStatus] = useState('playing'); // playing, won, lost
  const [feedback, setFeedback] = useState('');

  // Check win condition
  useEffect(() => {
    if (oldGen.length >= TARGET_PROMOTIONS && gameStatus === 'playing') {
      setGameStatus('won');
      addScore(1500); // Level completion bonus
      setFeedback(`LEVEL COMPLETE! ${TARGET_PROMOTIONS} Successful Promotions.`);
      setTimeout(onLevelComplete, 2500);
    }
  }, [oldGen, gameStatus, onLevelComplete, addScore, TARGET_PROMOTIONS]);

  const handleNextGC = () => {
    if (gameStatus !== 'playing') return;

    addScore(10); // Small reward for progressing time
    
    // Check if any object should have been promoted
    const missedPromotion = survivor.some(obj => obj.age > MAX_AGE);
    if (missedPromotion) {
      setGameStatus('lost');
      addScore(-500); // Big penalty for missing promotion
      setFeedback(`SYSTEM CRASH: Object aged too much in Survivor Space! Max Age is ${MAX_AGE}.`);
      return;
    }

    // Age remaining objects, and add a young object (random age between 1 and max)
    setSurvivor(prev => [
      ...prev.map(obj => ({ ...obj, age: obj.age + 1 })),
      { id: Date.now(), age: Math.floor(Math.random() * Math.max(1, MAX_AGE - 1)) + 1 }
    ]);
  };

  const handlePromote = (id, age) => {
    if (gameStatus !== 'playing') return;

    if (age < MAX_AGE) {
      setGameStatus('lost');
      addScore(-300); // Premature promotion penalty
      setFeedback(`Premature Promotion! Only objects with Age >= ${MAX_AGE} can enter Old Gen.`);
      return;
    }

    const objToPromote = survivor.find(o => o.id === id);
    setSurvivor(prev => prev.filter(o => o.id !== id));
    setOldGen(prev => [...prev, objToPromote]);
    addScore(200); // Reward for correct promotion
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '20px' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 className="glow-text-cyan">[LEVEL 6] Object Aging & Promotion</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          Click <strong style={{color:'var(--neon-green)'}}>NEXT GC</strong> to simulate time passing. <br/>
          If an object reaches <strong className="glow-text-pink">Age {MAX_AGE}</strong>, click it to <strong>PROMOTE</strong> it to the Old Gen. <br/>
          (Don't let them age beyond {MAX_AGE} in Survivor, and don't promote young objects!)
        </p>
        
        <div style={{ height: '40px', marginTop: '10px', fontWeight: 'bold' }} 
             className={gameStatus === 'lost' ? 'glow-text-pink glitch-wrapper' : 'glow-text-cyan'}>
          {feedback}
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', gap: '20px' }}>
        
        {/* Survivor Zone */}
        <div className="glass-panel" style={{ flex: 1, border: '2px solid var(--survivor-color)', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ textAlign: 'center', marginTop: '10px', color: 'var(--survivor-color)' }}>SURVIVOR SPACE</h3>
          
          <div style={{ flex: 1, display: 'flex', flexWrap: 'wrap', gap: '15px', padding: '20px', alignContent: 'flex-start' }}>
            <AnimatePresence>
              {survivor.map(obj => (
                <motion.div
                  key={obj.id}
                  layout
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  onClick={() => handlePromote(obj.id, obj.age)}
                  style={{
                    width: '60px', height: '60px',
                    background: obj.age >= MAX_AGE ? 'var(--neon-pink)' : 'var(--bg-panel)',
                    border: '2px solid',
                    borderColor: obj.age >= MAX_AGE ? 'var(--neon-pink)' : 'var(--survivor-color)',
                    cursor: 'pointer',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    boxShadow: obj.age >= MAX_AGE ? '0 0 15px var(--neon-pink)' : 'none'
                  }}
                  whileHover={{ scale: 1.1 }}
                >
                  <span style={{ fontSize: '0.7rem' }}>OBJ</span>
                  <strong style={{ fontSize: '1.2rem', color: obj.age >= MAX_AGE ? '#fff' : 'var(--neon-cyan)' }}>
                    Age {obj.age}
                  </strong>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div style={{ padding: '20px', textAlign: 'center', borderTop: '1px solid var(--border-cyan)' }}>
            <button className="cyber-btn" onClick={handleNextGC} disabled={gameStatus !== 'playing'}>
              TRIGGER NEXT GC
            </button>
          </div>
        </div>

        {/* Old Gen */}
        <div className="glass-panel" style={{ flex: 1, border: '2px solid var(--old-color)' }}>
          <h3 style={{ textAlign: 'center', marginTop: '10px', color: 'var(--old-color)' }}>OLD GENERATION</h3>
          <div style={{ textAlign: 'center', margin: '10px 0', color: 'var(--text-muted)' }}>
            Promoted: {oldGen.length} / {TARGET_PROMOTIONS}
          </div>
          
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', padding: '20px' }}>
            <AnimatePresence>
              {oldGen.map(obj => (
                <motion.div
                  key={obj.id}
                  layout
                  initial={{ x: -50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  style={{
                    width: '60px', height: '60px',
                    background: 'var(--old-color)',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    borderRadius: '8px'
                  }}
                >
                  <span style={{ fontSize: '0.7rem', color: '#fff' }}>OBJ</span>
                  <strong style={{ fontSize: '1.2rem', color: '#fff' }}>OLD</strong>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

      </div>

      {gameStatus === 'lost' && (
        <div style={{ textAlign: 'center', marginTop: '10px' }}>
          <button className="cyber-btn danger" onClick={() => {
            setSurvivor([{ id: 1, age: 1 }, { id: 2, age: 2 }]);
            setOldGen([]);
            setGameStatus('playing');
            setFeedback('');
          }}>RETRY LEVEL</button>
        </div>
      )}
    </div>
  );
};

export default Level6_Promotion;
