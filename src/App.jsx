import React, { useState } from 'react'
import Header from './components/layout/Header'
import MainMenu from './components/layout/MainMenu'
import TutorialModal from './components/layout/TutorialModal'
import GameOver from './components/layout/GameOver'

import Level1_MemoryAreas from './components/levels/Level1_MemoryAreas'
import Level2_Reachability from './components/levels/Level2_Reachability'
import Level3_MarkSweep from './components/levels/Level3_MarkSweep'
import Level4_Compact from './components/levels/Level4_Compact'
import Level5_MinorGC from './components/levels/Level5_MinorGC'
import Level6_Promotion from './components/levels/Level6_Promotion'
import Level7_CardTable from './components/levels/Level7_CardTable'
import Level8_StopTheWorld from './components/levels/Level8_StopTheWorld'
import Level9_GCAlgorithms from './components/levels/Level9_GCAlgorithms'
import Level10_Survival from './components/levels/Level10_Survival'

function App() {
  const [gameState, setGameState] = useState('menu'); // 'menu', 'tutorial', 'playing', 'gameover'
  const [currentLevel, setCurrentLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [stwActive, setStwActive] = useState(false);

  const startGame = () => {
    setGameState('tutorial');
    setCurrentLevel(1);
    setScore(0);
  };

  const handleLevelComplete = (nextLevel) => {
    if (nextLevel > 10) {
      setGameState('gameover');
    } else {
      setCurrentLevel(nextLevel);
      setGameState('tutorial');
    }
  };

  const startLevelPlaying = () => {
    setGameState('playing');
  };

  const addScore = (points) => {
    setScore(prev => prev + points);
  };

  const renderCurrentLevel = () => {
    const commonProps = { addScore };
    switch(currentLevel) {
      case 1:
        return <Level1_MemoryAreas onLevelComplete={() => handleLevelComplete(2)} {...commonProps} />;
      case 2:
        return <Level2_Reachability onLevelComplete={() => handleLevelComplete(3)} {...commonProps} />;
      case 3:
        return <Level3_MarkSweep onLevelComplete={() => handleLevelComplete(4)} {...commonProps} />;
      case 4:
        return <Level4_Compact onLevelComplete={() => handleLevelComplete(5)} {...commonProps} />;
      case 5:
        return <Level5_MinorGC onLevelComplete={() => handleLevelComplete(6)} {...commonProps} />;
      case 6:
        return <Level6_Promotion onLevelComplete={() => handleLevelComplete(7)} {...commonProps} />;
      case 7:
        return <Level7_CardTable onLevelComplete={() => handleLevelComplete(8)} {...commonProps} />;
      case 8:
        return <Level8_StopTheWorld onLevelComplete={() => handleLevelComplete(9)} setGlobalStw={setStwActive} {...commonProps} />;
      case 9:
        return <Level9_GCAlgorithms onLevelComplete={() => handleLevelComplete(10)} {...commonProps} />;
      case 10:
        return <Level10_Survival onLevelComplete={() => {
          setGameState('gameover');
        }} setGlobalStw={setStwActive} {...commonProps} />;
      default:
        return null;
    }
  };

  return (
    <div className="app-container">
      {(gameState === 'playing' || gameState === 'tutorial') && (
        <Header 
          currentLevel={currentLevel} 
          score={score} 
          stwActive={stwActive} 
        />
      )}
      
      <main className="main-content">
        {gameState === 'menu' && <MainMenu onStart={startGame} />}
        {gameState === 'tutorial' && <TutorialModal level={currentLevel} onAcknowledge={startLevelPlaying} />}
        {gameState === 'playing' && renderCurrentLevel()}
        {gameState === 'gameover' && <GameOver score={score} onRestart={startGame} />}
      </main>
    </div>
  )
}

export default App
