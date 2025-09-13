
'use client';

import { useState, useEffect } from 'react';
import { Ticket, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const loadingTexts = [
  'Spinning the Garba vibes…',
  'Matching you with the best Navratri nights…',
  'Counting how many passes are still left…',
  'Checking what’s trending right now…',
  'Almost ready… let’s dance!',
];

export function SplashScreen() {
  const [currentTextIndex, setCurrentTextIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTextIndex((prevIndex) => (prevIndex + 1) % loadingTexts.length);
    }, 2000); // Rotate text every 2 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-gray-900 text-white">
      <div className="relative mb-6 animate-pulse">
         <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Ticket className="h-12 w-12" />
        </div>
      </div>
      <h1 className="mb-4 text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-yellow-300">
        PNS.AI
      </h1>
      <div className="flex items-center gap-2 text-lg text-gray-300">
        <Sparkles className="h-5 w-5 animate-spin text-yellow-300" />
        <p>{loadingTexts[currentTextIndex]}</p>
      </div>
    </div>
  );
}
