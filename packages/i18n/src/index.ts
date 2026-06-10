export { medicalTerms } from './medical-terms';
export type {
  MedicalTerm,
  SymptomKey,
  ConditionKey,
  TreatmentKey,
  SpecialtyKey,
  BodyPartKey,
} from './medical-terms';

// Import translations
import swTranslations from '../translations/sw.json';
import enTranslations from '../translations/en.json';

export const translations = {
  sw: swTranslations,
  en: enTranslations,
} as const;

export type Locale = 'sw' | 'en';

export function getTranslations(locale: Locale) {
  return translations[locale];
}
