export enum Gender {
  MALE = 'MĘŻCZYZNA',
  FEMALE = 'KOBIETA',
}

export enum HairLength {
  VERY_SHORT = 'BARDZO KRÓTKIE (0–1 CM)',
  SHORT = 'KRÓTKIE (1–5 CM)',
  MEDIUM = 'ŚREDNIE (5–12 CM)',
  LONG = 'DŁUGIE (12–25 CM)',
  VERY_LONG = 'BARDZO DŁUGIE (25+ CM)',
}

export enum HairStructure {
  STRAIGHT = 'PROSTE',
  WAVY = 'FALOWANE',
  CURLY = 'KRĘCONE',
  AFRO = 'AFRO / BARDZO KRĘCONE',
}

export enum ColorMode {
  FULL = 'CAŁOŚĆ',
  OMBRE = 'OMBRE',
  BALAYAGE = 'BALAYAGE',
  HIGHLIGHTS = 'PASEMKA',
}

export enum ShavePattern {
  NONE = 'BRAK',
  LINES = 'LINIE',
  LIGHTNING = 'BŁYSKAWICA',
  STAR = 'GWIAZDA',
  CUSTOM = 'WŁASNY NAPIS',
}

export interface StylingParams {
  gender: Gender;
  selectionMode: 'PRESET' | 'CUSTOM' | 'REFERENCE';
  popularStyle: string;
  length: HairLength;
  structure: HairStructure;
  referenceImage?: string;
  isColorEnabled: boolean;
  colorMode: ColorMode;
  colorValue: string;
  shortenPercent: number;
  shortenCm?: number; // New property
  isBald: boolean;
  baldOptions: {
    keepBeard: boolean;
    keepEyebrows: boolean;
  };
  isPatternEnabled: boolean;
  pattern: ShavePattern;
  patternText?: string;
  patternSide: 'LEWA' | 'PRAWA' | 'TYŁ';
  description: string;
}