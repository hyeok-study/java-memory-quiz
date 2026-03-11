import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

// Generates a random fragmented memory array
const generateRandomMemory = () => {
  const size = Math.floor(Math.random() * 5) + 8; // 8 to 12 slots max
  const memory = new Array(size).fill(false);
  let objectsToPlace = Math.floor(size * 0.6); // 60% full
  
  // ensure we don't start already compacted
  while (true) {
    // reset
    memory.fill(false);
    let placed = 0;
    while(placed < objectsToPlace) {
      const idx = Math.floor(Math.random() * size);
      if (!memory[idx]) {
        memory[idx] = true;
        placed++;
      }
    }
    
    // Check if it's already compacted
    let isCompacted = true;
    let foundEmpty = false;
    for (let i = 0; i < size; i++) {
        if (memory[i]) {
            if (foundEmpty) {
                isCompacted = false;
                break;
            }
        } else {
            foundEmpty = true;
        }
    }
    
    if (!isCompacted) break; // Found a good fragmented setup
  }
  
  return memory;
};

const Level4_Compact = ({ onLevelComplete, addScore }) => {
  const [initialMemory, setInitialMemory] = useState(() => generateRandomMemory());
  // Array of object IDs or null
  const [slots, setSlots] = useState(() => {
    let idCounter = 1;
    return initialMemory.map(hasObj => hasObj ? { id: idCounter++ } : null);
  });
  const [gameStatus, setGameStatus] = useState('playing'); // playing, won
  
  // Drag state
  const [draggedIndex, setDraggedIndex] = useState(null);

  useEffect(() => {
    if (gameStatus !== 'playing') return;

    // Check if compacted (all objects are contiguous from index 0)
    let isCompacted = true;
    let foundEmpty = false;
    let objectCount = slots.filter(s => s !== null).length;
    let compactedCount = 0;

    for (let i = 0; i < slots.length; i++) {
        if (slots[i] !== null) {
            compactedCount++;
            if (foundEmpty) {
                isCompacted = false; // Found an object after an empty slot
                break;
            }
        } else {
            foundEmpty = true;
        }
    }

    if (isCompacted && compactedCount === objectCount) {
      setGameStatus('won');
      addScore(800);
      setTimeout(onLevelComplete, 2000);
    }
  }, [slots, gameStatus, onLevelComplete, addScore]);

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.setData('text/plain', index);
  };

  const handleDragOver = (e) => {
    e.preventDefault(); // Necessary to allow dropping
  };

  const handleDrop = (e, targetIndex) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === targetIndex) return;

    // Only allow dropping into an empty slot
    if (slots[targetIndex] !== null) {
        setDraggedIndex(null);
        return; 
    }

    // Move object to new slot
    const newSlots = [...slots];
    newSlots[targetIndex] = newSlots[draggedIndex];
    newSlots[draggedIndex] = null;
    
    setSlots(newSlots);
    setDraggedIndex(null);
    addScore(10); // small points for moving
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '20px' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 className="glow-text-cyan">[LEVEL 4] Memory Compaction</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          Fix the fragmented memory! Drag all objects to the <strong>left</strong> side without any gaps.
        </p>
      </div>

      <div style={{ 
        flex: 1, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        flexWrap: 'wrap'
      }}>
        <div className="glass-panel" style={{ 
          display: 'flex', 
          gap: '10px', 
          padding: '20px', 
          background: 'rgba(5, 5, 5, 0.8)' 
        }}>
          {slots.map((obj, i) => (
            <div 
              key={i}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, i)}
              style={{
                width: '60px',
                height: '80px',
                border: '2px dashed var(--text-muted)',
                backgroundColor: 'rgba(255,255,255,0.05)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative'
              }}
            >
              <div style={{position: 'absolute', top: -25, color: 'var(--text-muted)', fontSize: '0.8rem'}}>
                Addr {i}
              </div>
              
              {obj && (
                <motion.div
                  draggable
                  onDragStart={(e) => handleDragStart(e, i)}
                  onDragEnd={() => setDraggedIndex(null)}
                  layout
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  style={{
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'var(--area-heap)',
                    border: '2px solid var(--neon-cyan)',
                    boxShadow: '0 0 10px var(--neon-cyan)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'grab',
                    zIndex: 10
                  }}
                  whileHover={{ scale: 1.1 }}
                  whileDrag={{ scale: 1.1, zIndex: 20 }}
                >
                  <span className="glow-text-cyan" style={{ fontFamily: 'var(--font-mono)' }}>OBJ</span>
                </motion.div>
              )}
            </div>
          ))}
        </div>
      </div>
      
      {gameStatus === 'won' && (
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <h2 className="glow-text-cyan glitch-wrapper">COMPACTION COMPLETE</h2>
          <p style={{ color: 'var(--text-muted)' }}>Memory is now contiguous.</p>
        </div>
      )}
    </div>
  );
};

export default Level4_Compact;
