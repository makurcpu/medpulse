/**
 * Medical terms dictionary for accurate Swahili-English translation
 */

export interface MedicalTerm {
  sw: string;
  priority?: 'critical' | 'urgent' | 'important' | 'routine';
  category?: string;
}

export const medicalTerms = {
  symptoms: {
    // Critical symptoms
    'chest pain': { sw: 'maumivu ya kifua', priority: 'critical' },
    'difficulty breathing': { sw: 'shida ya kupumua', priority: 'critical' },
    'shortness of breath': { sw: 'kupumua kwa shida', priority: 'critical' },
    'severe bleeding': { sw: 'kutokwa na damu kwa wingi', priority: 'critical' },
    'unconscious': { sw: 'fahali / kutokuwa na fahamu', priority: 'critical' },
    'stroke symptoms': { sw: 'dalili za kiharusi', priority: 'critical' },
    'heart attack': { sw: 'm shuko wa moyo', priority: 'critical' },
    'severe burn': { sw: 'kuchomeka kwa kali', priority: 'critical' },
    'poisoning': { sw: 'kusumwa', priority: 'critical' },

    // Urgent symptoms
    'high fever': { sw: 'homa kali', priority: 'urgent' },
    'severe pain': { sw: 'maumivu makali', priority: 'urgent' },
    'heavy bleeding': { sw: 'kutokwa na damu nyingi', priority: 'urgent' },
    'broken bone': { sw: 'mfupa umevunjika', priority: 'urgent' },
    'deep cut': { sw: 'jeraha kubwa', priority: 'urgent' },
    'seizure': { sw: 'degedege', priority: 'urgent' },
    'severe allergic reaction': { sw: 'mzio mkali', priority: 'urgent' },
    'snake bite': { sw: 'kuumwa na nyoka', priority: 'urgent' },

    // Important symptoms
    'fever': { sw: 'homa', priority: 'important' },
    'headache': { sw: 'maumivu ya kichwa', priority: 'important' },
    'abdominal pain': { sw: 'maumivu ya tumbo', priority: 'important' },
    'back pain': { sw: 'maumivu ya mgongo', priority: 'important' },
    'diarrhea': { sw: 'kuhara', priority: 'important' },
    'vomiting': { sw: 'kutapika', priority: 'important' },
    'nausea': { sw: 'kichefuchefu', priority: 'important' },
    'cough': { sw: 'kikohozi', priority: 'important' },
    'rash': { sw: 'upele', priority: 'important' },
    'joint pain': { sw: 'maumivu ya viungo', priority: 'important' },
    'toothache': { sw: 'maumivu ya jino', priority: 'important' },
    'ear pain': { sw: 'maumivu ya sikio', priority: 'important' },

    // Routine symptoms
    'cold': { sw: 'mafua', priority: 'routine' },
    'flu': { sw: 'homa ya mafua', priority: 'routine' },
    'sore throat': { sw: 'koo kuuma', priority: 'routine' },
    'runny nose': { sw: 'pua kutokwa majimaji', priority: 'routine' },
    'fatigue': { sw: 'uchovu', priority: 'routine' },
    'minor cut': { sw: 'jeraha dogo', priority: 'routine' },
    'bruise': { sw: 'uvimbe', priority: 'routine' },
  },

  conditions: {
    // Chronic conditions
    'diabetes': { sw: 'kisukari / ugonjwa wa sukari', category: 'chronic' },
    'hypertension': { sw: 'shinikizo la juu la damu', category: 'chronic' },
    'asthma': { sw: 'pumu', category: 'chronic' },
    'epilepsy': { sw: 'kifafa', category: 'chronic' },
    'HIV/AIDS': { sw: 'VVU / UKIMWI', category: 'chronic' },
    'tuberculosis': { sw: 'kifua kikuu', category: 'chronic' },
    'cancer': { sw: 'saratani', category: 'chronic' },
    'heart disease': { sw: 'ugonjwa wa moyo', category: 'chronic' },
    'kidney disease': { sw: 'ugonjwa wa figo', category: 'chronic' },
    'liver disease': { sw: 'ugonjwa wa ini', category: 'chronic' },

    // Infectious diseases
    'malaria': { sw: 'malaria / homa ya malaria', category: 'infectious' },
    'typhoid': { sw: 'homa ya tumbo', category: 'infectious' },
    'cholera': { sw: 'kipindupindu', category: 'infectious' },
    'pneumonia': { sw: 'nimonia', category: 'infectious' },
    'measles': { sw: 'surua', category: 'infectious' },
    'chickenpox': { sw: 'tetekuwanga', category: 'infectious' },
    'influenza': { sw: 'mafua makali', category: 'infectious' },
    'COVID-19': { sw: 'COVID-19 / Korona', category: 'infectious' },

    // Pregnancy and maternity
    'pregnancy': { sw: 'ujauzito / mimba', category: 'maternity' },
    'labor': { sw: 'kuzaa / utungu', category: 'maternity' },
    'miscarriage': { sw: 'kuharibu mimba', category: 'maternity' },
    'antenatal care': { sw: 'huduma za kabla ya kuzaa', category: 'maternity' },
    'postnatal care': { sw: 'huduma za baada ya kuzaa', category: 'maternity' },

    // Mental health
    'depression': { sw: 'huzuni / kusononeka', category: 'mental' },
    'anxiety': { sw: 'wasiwasi / hofu', category: 'mental' },
    'stress': { sw: 'msongo wa mawazo', category: 'mental' },
    'mental illness': { sw: 'ugonjwa wa akili', category: 'mental' },
  },

  treatments: {
    'medication': { sw: 'dawa' },
    'injection': { sw: 'sindano' },
    'surgery': { sw: 'upasuaji' },
    'x-ray': { sw: 'picha ya X-ray' },
    'ultrasound': { sw: 'skrini ya tumbo' },
    'blood test': { sw: 'uchunguzi wa damu' },
    'vaccination': { sw: 'chanjo' },
    'prescription': { sw: 'dawa za daktari' },
    'bandage': { sw: 'bendeji' },
    'cast': { sw: 'kapu' },
    'stitches': { sw: 'kushona jeraha' },
  },

  specialties: {
    'general practitioner': { sw: 'daktari wa jumla' },
    'surgeon': { sw: 'daktari wa upasuaji' },
    'pediatrician': { sw: 'daktari wa watoto' },
    'gynecologist': { sw: 'daktari wa wanawake' },
    'obstetrician': { sw: 'daktari wa uzazi' },
    'cardiologist': { sw: 'daktari wa moyo' },
    'dermatologist': { sw: 'daktari wa ngozi' },
    'ophthalmologist': { sw: 'daktari wa macho' },
    'dentist': { sw: 'daktari wa meno' },
    'psychiatrist': { sw: 'daktari wa akili' },
    'orthopedic': { sw: 'daktari wa mifupa' },
    'neurologist': { sw: 'daktari wa neva' },
  },

  bodyParts: {
    'head': { sw: 'kichwa' },
    'neck': { sw: 'shingo' },
    'chest': { sw: 'kifua' },
    'back': { sw: 'mgongo' },
    'stomach': { sw: 'tumbo' },
    'arm': { sw: 'mkono' },
    'leg': { sw: 'mguu' },
    'hand': { sw: 'mkono' },
    'foot': { sw: 'mguu' },
    'eye': { sw: 'jicho' },
    'ear': { sw: 'sikio' },
    'nose': { sw: 'pua' },
    'mouth': { sw: 'mdomo' },
    'tooth': { sw: 'jino' },
    'heart': { sw: 'moyo' },
    'lung': { sw: 'pafu' },
    'kidney': { sw: 'figo' },
    'liver': { sw: 'ini' },
  },
} as const;

export type SymptomKey = keyof typeof medicalTerms.symptoms;
export type ConditionKey = keyof typeof medicalTerms.conditions;
export type TreatmentKey = keyof typeof medicalTerms.treatments;
export type SpecialtyKey = keyof typeof medicalTerms.specialties;
export type BodyPartKey = keyof typeof medicalTerms.bodyParts;
