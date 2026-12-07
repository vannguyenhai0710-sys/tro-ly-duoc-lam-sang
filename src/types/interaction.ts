export type SeverityLevel = 'Nhẹ' | 'Trung bình' | 'Nghiêm trọng';

export type InteractionType = 'Dược động học' | 'Dược lực học' | 'Hỗn hợp';

export type RegimenQualityRating =
  | 'Hợp lý'
  | 'Cần theo dõi'
  | 'Cần hiệu chỉnh'
  | 'Nguy cơ cao';

export interface NormalizedDrug {
  inputName: string;
  activeIngredient: string;
  drugClass: string;
}

export interface DrugInteractionItem {
  id: string;
  drugA: string;
  drugB: string;
  severity: SeverityLevel;
  interactionType: InteractionType;
  mechanism: string;
  clinicalConsequence: string;
  recommendation: string;
  monitoringParameters: string[];
}

export interface InteractionAnalysisResult {
  regimenQuality: {
    rating: RegimenQualityRating;
    summary: string;
  };
  drugsNormalized: NormalizedDrug[];
  interactions: DrugInteractionItem[];
  noInteractionMessage?: string;
  studyNotes: string[];
  medicalDisclaimer: string;
}

export interface AnalysisHistoryEntry {
  id: string;
  timestamp: string;
  drugs: string[];
  patientContext?: string;
  result: InteractionAnalysisResult;
}

export interface ClinicalCasePreset {
  id: string;
  title: string;
  specialty: string;
  description: string;
  drugs: string[];
  patientContext: string;
}
