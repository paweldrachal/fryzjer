
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="py-12 px-6 text-center border-b border-stone-200">
      <h1 className="serif text-4xl md:text-5xl lg:text-6xl tracking-widest uppercase mb-4 text-stone-800">
        L'Atelier de Beauté
      </h1>
      <p className="text-stone-500 uppercase tracking-widest text-xs font-light">
        Cyfrowe Projektowanie Wizerunku &bull; Klasa Premium
      </p>
    </header>
  );
};

export default Header;
