import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Helper to generate a random scenario for the card table level
const generateRandomScenario = () => {
  const ids = ['A', 'B', 'C', 'D', 'E', 'F'];
  const count = Math.floor(Math.random() * 3) + 4; // 4 to 6 objects
  
  const objects = [];
  
  // Decide randomly which one refers to root, and which refers to old (Card table)
  // Ensure at least one of each to make it interesting
  const rootIndex = Math.floor(Math.random() * count);
  let oldIndex = Math.floor(Math.random() * count);
  while(oldIndex === rootIndex) {
     oldIndex = Math.floor(Math.random() * count);
  }

  for(let i=0; i<count; i++) {
     objects.push({
        id: ids[i],
        marked: false,
        refersToRoot: i === rootIndex || Math.random() > 0.8,
        refersToOld: i === oldIndex || Math.random() > 0.8
     });
  }

  return objects;
};

const Level7_CardTable = ({ onLevelComplete, addScore }) => {
  const [youngObjects, setYoungObjects] = useState(() => generateRandomScenario());
  const [gameStatus, setGameStatus] = useState('playing'); // playing, won, lost
  const [feedback, setFeedback] = useState('');

  const toggleMark = (id) => {
    if (gameStatus !== 'playing') return;
    setYoungObjects(prev => prev.map(obj => obj.id === id ? { ...obj, marked: !obj.marked } : obj));
  };

  const handleSweep = () => {
    // Check correctness
    // Object should be marked IF (refersToRoot OR refersToOld)
    
    let allCorrect = true;
    let mistakes = 0;

    const isCorrect = youngObjects.every(obj => {
      const shouldBeMarked = obj.refersToRoot || obj.refersToOld;
      if (obj.marked !== shouldBeMarked) {
          allCorrect = false;
          mistakes++;
      }
      return obj.marked === shouldBeMarked;
    });

    if (allCorrect) {
      addScore(2000); // Big bonus for card table
      setFeedback('LEVEL COMPLETE! You successfully used the Card Table.');
      setGameStatus('won');
      setTimeout(onLevelComplete, 2500);
    } else {
      addScore(-300 * mistakes); // Penalty per mistake
      setFeedback('SYSTEM CRASH: You either swept a live object or kept a dead one!');
      setGameStatus('lost');
    }
  };

  const rootTargets = youngObjects.filter(o => o.refersToRoot).map(o => o.id).join(', ');
  const oldTargets = youngObjects.filter(o => o.refersToOld).map(o => o.id).join(', ');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '20px' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 className="glow-text-cyan">[LEVEL 7] The Card Table</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          Minor GC is running! Mark <strong style={{color:'var(--neon-green)'}}>LIVE</strong> objects in Young Gen. <br/>
          Check <strong className="glow-text-cyan">GC Roots</strong> AND the <strong className="glow-text-purple">Card Table</strong> (which tracks Old Gen references).
        </p>
        
        <div style={{ height: '40px', marginTop: '10px', fontWeight: 'bold' }} 
             className={gameStatus === 'lost' ? 'glow-text-pink glitch-wrapper' : 'glow-text-cyan'}>
          {feedback}
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', gap: '20px' }}>
        
        {/* Roots */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div className="glass-panel" style={{ flex: 1, border: '2px solid var(--neon-cyan)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <h3 className="glow-text-cyan">GC ROOT (Stack)</h3>
            <div style={{ marginTop: '20px', color: 'var(--text-muted)' }}>
              Refers to: <strong className="glow-text-cyan">Object {rootTargets}</strong>
            </div>
          </div>

          <div className="glass-panel" style={{ flex: 2, border: '2px solid var(--old-color)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h3 style={{ color: 'var(--old-color)', marginTop: '10px' }}>OLD GEN</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Hundreds of objects...</p>
            
            {/* Card Table */}
            <div style={{ marginTop: 'auto', marginBottom: '20px', padding: '10px', border: '1px dashed var(--neon-pink)', width: '80%', textAlign: 'center' }}>
              <div style={{ color: 'var(--neon-pink)', fontWeight: 'bold' }}>CARD TABLE</div>
              <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '10px' }}>
                <div style={{ border: '1px solid var(--text-muted)', padding: '5px' }}>Card 1 (Clean)</div>
                <div style={{ border: '1px solid var(--neon-pink)', padding: '5px', background: 'rgba(255,0,60,0.2)' }}>
                  Card 2 (Dirty) <br/> <small>Refers to: <strong>Object {oldTargets}</strong></small>
                </div>
                <div style={{ border: '1px solid var(--text-muted)', padding: '5px' }}>Card 3 (Clean)</div>
              </div>
            </div>
          </div>
        </div>

        {/* Young Gen */}
        <div className="glass-panel" style={{ flex: 1, border: '2px solid var(--eden-color)' }}>
          <h3 style={{ textAlign: 'center', marginTop: '10px', color: 'var(--eden-color)' }}>YOUNG GEN (Minor GC Phase)</h3>
          
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', padding: '40px', justifyContent: 'center' }}>
            {youngObjects.map(obj => (
              <motion.div
                key={obj.id}
                onClick={() => toggleMark(obj.id)}
                style={{
                  width: '80px', height: '80px',
                  background: obj.marked ? 'var(--neon-green)' : 'var(--bg-panel)',
                  border: `2px solid ${obj.marked ? 'var(--neon-green)' : 'var(--text-muted)'}`,
                  cursor: 'pointer',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  boxShadow: obj.marked ? '0 0 15px var(--neon-green)' : 'none',
                  color: obj.marked ? 'var(--bg-dark)' : 'var(--text-main)',
                  fontWeight: 'bold',
                  fontSize: '1.2rem'
                }}
                whileHover={{ scale: 1.1 }}
              >
                OBJ {obj.id}
                <div style={{ fontSize: '0.6rem', marginTop: '5px', opacity: 0.8 }}>
                  {obj.marked ? 'MARKED LIVE' : 'UNMARKED'}
                </div>
              </motion.div>
            ))}
          </div>

          <div style={{ textAlign: 'center', padding: '20px' }}>
            <button className="cyber-btn" onClick={handleSweep} disabled={gameStatus !== 'playing'}>
              EXECUTE SWEEP
            </button>
          </div>
        </div>

      </div>

      {gameStatus === 'lost' && (
        <div style={{ textAlign: 'center', marginTop: '10px' }}>
          <button className="cyber-btn danger" onClick={() => {
            setYoungObjects(generateRandomScenario());
            setGameStatus('playing');
            setFeedback('');
          }}>REBOOT NODE</button>
        </div>
      )}
    </div>
  );
};

export default Level7_CardTable;
