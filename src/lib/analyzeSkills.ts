import { supabase } from '@/integrations/supabase/client';
import {
  FunctionsFetchError,
  FunctionsHttpError,
  FunctionsRelayError,
} from '@supabase/supabase-js';
import { AnalysisResult, Recommendation, Skill } from '@/types/analysis';

const TECHNICAL_SKILLS = [
  'javascript', 'typescript', 'python', 'java', 'c++', 'sql', 'react', 'node.js', 'node',
  'express', 'next.js', 'angular', 'vue', 'html', 'css', 'tailwind', 'redux', 'mongodb',
  'postgresql', 'mysql', 'firebase', 'supabase', 'graphql', 'rest api', 'docker', 'kubernetes',
  'aws', 'azure', 'gcp', 'machine learning', 'deep learning', 'tensorflow', 'pytorch',
  'nlp', 'data analysis', 'pandas', 'numpy', 'scikit-learn', 'power bi', 'tableau',
];

const TOOL_SKILLS = [
  'git', 'github', 'gitlab', 'jira', 'figma', 'postman', 'vscode', 'webpack', 'vite',
  'jenkins', 'circleci', 'github actions', 'linux', 'bash',
];

const SOFT_SKILLS = [
  'communication', 'leadership', 'teamwork', 'collaboration', 'problem solving', 'critical thinking',
  'adaptability', 'time management', 'presentation', 'mentoring', 'stakeholder management',
];

function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

function uniqueByName(skills: Skill[]): Skill[] {
  const map = new Map<string, Skill>();
  for (const skill of skills) {
    const key = normalize(skill.name);
    if (!map.has(key) || (map.get(key)?.confidence ?? 0) < skill.confidence) {
      map.set(key, skill);
    }
  }
  return Array.from(map.values());
}

function extractSkills(text: string): Skill[] {
  const normalized = normalize(text);
  const found: Skill[] = [];

  const collect = (list: string[], category: Skill['category'], confidence = 0.8) => {
    for (const item of list) {
      const escaped = item.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b${escaped}\\b`, 'i');
      if (regex.test(normalized)) {
        found.push({ name: item, category, confidence });
      }
    }
  };

  collect(TECHNICAL_SKILLS, 'technical', 0.86);
  collect(TOOL_SKILLS, 'tools', 0.8);
  collect(SOFT_SKILLS, 'soft', 0.78);

  // Keep output useful when known keywords are sparse.
  if (found.length < 5) {
    const fallbackTokens = normalized
      .split(/[^a-z0-9+.#-]+/g)
      .filter((token) => token.length >= 4)
      .slice(0, 12);

    for (const token of fallbackTokens) {
      found.push({ name: token, category: 'technical', confidence: 0.55 });
      if (found.length >= 8) break;
    }
  }

  return uniqueByName(found).slice(0, 20);
}

function tokenSet(value: string): Set<string> {
  return new Set(
    normalize(value)
      .split(/[^a-z0-9+.#-]+/g)
      .filter(Boolean)
  );
}

function similarity(a: string, b: string): number {
  const aSet = tokenSet(a);
  const bSet = tokenSet(b);
  if (aSet.size === 0 || bSet.size === 0) return 0;

  let intersection = 0;
  for (const token of aSet) {
    if (bSet.has(token)) intersection += 1;
  }
  const union = new Set([...aSet, ...bSet]).size;
  return union === 0 ? 0 : intersection / union;
}

function clampPercentage(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function buildFallbackAnalysis(resumeText: string, jdText: string): AnalysisResult {
  const resumeSkills = extractSkills(resumeText);
  const jdSkills = extractSkills(jdText);

  const skillMatches = jdSkills.map((jdSkill) => {
    let bestResumeSkill = '';
    let bestScore = 0;
    for (const resumeSkill of resumeSkills) {
      const score = similarity(resumeSkill.name, jdSkill.name);
      if (score > bestScore) {
        bestScore = score;
        bestResumeSkill = resumeSkill.name;
      }
    }

    const status = bestScore > 0.7 ? 'matched' : bestScore >= 0.3 ? 'partial' : 'missing';
    return {
      resumeSkill: bestResumeSkill,
      jdSkill: jdSkill.name,
      similarity: Number(bestScore.toFixed(2)),
      status,
    } as const;
  });

  const matchedCount = skillMatches.filter((item) => item.status === 'matched').length;
  const partialCount = skillMatches.filter((item) => item.status === 'partial').length;
  const overallRaw = jdSkills.length === 0 ? 0 : ((matchedCount + partialCount * 0.5) / jdSkills.length) * 100;
  const overallMatch = clampPercentage(overallRaw);

  const byCategory = ['technical', 'tools', 'soft'] as const;
  const categoryScores = byCategory.map((category) => {
    const resumeCount = resumeSkills.filter((skill) => skill.category === category).length;
    const jdCount = jdSkills.filter((skill) => skill.category === category).length;
    const ratio = jdCount === 0 ? 100 : (Math.min(resumeCount, jdCount) / jdCount) * 100;
    return {
      category: category === 'technical' ? 'Technical Skills'
        : category === 'tools' ? 'Tools & Platforms'
        : 'Soft Skills',
      resumeScore: clampPercentage((resumeCount / Math.max(1, jdCount || resumeCount || 1)) * 100),
      jdScore: clampPercentage(jdCount === 0 ? 100 : 100),
    };
  });

  // Keep at least 4 categories for UI compatibility.
  categoryScores.push({
    category: 'Overall Readiness',
    resumeScore: overallMatch,
    jdScore: 100,
  });

  const missingOrPartial = skillMatches.filter((match) => match.status !== 'matched').slice(0, 6);
  const recommendations: Recommendation[] = missingOrPartial.map((item) => ({
    skill: item.jdSkill,
    priority: item.status === 'missing' ? 'high' : 'medium',
    courses: [
      `Search "${item.jdSkill}" on Coursera`,
      `Practice "${item.jdSkill}" with project-based tutorials`,
    ],
    description: `Strengthen ${item.jdSkill} to improve your fit for this job description.`,
  }));

  const similarityMatrix = resumeSkills.slice(0, 8).flatMap((resumeSkill) =>
    jdSkills.slice(0, 8).map((jdSkill) => ({
      resumeSkill: resumeSkill.name,
      jdSkill: jdSkill.name,
      score: Number(similarity(resumeSkill.name, jdSkill.name).toFixed(2)),
    }))
  );

  return {
    resumeSkills,
    jdSkills,
    overallMatch,
    skillMatches,
    categoryScores,
    recommendations,
    similarityMatrix,
  };
}

export async function analyzeSkills(resumeText: string, jdText: string): Promise<AnalysisResult> {
  const { data, error } = await supabase.functions.invoke('analyze-skills', {
    body: { resumeText, jdText },
  });

  if (!error) return data as AnalysisResult;

  if (error instanceof FunctionsHttpError) {
    let details = '';

    try {
      const ctx = await error.context.json();
      details = ctx?.message ? String(ctx.message) : '';
    } catch {
      // ignore parse failures
    }
    console.warn('Edge function HTTP error, using fallback analyzer:', details || error.message);
    return buildFallbackAnalysis(resumeText, jdText);
  }

  if (error instanceof FunctionsRelayError) {
    console.warn('Supabase relay error, using fallback analyzer:', error.message);
    return buildFallbackAnalysis(resumeText, jdText);
  }

  if (error instanceof FunctionsFetchError) {
    console.warn('Supabase fetch error, using fallback analyzer:', error.message);
    return buildFallbackAnalysis(resumeText, jdText);
  }

  console.warn('Unknown analysis error, using fallback analyzer:', error.message);
  return buildFallbackAnalysis(resumeText, jdText);
}
