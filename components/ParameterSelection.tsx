
import React, { useRef, useState, useEffect } from 'react';
import {
  HairLength, HairStructure, ColorMode,
  ShavePattern, StylingParams, Gender
} from '../types';

interface ParameterSelectionProps {
  params: StylingParams;
  onChange: (params: StylingParams) => void;
}

const MALE_STYLES = [
  'Buzz cut', 'Quiff', 'Mullet', 'French crop', 'Side part', 'Slick back', 'Blow out', 'Middle part', 'Messy hair'
];

const PRESETS_FEMALE = [
  'Bob', 'Long bob', 'Curtain bangs', 'Shag', 'Wolf cut', 'Pixie', 'Beach waves'
];

// Mapowanie styli na lokalne zdjęcia wyekstraktowane z fryzury.docx
const MALE_STYLE_PREVIEWS: Record<string, string> = {
  'Buzz cut': '/hairstyles/buzz-cut.png',
  'Quiff': '/hairstyles/quiff.png',
  'Mullet': '/hairstyles/mullet.png',
  'French crop': '/hairstyles/french-crop.png',
  'Side part': '/hairstyles/side-part.png',
  'Slick back': '/hairstyles/slick-back.png',
  'Blow out': '/hairstyles/blow-out.png',
  'Middle part': '/hairstyles/middle-part.png',
  'Messy hair': '/hairstyles/messy-hair.png',
};

const ParameterSelection: React.FC<ParameterSelectionProps> = ({ params, onChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [shorteningType, setShorteningType] = useState<'CM' | 'PERCENT'>(params.shortenCm !== undefined ? 'CM' : 'PERCENT');
  const [modalStyle, setModalStyle] = useState<string | null>(null);

  // Zamknij modal klawiszem Escape
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalStyle(null);
    };
    if (modalStyle) {
      document.addEventListener('keydown', handleKey);
    }
    return () => document.removeEventListener('keydown', handleKey);
  }, [modalStyle]);

  const updateParam = (key: keyof StylingParams, value: any) => {
    onChange({ ...params, [key]: value });
  };

  // Zmiana trybu — czyści dane z poprzedniego trybu (tryby są rozłączne)
  const handleModeChange = (mode: 'PRESET' | 'REFERENCE' | 'CUSTOM') => {
    const base = { ...params, selectionMode: mode };
    if (mode === 'PRESET') {
      onChange({ ...base, referenceImage: undefined, shortenCm: undefined, shortenPercent: 0 });
    } else if (mode === 'REFERENCE') {
      onChange({ ...base, popularStyle: '', isBald: false, shortenCm: undefined, shortenPercent: 0 });
    } else {
      // CUSTOM — reset danych z innych trybów ORAZ reset skracania do czystego stanu
      onChange({ ...base, popularStyle: '', referenceImage: undefined, isBald: false, shortenCm: undefined, shortenPercent: 0 });
    }
  };

  const updateShortening = (type: 'CM' | 'PERCENT', value: number | undefined) => {
    if (type === 'CM') {
      onChange({
        ...params,
        // value ?? 0 — ustawia shortenCm = 0 gdy user kliknie "W Centymetrach"
        // bez wpisania wartości; 0 ≠ undefined, więc webhook wie że typ to CM
        shortenCm: value ?? 0,
        shortenPercent: 0
      });
    } else {
      onChange({
        ...params,
        shortenCm: undefined,
        shortenPercent: value || 0
      });
    }
  };

  const handleReferenceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateParam('referenceImage', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStyleClick = (style: string) => {
    // Jedna atomowa aktualizacja — unikamy podwójnego wywołania onChange (bug React batching)
    onChange({ ...params, popularStyle: style, isBald: false });
    // Modal otwiera się tylko po kliknięciu karty podglądu poniżej gridu
  };

  const selectedPreview = params.popularStyle && params.gender === Gender.MALE
    ? MALE_STYLE_PREVIEWS[params.popularStyle]
    : null;

  return (
    <div className="w-full max-w-2xl mx-auto py-6 px-4 space-y-12">

      {/* Modal z podglądem fryzury */}
      {modalStyle && MALE_STYLE_PREVIEWS[modalStyle] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setModalStyle(null)}
          style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}
        >
          <div
            className="relative max-w-2xl w-full rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={MALE_STYLE_PREVIEWS[modalStyle]}
              alt={modalStyle}
              className="w-full h-auto object-contain"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none"></div>
            <div className="absolute bottom-6 left-6">
              <p className="text-[10px] uppercase tracking-[0.3em] text-white/60 mb-1">Kolekcja Męska</p>
              <p className="serif text-3xl text-white">{modalStyle}</p>
            </div>
            <button
              type="button"
              onClick={() => setModalStyle(null)}
              className="absolute top-4 right-4 w-9 h-9 bg-white/10 hover:bg-white/25 backdrop-blur-sm rounded-full flex items-center justify-center transition-all"
              aria-label="Zamknij"
            >
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
        </div>
      )}

      <section>
        <h2 className="serif text-2xl text-stone-800 mb-6 flex items-center gap-4">
          <span className="w-8 h-8 rounded-full bg-stone-900 text-white flex items-center justify-center text-xs font-bold">2</span>
          Bazowy Kierunek Stylu
        </h2>

        <div className="flex bg-stone-100 p-1 rounded-2xl mb-8 flex-wrap">
          <button
            type="button"
            onClick={() => handleModeChange('PRESET')}
            className={`flex-1 min-w-[100px] py-3 text-[10px] uppercase tracking-widest font-bold rounded-xl transition-all ${params.selectionMode === 'PRESET' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-400'}`}
          >
            Gotowa Fryzura
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('REFERENCE')}
            className={`flex-1 min-w-[100px] py-3 text-[10px] uppercase tracking-widest font-bold rounded-xl transition-all ${params.selectionMode === 'REFERENCE' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-400'}`}
          >
            Własne Zdjęcie
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('CUSTOM')}
            className={`flex-1 min-w-[100px] py-3 text-[10px] uppercase tracking-widest font-bold rounded-xl transition-all ${params.selectionMode === 'CUSTOM' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-400'}`}
          >
            Standardowe cięcie
          </button>
        </div>

        {params.selectionMode === 'PRESET' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex gap-4 justify-center mb-10">
               <button
                  type="button"
                  onClick={() => updateParam('gender', Gender.MALE)}
                  className={`px-6 py-2 rounded-full border text-[10px] tracking-widest uppercase transition-all ${params.gender === Gender.MALE ? 'bg-stone-900 text-white border-stone-900' : 'bg-white text-stone-400 border-stone-200'}`}
               >
                  Kolekcja Męska
               </button>
               <button
                  type="button"
                  onClick={() => updateParam('gender', Gender.FEMALE)}
                  className={`px-6 py-2 rounded-full border text-[10px] tracking-widest uppercase transition-all ${params.gender === Gender.FEMALE ? 'bg-stone-900 text-white border-stone-900' : 'bg-white text-stone-400 border-stone-200'}`}
               >
                  Kolekcja Damska
               </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(params.gender === Gender.MALE ? MALE_STYLES : PRESETS_FEMALE).map((style) => {
                const isSelected = params.popularStyle === style && !params.isBald;
                const hasPreview = params.gender === Gender.MALE && MALE_STYLE_PREVIEWS[style];
                return (
                  <button
                    type="button"
                    key={style}
                    onClick={() => handleStyleClick(style)}
                    className={`relative py-6 px-4 rounded-xl border text-[10px] font-bold uppercase tracking-widest transition-all group ${
                      isSelected
                        ? 'bg-stone-900 text-white border-stone-900 shadow-lg'
                        : 'bg-white text-stone-500 border-stone-200 hover:border-stone-400'
                    }`}
                  >
                    {style}
                    {hasPreview && (
                      <span className={`absolute top-2 right-2 w-4 h-4 rounded-full flex items-center justify-center transition-all ${
                        isSelected ? 'bg-white/20' : 'bg-stone-100 group-hover:bg-stone-200'
                      }`}>
                        <svg className={`w-2.5 h-2.5 ${isSelected ? 'text-white' : 'text-stone-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                        </svg>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Podgląd wybranej fryzury pod gridem */}
            {selectedPreview && !params.isBald && (
              <div className="mt-8 animate-fade-in">
                <button
                  type="button"
                  onClick={() => setModalStyle(params.popularStyle!)}
                  className="w-full group relative aspect-[16/9] rounded-2xl overflow-hidden shadow-xl border-2 border-stone-900/5 hover:border-stone-900/20 transition-all block"
                >
                  <img src={selectedPreview} alt={params.popularStyle} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  <div className="absolute bottom-4 left-6 text-left">
                    <p className="text-[10px] uppercase tracking-[0.3em] text-white/70 mb-1">Wybrany podgląd</p>
                    <p className="serif text-2xl text-white">{params.popularStyle}</p>
                  </div>
                  <div className="absolute top-4 right-4 w-9 h-9 bg-white/10 group-hover:bg-white/25 backdrop-blur-sm rounded-full flex items-center justify-center transition-all">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/>
                    </svg>
                  </div>
                </button>
              </div>
            )}

            {params.gender === Gender.MALE && (
              <p className="text-center text-[9px] uppercase tracking-widest text-stone-300 -mt-2">
                Kliknij fryzurę aby wybrać &bull; kliknij podgląd aby powiększyć
              </p>
            )}

            <div className="pt-4 border-t border-stone-100">
               <button
                  type="button"
                  onClick={() => updateParam('isBald', !params.isBald)}
                  className={`w-full py-4 border-2 border-dashed rounded-xl text-[10px] uppercase tracking-widest font-bold transition-all ${params.isBald ? 'bg-stone-900 text-white border-stone-900' : 'text-stone-400 border-stone-200 hover:border-stone-400'}`}
               >
                  {params.isBald ? 'Wyłącz opcję na łyso' : 'Opcja: Na łyso'}
               </button>
            </div>
          </div>
        )}

        {params.selectionMode === 'REFERENCE' && (
          <div className="space-y-6 animate-fade-in text-center">
            <h3 className="text-[10px] uppercase tracking-widest text-stone-400 mb-4 font-bold">Wgraj zdjęcie fryzury, którą chcesz odwzorować</h3>
            <div
              className={`relative w-full aspect-[4/3] rounded-2xl bg-stone-50 border-2 border-dashed border-stone-200 flex items-center justify-center overflow-hidden transition-all hover:border-stone-400 cursor-pointer ${params.referenceImage ? 'border-solid border-stone-800' : ''}`}
              onClick={() => fileInputRef.current?.click()}
            >
              {params.referenceImage ? (
                <img src={params.referenceImage} alt="Referencja" className="w-full h-full object-cover" />
              ) : (
                <div className="p-8 text-stone-400">
                  <svg className="w-12 h-12 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="text-xs uppercase tracking-widest">Kliknij aby wgrać referencję</span>
                </div>
              )}
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleReferenceUpload}
              accept="image/*"
              className="hidden"
            />
            {params.referenceImage && (
              <button
                type="button"
                onClick={() => updateParam('referenceImage', undefined)}
                className="text-[10px] text-stone-400 uppercase tracking-widest underline underline-offset-4"
              >
                Usuń zdjęcie
              </button>
            )}
          </div>
        )}

        {params.selectionMode === 'CUSTOM' && (
          <div className="space-y-8 animate-fade-in">
             <div className="grid grid-cols-1 gap-8">
                <section className="bg-white p-8 rounded-2xl border border-stone-100 shadow-sm space-y-8">
                  <div className="flex flex-col items-center space-y-6">
                    <h3 className="text-[10px] uppercase tracking-widest text-stone-400 font-bold">Typ skracania</h3>
                    <div className="flex bg-stone-50 p-1 rounded-xl w-full max-w-xs border border-stone-200">
                      <button
                        type="button"
                        onClick={() => {
                          setShorteningType('CM');
                          updateShortening('CM', params.shortenCm);
                        }}
                        className={`flex-1 py-2 text-[10px] uppercase tracking-widest font-bold rounded-lg transition-all ${shorteningType === 'CM' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-400'}`}
                      >
                        W Centymetrach
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShorteningType('PERCENT');
                          updateShortening('PERCENT', params.shortenPercent);
                        }}
                        className={`flex-1 py-2 text-[10px] uppercase tracking-widest font-bold rounded-lg transition-all ${shorteningType === 'PERCENT' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-400'}`}
                      >
                        Procentowo
                      </button>
                    </div>
                  </div>

                  <div className="max-w-sm mx-auto w-full animate-fade-in">
                    {shorteningType === 'CM' ? (
                      <div className="space-y-3">
                        <h3 className="text-[10px] uppercase tracking-widest text-stone-400 font-bold text-center">Wartość (cm)</h3>
                        <input
                          type="number"
                          value={params.shortenCm || ''}
                          placeholder="Np. 3"
                          onChange={(e) => updateShortening('CM', e.target.value ? Number(e.target.value) : undefined)}
                          className="w-full p-4 bg-stone-50 border border-stone-200 rounded-xl text-center text-lg serif outline-none focus:border-stone-900 transition-all"
                        />
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <h3 className="text-[10px] uppercase tracking-widest text-stone-400 font-bold text-center">Wartość (%)</h3>
                        <input
                          type="number"
                          value={params.shortenPercent || ''}
                          placeholder="Np. 25"
                          onChange={(e) => updateShortening('PERCENT', e.target.value ? Number(e.target.value) : 0)}
                          className="w-full p-4 bg-stone-50 border border-stone-200 rounded-xl text-center text-lg serif outline-none focus:border-stone-900 transition-all"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex justify-center pt-2">
                    {(params.shortenCm || params.shortenPercent > 0) && (
                      <button
                        type="button"
                        onClick={() => {
                          onChange({ ...params, shortenCm: undefined, shortenPercent: 0 });
                        }}
                        className="text-[10px] text-stone-300 hover:text-stone-600 uppercase tracking-widest flex items-center gap-2 transition-colors"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                        Resetuj skracanie
                      </button>
                    )}
                  </div>
                </section>
             </div>
          </div>
        )}
      </section>

      <section className="pt-12 border-t border-stone-200">
        <h2 className="serif text-2xl text-stone-800 mb-8 flex items-center gap-4">
          <span className="w-8 h-8 rounded-full bg-stone-900 text-white flex items-center justify-center text-xs font-bold">3</span>
          Wykończenie (Opcjonalne)
        </h2>

        <div className="space-y-10">
          {params.isBald && (
            <div className="p-6 bg-stone-50 rounded-2xl border border-stone-200 space-y-4">
               <h3 className="text-[10px] uppercase tracking-widest text-stone-800 font-bold">Personalizacja Łysiny</h3>
               <div className="flex flex-col gap-4">
                  <label className="flex items-center gap-4 cursor-pointer">
                    <input type="checkbox" checked={params.baldOptions.keepBeard} onChange={(e) => updateParam('baldOptions', {...params.baldOptions, keepBeard: e.target.checked})} className="w-5 h-5 accent-stone-900 rounded" />
                    <span className="text-xs text-stone-600 uppercase tracking-widest">Zachowaj zarost</span>
                  </label>
                  <label className="flex items-center gap-4 cursor-pointer">
                    <input type="checkbox" checked={params.baldOptions.keepEyebrows} onChange={(e) => updateParam('baldOptions', {...params.baldOptions, keepEyebrows: e.target.checked})} className="w-5 h-5 accent-stone-900 rounded" />
                    <span className="text-xs text-stone-600 uppercase tracking-widest">Zachowaj brwi</span>
                  </label>
               </div>
            </div>
          )}

          {!params.isBald && (
            <section>
              <h3 className="text-[10px] uppercase tracking-widest text-stone-400 mb-3 font-bold">Zmiana struktury</h3>
              <select
                value={params.structure}
                onChange={(e) => updateParam('structure', e.target.value)}
                className="w-full p-4 bg-white border border-stone-200 rounded-xl text-sm outline-none focus:border-stone-900 transition-colors"
              >
                {Object.values(HairStructure).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </section>
          )}

          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] uppercase tracking-widest text-stone-400 font-bold">Koloryzacja</h3>
              <label className="flex items-center gap-3 cursor-pointer group">
                <span className="text-[10px] uppercase tracking-widest text-stone-300 group-hover:text-stone-500 transition-colors">Włącz koloryzację</span>
                <div
                  onClick={() => updateParam('isColorEnabled', !params.isColorEnabled)}
                  className={`relative w-12 h-6 rounded-full transition-all duration-300 ${params.isColorEnabled ? 'bg-stone-900' : 'bg-stone-200'}`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform duration-300 ${params.isColorEnabled ? 'translate-x-6' : ''}`}></div>
                </div>
              </label>
            </div>

            <div className={`space-y-6 transition-all duration-500 overflow-hidden ${params.isColorEnabled ? 'max-h-96 opacity-100 mt-6' : 'max-h-0 opacity-0 pointer-events-none'}`}>
              <div className="grid grid-cols-2 gap-3">
                {Object.values(ColorMode).map(mode => (
                  <button
                    type="button"
                    key={mode}
                    onClick={() => updateParam('colorMode', mode)}
                    className={`py-3 rounded-lg text-[10px] tracking-widest uppercase border transition-all ${params.colorMode === mode ? 'bg-stone-900 text-white' : 'bg-white text-stone-500 border-stone-200'}`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={params.colorValue}
                placeholder="Odcień (np. chłodny popiel, espresso...)"
                onChange={(e) => updateParam('colorValue', e.target.value)}
                className="w-full p-4 bg-white border border-stone-200 rounded-xl text-sm outline-none focus:border-stone-900"
              />
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] uppercase tracking-widest text-stone-400 font-bold">Wzory & Wycięcia</h3>
              <label className="flex items-center gap-3 cursor-pointer group">
                <span className="text-[10px] uppercase tracking-widest text-stone-300 group-hover:text-stone-500 transition-colors">Włącz wzory</span>
                <div
                  onClick={() => updateParam('isPatternEnabled', !params.isPatternEnabled)}
                  className={`relative w-12 h-6 rounded-full transition-all duration-300 ${params.isPatternEnabled ? 'bg-stone-900' : 'bg-stone-200'}`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform duration-300 ${params.isPatternEnabled ? 'translate-x-6' : ''}`}></div>
                </div>
              </label>
            </div>

            <div className={`space-y-6 transition-all duration-500 overflow-hidden ${params.isPatternEnabled ? 'max-h-96 opacity-100 mt-6' : 'max-h-0 opacity-0 pointer-events-none'}`}>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {Object.values(ShavePattern).filter(p => p !== ShavePattern.NONE).map(p => (
                  <button
                      type="button"
                      key={p}
                      onClick={() => updateParam('pattern', p)}
                      className={`py-3 rounded-lg text-[10px] tracking-widest uppercase border transition-all ${params.pattern === p ? 'bg-stone-900 text-white' : 'bg-white text-stone-400'}`}
                  >
                      {p}
                  </button>
                ))}
              </div>
              {params.pattern === ShavePattern.CUSTOM && (
                <input
                  type="text"
                  value={params.patternText}
                  placeholder="Treść napisu..."
                  onChange={(e) => updateParam('patternText', e.target.value)}
                  className="w-full p-3 bg-white border border-stone-200 rounded-lg text-sm"
                />
              )}
              <div className="flex gap-2 justify-center pt-2">
                {['LEWA', 'PRAWA', 'TYŁ'].map(side => (
                  <button
                      type="button"
                      key={side}
                      onClick={() => updateParam('patternSide', side)}
                      className={`flex-1 py-3 rounded-lg text-[10px] tracking-widest uppercase border transition-all ${params.patternSide === side ? 'bg-stone-900 text-white' : 'bg-white text-stone-400'}`}
                  >
                      {side}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-[10px] uppercase tracking-widest text-stone-400 mb-4 font-bold">Doprecyzowanie Stylu</h3>
            <textarea
              value={params.description}
              onChange={(e) => updateParam('description', e.target.value)}
              placeholder="Np. 'Zostaw dłuższą grzywkę', 'Mocno wygolone boki', 'Efekt wet-look'..."
              className="w-full h-32 p-4 bg-white border border-stone-200 rounded-xl text-sm outline-none focus:border-stone-900 resize-none transition-colors"
            />
          </section>
        </div>
      </section>
    </div>
  );
};

export default ParameterSelection;
