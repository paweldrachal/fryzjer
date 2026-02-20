
import React, { useEffect, useState } from 'react';

const messages = [
  "Projekt trafia do rąk stylisty...",
  "Analizujemy Twoje preferencje...",
  "Projektant pracuje nad wizualizacją...",
  "Dopracowujemy każdy szczegół...",
  "Projekt jest prawie gotowy...",
];

const Loader: React.FC = () => {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % messages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-stone-50/95 backdrop-blur-sm">
      <div className="relative w-24 h-24 mb-12">
        <div className="absolute inset-0 border-t-2 border-stone-800 rounded-full animate-spin"></div>
        <div className="absolute inset-4 border-b-2 border-stone-300 rounded-full animate-spin-slow"></div>
      </div>
      <p className="serif text-2xl text-stone-800 mb-2 animate-pulse">Projekt w przygotowaniu</p>
      <p className="text-stone-400 text-sm uppercase tracking-widest">{messages[msgIndex]}</p>
    </div>
  );
};

export default Loader;
