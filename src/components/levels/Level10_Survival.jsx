import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Level10_Survival = ({ onLevelComplete, setGlobalStw, addScore }) => {
  const [heapSize, setHeapSize] = useState(100); // 100, 200, 300
  const [gcAlgo, setGcAlgo] = useState('G1'); // Serial, Parallel, G1, ZGC
  const [heapUsage, setHeapUsage] = useState(0); // 0 to heapSize
  const [gameStatus, setGameStatus] = useState('playing'); 
  const [timeLeft, setTimeLeft] = useState(45); // survive 45s
  
  const [isStw, setIsStw] = useState(false);
  const heapUsageRef = useRef(heapUsage);
  heapUsageRef.current = heapUsage; // Keep ref updated for intervals

  // Decrease timer
  useEffect(() => {
    if (gameStatus !== 'playing' || isStw) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameStatus('won');
          addScore(5000); // Massive survival bonus
          setTimeout(onLevelComplete, 3000);
          return 0;
        }
        return prev - 1;
      });
      // Score trickle over time
      addScore(50);
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStatus, isStw, onLevelComplete, addScore]);

  // Object Allocation stream
  useEffect(() => {
    if (gameStatus !== 'playing' || isStw) return;

    const allocSpeed = 100; // objects allocated very fast
    const interval = setInterval(() => {
      setHeapUsage(prev => {
        if (prev >= heapSize) {
          triggerAutoGC();
          return prev;
        }
        
        // Random heavy traffic spike
        const isSpike = Math.random() > 0.95; // 5% chance of huge traffic
        const traffic = isSpike ? (Math.random() * 20 + 10) : 1.5;
        
        return prev + traffic; // continuous allocation
      });
    }, allocSpeed);

    return () => clearInterval(interval);
  }, [gameStatus, isStw, heapSize, gcAlgo]);

  const triggerAutoGC = () => {
    if (isStw) return;

    // Apply STW penalty based on GC algo
    // Simulating throughput vs latency here over simply
    let stwTime = 1000;
    let recoveredAmt = 40;

    switch (gcAlgo) {
      case 'Serial':
        stwTime = 3000; // Long pause
        recoveredAmt = 60; // good sweep
        break;
      case 'Parallel':
        stwTime = 1500; // Medium pause
        recoveredAmt = 80; // High throughput sweep
        break;
      case 'G1':
        stwTime = 500; // Short pause
        recoveredAmt = 40; // Balanced
        break;
      case 'ZGC':
        stwTime = 50; // Ultra short pause
        recoveredAmt = 20; // Lower throughput sweep (needs to run more often)
        break;
    }

    setIsStw(true);
    setGlobalStw(true);

    setTimeout(() => {
      setHeapUsage(prev => Math.max(0, prev - recoveredAmt));
      setIsStw(false);
      setGlobalStw(false);
      
      // Check for death spiral (if ZGC can't keep up with allocation, it OOMs)
      setTimeout(() => {
         if(heapUsageRef.current >= heapSize - 5) {
            // Death spiral
            setGameStatus('lost');
         }
      }, 500);

    }, stwTime);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '20px' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 className="glow-text-cyan">[LEVEL 10] GC Tuning Master Survival</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          A massive data wave is hitting your server! <br/>
          Tune the <strong className="glow-text-cyan">Heap Size</strong> and <strong className="glow-text-pink">GC Algorithm</strong> on the fly to survive 45 seconds without an OutOfMemory death spiral.
        </p>
        
        <div style={{ display: 'flex', justifyContent: 'center', gap: '30px', marginTop: '10px', fontWeight: 'bold' }}>
          <div className={timeLeft <= 10 ? 'glow-text-pink glitch-wrapper' : 'glow-text-cyan'} style={{ fontSize: '1.5rem' }}>
            SURVIVE: {timeLeft}s
          </div>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', gap: '40px' }}>
        
        {/* Tuning Panel */}
        <div className="glass-panel" style={{ flex: 1, padding: '20px', border: '2px solid var(--neon-cyan)' }}>
          <h3 className="glow-text-cyan" style={{ marginBottom: '20px' }}>TUNING CONSOLE</h3>
          
          <div style={{ marginBottom: '30px' }}>
            <h4 style={{ color: 'var(--text-muted)', marginBottom: '10px' }}>MAX HEAP SIZE (MB)</h4>
            <div style={{ display: 'flex', gap: '10px' }}>
              {[100, 256, 512].map(size => (
                <button 
                  key={size}
                  className={`cyber-btn ${heapSize === size ? 'active' : ''}`}
                  onClick={() => setHeapSize(size)}
                  style={{ background: heapSize === size ? 'var(--neon-cyan)' : 'transparent', color: heapSize === size ? 'var(--bg-dark)' : 'var(--neon-cyan)', flex: 1 }}
                >
                  {size}M
                </button>
              ))}
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '5px' }}>
              Larger heap delays GC, but makes STW pauses longer.
            </p>
          </div>

          <div>
            <h4 style={{ color: 'var(--text-muted)', marginBottom: '10px' }}>GC ALGORITHM</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {['Serial', 'Parallel', 'G1', 'ZGC'].map(algo => (
                <button 
                  key={algo}
                  className={`cyber-btn`}
                  onClick={() => { setGcAlgo(algo); setHeapUsage(0); }}
                  style={{ background: gcAlgo === algo ? 'var(--neon-pink)' : 'transparent', color: gcAlgo === algo ? 'var(--text-main)' : 'var(--neon-pink)', borderColor: 'var(--neon-pink)' }}
                >
                  {algo}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Server Monitor */}
        <div className="glass-panel" style={{ flex: 2, padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--border-cyan)' }}>
          <h3 style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>SERVER STABILITY</h3>
          
          {/* Visual Heap Tube */}
          <div style={{ width: '80%', height: '100px', border: '3px solid var(--text-muted)', position: 'relative', overflow: 'hidden', background: 'rgba(0,0,0,0.5)' }}>
            <motion.div
              layout
              style={{
                height: '100%',
                background: (heapUsage / heapSize) > 0.8 ? 'var(--neon-pink)' : 'var(--neon-cyan)',
                width: `${(heapUsage / heapSize) * 100}%`,
                boxShadow: `0 0 20px ${(heapUsage / heapSize) > 0.8 ? 'var(--neon-pink)' : 'var(--neon-cyan)'}`
              }}
            />
            <div style={{ position: 'absolute', width: '100%', height: '100%', top: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: '1.5rem', fontWeight: 'bold' }}>
              {Math.floor(heapUsage)} / {heapSize} MB
            </div>
          </div>

          <div style={{ marginTop: '20px', height: '40px' }}>
            {isStw && (
              <span className="glow-text-pink glitch-wrapper" style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                [ SYSTEM FROZEN : GC IN PROGRESS ]
              </span>
            )}
          </div>
        </div>

      </div>

      {gameStatus === 'lost' && (
        <div style={{ textAlign: 'center', marginTop: '10px' }}>
          <h2 className="glow-text-pink glitch-wrapper">DEATH SPIRAL DETECTED: OUT OF MEMORY</h2>
          <button className="cyber-btn danger" onClick={() => {
            setHeapUsage(0);
            setTimeLeft(45);
            setGameStatus('playing');
          }}>REBOOT CLUSTER</button>
        </div>
      )}
    </div>
  );
};

export default Level10_Survival;
