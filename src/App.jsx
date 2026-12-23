import { useCallback, useState } from 'react';
import CinemaPlayer from './components/CinemaPlayer';
import EndingScreen from './components/EndingScreen';
import LandingPage from './components/LandingPage';
import {
  INITIAL_NODE_ID,
  RETRY_DECISION_NODE_ID,
  STORY_NODES,
} from './data/storyData';
import {
  getUnlockedEndings,
  resetUnlockedEndings,
  unlockEnding,
} from './utils/storage';
import { unlockAudioContext } from './utils/tickAudio';

const SCREENS = {
  LANDING: 'landing',
  PLAYER: 'player',
  ENDING: 'ending',
};

export default function App() {
  const [screen, setScreen] = useState(SCREENS.LANDING);
  const [currentNodeId, setCurrentNodeId] = useState(INITIAL_NODE_ID);
  const [activeEndingId, setActiveEndingId] = useState(null);
  const [isNewlyUnlocked, setIsNewlyUnlocked] = useState(false);
  const [unlockedEndings, setUnlockedEndings] = useState(() =>
    getUnlockedEndings()
  );

  // Start film from Stage 1 (unlocks Web Audio + triggers sound autoplay)
  const handleStartFilm = useCallback(() => {
    unlockAudioContext();
    setCurrentNodeId(INITIAL_NODE_ID);
    setActiveEndingId(null);
    setIsNewlyUnlocked(false);
    setScreen(SCREENS.PLAYER);
  }, []);

  // Switch active story node (played without page reload via loadVideoById)
  const handleNavigateNode = useCallback((nextNodeId) => {
    if (!STORY_NODES[nextNodeId]) return;
    setCurrentNodeId(nextNodeId);
  }, []);

  // Called automatically after an ending video completes
  const handleReachEnding = useCallback((endingNodeId) => {
    const result = unlockEnding(endingNodeId);
    setUnlockedEndings(result.endings);
    setIsNewlyUnlocked(result.isNewlyUnlocked);
    setActiveEndingId(endingNodeId);
    setScreen(SCREENS.ENDING);
  }, []);

  // "Coba Pilihan Lain" -> jump straight to stage_3
  const handleTryAnotherChoice = useCallback(() => {
    unlockAudioContext();
    setCurrentNodeId(RETRY_DECISION_NODE_ID);
    setActiveEndingId(null);
    setIsNewlyUnlocked(false);
    setScreen(SCREENS.PLAYER);
  }, []);

  // "Mulai Lagi" -> restart from stage_1
  const handleRestartFilm = useCallback(() => {
    unlockAudioContext();
    setCurrentNodeId(INITIAL_NODE_ID);
    setActiveEndingId(null);
    setIsNewlyUnlocked(false);
    setScreen(SCREENS.PLAYER);
  }, []);

  // "Selesai" -> return to Landing Page
  const handleExitToHome = useCallback(() => {
    setScreen(SCREENS.LANDING);
  }, []);

  const handleResetProgress = useCallback(() => {
    setUnlockedEndings(resetUnlockedEndings());
  }, []);

  if (screen === SCREENS.PLAYER) {
    return (
      <CinemaPlayer
        currentNodeId={currentNodeId}
        onNavigateNode={handleNavigateNode}
        onReachEnding={handleReachEnding}
        onExitToHome={handleExitToHome}
      />
    );
  }

  if (screen === SCREENS.ENDING && activeEndingId) {
    return (
      <EndingScreen
        endingNodeId={activeEndingId}
        unlockedEndings={unlockedEndings}
        isNewlyUnlocked={isNewlyUnlocked}
        onTryAnotherChoice={handleTryAnotherChoice}
        onRestartFilm={handleRestartFilm}
        onFinishToHome={handleExitToHome}
      />
    );
  }

  return (
    <LandingPage
      unlockedEndings={unlockedEndings}
      onStartFilm={handleStartFilm}
      onResetProgress={handleResetProgress}
    />
  );
}

