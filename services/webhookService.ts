
import { StylingParams, ShavePattern } from '../types';

export const WEBHOOK_URL = 'https://n8n.srv987108.hstgr.cloud/webhook/test1';

/** Konwertuje data URL (base64) na obiekt Blob */
function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

/**
 * Buduje payload JSON — tylko dane faktycznie wybrane przez użytkownika,
 * podzielone na czytelne sekcje gotowe do użycia w n8n.
 */
function buildPayload(params: StylingParams) {

  // ── SEKCJA 1: META ────────────────────────────────────────────────────────
  const meta = {
    event: 'generation_requested',
    timestamp: new Date().toISOString(),
    tryb: params.selectionMode,
  };

  // ── SEKCJA 2: STYL BAZOWY (tylko aktywny tryb) ───────────────────────────
  const styl_bazowy: Record<string, unknown> = {};

  if (params.selectionMode === 'PRESET') {
    styl_bazowy.gotowa_fryzura = {
      kolekcja: params.gender,
      wybrany_styl: params.popularStyle,
    };

    if (params.isBald) {
      styl_bazowy.opcja_lysiny = {
        zachowaj_zarost: params.baldOptions.keepBeard,
        zachowaj_brwi: params.baldOptions.keepEyebrows,
      };
    }

  } else if (params.selectionMode === 'REFERENCE') {
    styl_bazowy.wlasne_zdjecie = {
      info: 'Zdjęcie referencyjne przesłane jako plik binarny (pole: referenceImage)',
    };

  } else {
    // CUSTOM — standardowe cięcie
    // Używamy !== undefined (nie samego if) — shortenCm = 0 oznacza "typ CM wybrany, brak wartości"
    if (params.shortenCm !== undefined) {
      styl_bazowy.standardowe_ciecie = {
        typ_skracania: 'centymetry',
        wartosc: params.shortenCm,
      };
    } else if (params.shortenPercent > 0) {
      styl_bazowy.standardowe_ciecie = {
        typ_skracania: 'procent',
        wartosc: params.shortenPercent,
      };
    } else {
      styl_bazowy.standardowe_ciecie = {
        typ_skracania: 'odswiezenie_koncowek',
      };
    }
  }

  // ── SEKCJA 3: WYGLAD (tylko opcje aktywnie wybrane przez użytkownika) ────
  const wyglad: Record<string, unknown> = {};

  // Struktura — pomijamy gdy łyso (brak włosów = brak struktury)
  if (!params.isBald) {
    wyglad.struktura_wlosow = params.structure;
  }

  // Kolor — tylko jeśli użytkownik włączył toggle koloryzacji
  if (params.isColorEnabled) {
    const kolor: Record<string, unknown> = { tryb: params.colorMode };
    if (params.colorValue.trim()) {
      kolor.odcien = params.colorValue.trim();
    }
    wyglad.koloryzacja = kolor;
  }

  // Wzór — tylko jeśli użytkownik włączył toggle i wybrał konkretny wzór
  if (params.isPatternEnabled && params.pattern !== ShavePattern.NONE) {
    const wzor: Record<string, unknown> = {
      typ: params.pattern,
      strona: params.patternSide,
    };
    if (params.pattern === ShavePattern.CUSTOM && params.patternText?.trim()) {
      wzor.wlasny_napis = params.patternText.trim();
    }
    wyglad.wzor_wyciety = wzor;
  }

  // ── SEKCJA 4: UWAGI (tylko jeśli użytkownik coś wpisał) ──────────────────
  const payload: Record<string, unknown> = { meta, styl_bazowy, wyglad };

  if (params.description.trim()) {
    payload.uwagi_stylisty = params.description.trim();
  }

  return payload;
}

/**
 * Wysyła żądanie generacji do webhooka n8n.
 * Każda sekcja danych jest osobnym polem FormData — łatwe do mapowania w n8n.
 *
 * Pola binarne:  image, referenceImage (opcjonalne)
 * Pola tekstowe: meta, styl_bazowy, wyglad, uwagi_stylisty (opcjonalne)
 */
export const sendToWebhook = async (
  image: string,
  params: StylingParams
): Promise<string> => {
  const form = new FormData();

  // ── PLIKI BINARNE ─────────────────────────────────────────────────────────

  form.append('image', dataUrlToBlob(image), 'client-photo.jpg');

  if (params.selectionMode === 'REFERENCE' && params.referenceImage) {
    form.append('referenceImage', dataUrlToBlob(params.referenceImage), 'reference-photo.jpg');
  }

  // ── SEKCJE DANYCH (każda jako osobne pole JSON) ───────────────────────────

  const { meta, styl_bazowy, wyglad, uwagi_stylisty } = buildPayload(params) as {
    meta: unknown;
    styl_bazowy: unknown;
    wyglad: unknown;
    uwagi_stylisty?: string;
  };

  form.append('meta',        JSON.stringify(meta));
  form.append('styl_bazowy', JSON.stringify(styl_bazowy));
  form.append('wyglad',      JSON.stringify(wyglad));

  if (uwagi_stylisty) {
    form.append('uwagi_stylisty', uwagi_stylisty);
  }

  // ─────────────────────────────────────────────────────────────────────────

  const response = await fetch(WEBHOOK_URL, { method: 'POST', body: form });

  if (!response.ok) {
    throw new Error(`Webhook error: ${response.status} ${response.statusText}`);
  }

  // ── ODCZYT OBRAZU Z ODPOWIEDZI ────────────────────────────────────────────
  // n8n może zwrócić obraz jako binarny plik lub JSON z URL/base64

  const contentType = response.headers.get('Content-Type') || '';

  if (contentType.startsWith('image/')) {
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  }

  // Próba JSON — szukamy pola z URL lub base64 obrazu
  const data = await response.json();
  const imageUrl: string | undefined =
    data.image ?? data.imageUrl ?? data.url ?? data.data ?? data.result;

  if (imageUrl) return imageUrl;

  throw new Error('Webhook nie zwrócił obrazu w rozpoznawalnym formacie.');
};
