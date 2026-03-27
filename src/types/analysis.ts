export interface Skill {
  name: string;
  category: 'technical' | 'soft' | 'tools';
  confidence: number;
}

export interface SkillMatch {
  resumeSkill: string;
  jdSkill: string;
  similarity: number;
  status: 'matched' | 'partial' | 'missing';
}

export interface CategoryScore {
  category: string;
  resumeScore: number;
  jdScore: number;
}

export interface Recommendation {
  skill: string;
  priority: 'high' | 'medium' | 'low';
  courses: string[];
  description: string;
}

export interface AnalysisResult {
  resumeSkills: Skill[];
  jdSkills: Skill[];
  overallMatch: number;
  skillMatches: SkillMatch[];
  categoryScores: CategoryScore[];
  recommendations: Recommendation[];
  similarityMatrix: { resumeSkill: string; jdSkill: string; score: number }[];
}

export type AnalysisStep = 'upload' | 'extract' | 'analyze' | 'report';
