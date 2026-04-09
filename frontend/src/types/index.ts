export interface CategoryData {
  key: string;
  label: string;
  labelEn: string;
  color: string;
  userPct: number;
  globalPct: number;
  diff: number;
}

export interface AnalysisResult {
  user: {
    username: string;
    mediaCount: number;
    analyzedCount?: number;
    isDemo?: boolean;
  };
  categories: CategoryData[];
  topCategories: CategoryData[];
  overRepresented: CategoryData[];
  underRepresented: CategoryData[];
  summary: string;
}

export interface User {
  id: string;
  username: string;
  accountType: string;
  mediaCount: number;
  isDemo?: boolean;
}
