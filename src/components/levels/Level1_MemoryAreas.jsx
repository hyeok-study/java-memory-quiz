import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const BLOCK_POOL = [
  { text: 'class User { ... }', type: 'class', target: 'method', explanation: 'Class structures and metadata are stored in the Method Area / Metaspace.' },
  { text: 'static int count;', type: 'static', target: 'method', explanation: 'Static fields belong to the class level, stored in the Method Area.' },
  { text: 'public static final int MAX = 100;', type: 'static_final', target: 'method', explanation: 'Constants (static final) reside in the Method Area.' },
  { text: 'int localVal = 10;', type: 'local', target: 'stack', explanation: 'Local primitive variables live in the current thread\'s Stack frame.' },
  { text: 'User u1 = new User();', type: 'local_ref', target: 'stack', explanation: 'The reference variable (u1) is in the Stack, but the actual object is in the Heap.' },
  { text: 'main() execution', type: 'method_call', target: 'stack', explanation: 'Method executions are pushed as frames onto the Call Stack.' },
  { text: 'new User()', type: 'object', target: 'heap', explanation: 'All dynamically created objects via the `new` keyword reside in the Heap.' },
  { text: 'new int[500]', type: 'array', target: 'heap', explanation: 'Arrays are objects in Java, thus allocated in the Heap.' },
  { text: '"Hello World"', type: 'string_pool', target: 'heap', explanation: 'Since Java 7, the String Constant Pool has been moved to the Heap.' }, 
  { text: 'ThreadLocal<User> ref', type: 'thread_local', target: 'stack', explanation: 'ThreadLocal references exist in the thread stack, mapping to specific thread data.' }
];

const generateRandomBlocks = (count) => {
  const blocks = [];
  for (let i = 0; i < count; i++) {
    const randomTemplate = BLOCK_POOL[Math.floor(Math.random() * BLOCK_POOL.length)];
    blocks.push({
      ...randomTemplate,
      id: Date.now() + i + Math.random(),
      placed: false
    });
  }
  return blocks;
};

const Level1_MemoryAreas = ({ onLevelComplete, addScore }) => {
  const [blocks, setBlocks] = useState(() => generateRandomBlocks(15)); // 15 random blocks
  const [activeBlock, setActiveBlock] = useState(0);
  const [feedback, setFeedback] = useState({ state: '', msg: '', detail: '' });
  
  const currentBlock = blocks[activeBlock];

  const handleDrop = (area) => {
    if (!currentBlock) return;
    
    if (currentBlock.target === area) {
      setFeedback({ state: 'correct', msg: 'CORRECT! +100', detail: currentBlock.explanation });
      addScore(100);
      
      const newBlocks = [...blocks];
      newBlocks[activeBlock].placed = area;
      setBlocks(newBlocks);
      
      setTimeout(() => {
        setFeedback({ state: '', msg: '', detail: '' });
        if (activeBlock < blocks.length - 1) {
          setActiveBlock(prev => prev + 1);
        } else {
          setFeedback({ state: 'correct', msg: 'LEVEL COMPLETE! Bonus +500', detail: 'You master the basic JVM Memory structure.' });
          addScore(500);
          setTimeout(onLevelComplete, 3000);
        }
      }, 2500); // Give time to read explanation
    } else {
      setFeedback({ state: 'error', msg: 'ERROR: WRONG MEMORY AREA! -50', detail: `Try again! Hint: ${currentBlock.text}` });
      addScore(-50);
      setTimeout(() => setFeedback({ state: '', msg: '', detail: '' }), 1500);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '20px' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 className="glow-text-cyan">[LEVEL 1] JVM Memory Initializing...</h2>
        <p style={{ color: 'var(--text-muted)' }}>Classify the incoming data to the correct Memory Area.</p>
        
        <div style={{ minHeight: '80px', marginTop: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontWeight: 'bold', fontSize: '1.2rem' }} className={feedback.state === 'error' ? 'glow-text-pink' : 'glow-text-green'}>
            {feedback.msg}
          </div>
          {feedback.detail && (
            <div style={{ 
              marginTop: '5px', 
              padding: '10px 20px', 
              background: feedback.state === 'error' ? 'rgba(255, 0, 60, 0.1)' : 'rgba(0, 255, 128, 0.1)',
              border: `1px solid ${feedback.state === 'error' ? 'var(--neon-pink)' : 'var(--neon-green)'}`,
              borderRadius: '5px',
              color: 'var(--text-main)',
              fontSize: '0.95rem',
              maxWidth: '80%'
            }}>
              {feedback.detail}
            </div>
          )}
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', gap: '20px' }}>
        {/* Memory Areas */}
        <div style={{ flex: 2, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {['method', 'stack', 'heap'].map(area => (
            <div 
              key={area}
              onClick={() => handleDrop(area)}
              className="glass-panel"
              style={{ 
                flex: 1, 
                display: 'flex', 
                flexDirection: 'column',
                alignItems: 'center', 
                justifyContent: 'center',
                border: `2px dashed var(--area-${area})`,
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <h3 style={{ opacity: 0.5, textTransform: 'uppercase' }}>{area} AREA</h3>
              
              {/* Placed blocks in this area */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '10px', padding: '10px' }}>
                {blocks.filter(b => b.placed === area).map(b => (
                  <motion.div 
                    key={b.id}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    style={{ 
                      background: `var(--area-${area})`, 
                      padding: '5px 10px', 
                      borderRadius: '4px',
                      fontSize: '0.8rem',
                      fontFamily: 'var(--font-mono)'
                    }}
                  >
                    {b.text}
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Incoming Block Queue */}
        <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.1)' }}>
          <h3 style={{ marginBottom: '30px', color: 'var(--text-muted)' }}>INCOMING QUEUE</h3>
          
          <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <AnimatePresence mode="wait">
              {currentBlock && !currentBlock.placed && (
                <motion.div
                  key={currentBlock.id}
                  initial={{ y: -50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  whileHover={{ scale: 1.05 }}
                  className="glass-panel glow-text-cyan floating"
                  style={{
                    padding: '20px 30px',
                    fontSize: '1.2rem',
                    fontFamily: 'var(--font-mono)',
                    backgroundColor: 'rgba(0, 240, 255, 0.1)',
                    border: '2px solid var(--neon-cyan)',
                    cursor: 'grab'
                  }}
                  drag
                  dragSnapToOrigin
                  onDragEnd={(e, info) => {
                    // Simple drag heuristic mapping to vertical zones (just an extra mechanic, click supported too)
                    if (info.point.x < window.innerWidth / 2) {
                       const y = info.point.y;
                       const h = window.innerHeight;
                       if (y < h * 0.4) handleDrop('method');
                       else if (y < h * 0.7) handleDrop('stack');
                       else handleDrop('heap');
                    }
                  }}
                >
                  {currentBlock.text}
                </motion.div>
              )}
            </AnimatePresence>
            {!currentBlock && (
              <div style={{ color: 'var(--neon-cyan)' }}>QUEUE EMPTY</div>
            )}
          </div>
          <p style={{ marginTop: '30px', fontSize: '0.9rem', color: 'var(--text-muted)', textAlign: 'center', padding: '0 20px' }}>
            Click the target Memory Area to place the current block, or drag it over.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Level1_MemoryAreas;
