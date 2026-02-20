
import React, { useState } from 'react';
import Header from './components/Header';
import ImageUpload from './components/ImageUpload';
import ParameterSelection from './components/ParameterSelection';
import Loader from './components/Loader';
import { sendToWebhook } from './services/webhookService';
import { 
  HairLength, StylingParams, Gender, 
  HairStructure, ColorMode, ShavePattern 
} from './types';

const DEFAULT_PARAMS: StylingParams = {
  gender: Gender.FEMALE,
  selectionMode: 'PRESET',
  popularStyle: 'Naturalny',
  length: HairLength.MEDIUM,
  structure: HairStructure.STRAIGHT,
  isColorEnabled: false,
  colorMode: ColorMode.FULL,
  colorValue: '',
  shortenPercent: 0,
  isBald: false,
  baldOptions: {
    keepBeard: true,
    keepEyebrows: true,
  },
  isPatternEnabled: false,
  pattern: ShavePattern.NONE,
  patternText: '',
  patternSide: 'LEWA',
  description: '',
};

const App: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [params, setParams] = useState<StylingParams>(DEFAULT_PARAMS);
  const [result, setResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleMetamorphosis = async () => {
    if (!image) return;
    if (params.selectionMode === 'REFERENCE' && !params.referenceImage) {
      setError("Proszę wgrać zdjęcie referencyjne fryzury.");
      return;
    }
    
    setIsLoading(true);
    setError(null);

    try {
      const generatedImage = await sendToWebhook(image, params);
      setResult(generatedImage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError("Wystąpił błąd podczas przygotowywania projektu. Prosimy spróbować ponownie.");
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setResult(null);
    setImage(null);
    setParams(DEFAULT_PARAMS);
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] pb-24 selection:bg-stone-200">
      {isLoading && <Loader />}
      
      <Header />

      <main className="max-w-screen-xl mx-auto px-6 mt-8">
        {result ? (
          <div className="flex flex-col items-center animate-fade-in">
            <h2 className="serif text-3xl md:text-4xl mb-8 text-stone-800">Twój Nowy Wizerunek</h2>
            <div className="w-full max-w-2xl aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border-4 border-white mb-10 group relative">
              <img src={result} alt="Metamorfoza" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors pointer-events-none"></div>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
              <button 
                onClick={() => setResult(null)}
                className="flex-1 px-8 py-4 bg-stone-900 text-white rounded-full uppercase tracking-widest text-xs font-semibold hover:bg-stone-800 transition-all shadow-lg hover:shadow-xl active:scale-95"
              >
                Popraw Parametry
              </button>
              <button 
                onClick={reset}
                className="flex-1 px-8 py-4 bg-white border border-stone-200 text-stone-600 rounded-full uppercase tracking-widest text-xs font-semibold hover:bg-stone-50 transition-all active:scale-95"
              >
                Nowa Sesja
              </button>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Step 1: Media Selection */}
            <div className="sticky top-8 space-y-8">
              <div className="flex items-center gap-4 mb-2">
                <span className="w-8 h-8 rounded-full bg-stone-900 text-white flex items-center justify-center text-xs font-bold">1</span>
                <h2 className="serif text-2xl text-stone-800">Wgraj Zdjęcie</h2>
              </div>
              <ImageUpload currentImage={image} onImageSelected={setImage} />
              
              {error && (
                <div className="p-4 bg-red-50 text-red-600 text-sm rounded-xl text-center border border-red-100 animate-bounce">
                  {error}
                </div>
              )}

              {image && (
                <div className="hidden lg:block p-8 bg-white/50 rounded-2xl border border-stone-100 mt-12">
                   <p className="serif text-xl mb-4 text-stone-700 italic">"Prawdziwa elegancja tkwi w szczegółach"</p>
                   <p className="text-stone-400 text-[10px] uppercase tracking-widest leading-loose">
                      Przejdź do sekcji parametrów, aby dostosować stylizację do swoich potrzeb. Nasz algorytm zadba o realistyczny efekt końcowy.
                   </p>
                </div>
              )}
            </div>

            {/* Steps 2 & 3: Parameters */}
            <div className="bg-white/30 backdrop-blur-sm rounded-3xl border border-white shadow-sm pb-12">
              <ParameterSelection 
                params={params} 
                onChange={setParams} 
              />
              
              <div className="px-8 mt-4">
                <button
                  disabled={!image}
                  onClick={handleMetamorphosis}
                  className={`w-full py-6 rounded-full uppercase tracking-[0.4em] text-sm font-bold transition-all duration-500 shadow-xl active:scale-[0.98] ${
                    image 
                    ? 'bg-stone-900 text-white hover:bg-stone-800 hover:tracking-[0.5em]' 
                    : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  }`}
                >
                  Generuj Projekt
                </button>
                <div className="mt-6 flex items-center justify-center gap-2 text-stone-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                  <p className="text-[10px] uppercase tracking-widest font-light">Bezpieczne przetwarzanie obrazu AI</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="mt-32 py-16 border-t border-stone-200 text-center opacity-60">
        <p className="serif text-xl text-stone-800 mb-4 tracking-wider">L'Atelier de Beauté</p>
        <p className="text-stone-400 text-[10px] uppercase tracking-[0.5em]">
          Ekspertyza &bull; Styl &bull; Innowacja &bull; Premium
        </p>
      </footer>
    </div>
  );
};

export default App;
