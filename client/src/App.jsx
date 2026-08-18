import React from 'react';
import { useSocket } from './context/SocketContext';
import PhaseTracker from './components/PhaseTracker';
import HomeScreen from './screens/HomeScreen';
import LobbyScreen from './screens/LobbyScreen';
import ClueScreen from './screens/ClueScreen';
import VotingScreen from './screens/VotingScreen';
import PoliceDecisionScreen from './screens/PoliceDecisionScreen';
import RevealScreen from './screens/RevealScreen';

function GameContainer() {
  const { roomState } = useSocket();

  if (!roomState) {
    return <HomeScreen />;
  }

  const renderCurrentScreen = () => {
    switch (roomState.phase) {
      case 'lobby':
        return <LobbyScreen />;
      case 'clues':
        return <ClueScreen />;
      case 'voting':
        return <VotingScreen />;
      case 'police_guess':
        return <PoliceDecisionScreen />;
      case 'reveal':
        return <RevealScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-bgCream">
      <PhaseTracker
        currentPhase={roomState.phase}
        round={roomState.round}
        roomCode={roomState.code}
      />
      <main className="flex-1 flex flex-col justify-start pb-8">
        {renderCurrentScreen()}
      </main>
    </div>
  );
}

export default function App() {
  return <GameContainer />;
}
