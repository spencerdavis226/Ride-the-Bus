import React from 'react';
import { MotionConfig } from 'framer-motion';
import ReactDOM from 'react-dom/client';
import { App } from './app/App';
import { GameProvider } from './app/GameProvider';
import { startAppUpdateMonitor } from './app/appUpdateMonitor';
import { startIOSPwaGuards } from './app/iosPwaGuards';
import './styles/globals.css';

startAppUpdateMonitor();
startIOSPwaGuards();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <GameProvider>
        <App />
      </GameProvider>
    </MotionConfig>
  </React.StrictMode>
);
