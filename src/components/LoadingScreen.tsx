import React from 'react';
import { TrackaaMark } from './TrackaaLogo';

export const LoadingScreen: React.FC = () => (
  <div className="min-h-screen flex flex-col items-center justify-center gap-5 bg-white dark:bg-[#191919]">
    <div className="undulate">
      <TrackaaMark size={64} />
    </div>
    <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#5F5E5B] dark:text-[#B8B8B6]">
      Opening your workspace
    </p>
    <div className="w-40 h-1 rounded-full bg-[#F1F1EF] dark:bg-[#2A2A2A] overflow-hidden">
      <div className="h-full w-1/2 rounded-full bg-[#047857] loading-bar" />
    </div>
  </div>
);
