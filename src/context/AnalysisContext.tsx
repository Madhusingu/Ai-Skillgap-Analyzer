import React, { createContext, useContext, useState, ReactNode } from 'react';
import { AnalysisResult, AnalysisStep } from '@/types/analysis';

interface AnalysisContextType {
  currentStep: AnalysisStep;
  setCurrentStep: (step: AnalysisStep) => void;
  resumeText: string;
  setResumeText: (text: string) => void;
  jdText: string;
  setJdText: (text: string) => void;
  resumeFileName: string;
  setResumeFileName: (name: string) => void;
  jdFileName: string;
  setJdFileName: (name: string) => void;
  analysisResult: AnalysisResult | null;
  setAnalysisResult: (result: AnalysisResult | null) => void;
  isAnalyzing: boolean;
  setIsAnalyzing: (v: boolean) => void;
  viewMode: 'jobseeker' | 'recruiter';
  setViewMode: (mode: 'jobseeker' | 'recruiter') => void;
}

const AnalysisContext = createContext<AnalysisContextType | null>(null);

export const useAnalysis = () => {
  const ctx = useContext(AnalysisContext);
  if (!ctx) throw new Error('useAnalysis must be used within AnalysisProvider');
  return ctx;
};

export const AnalysisProvider = ({ children }: { children: ReactNode }) => {
  const [currentStep, setCurrentStep] = useState<AnalysisStep>('upload');
  const [resumeText, setResumeText] = useState('');
  const [jdText, setJdText] = useState('');
  const [resumeFileName, setResumeFileName] = useState('');
  const [jdFileName, setJdFileName] = useState('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [viewMode, setViewMode] = useState<'jobseeker' | 'recruiter'>('jobseeker');

  return (
    <AnalysisContext.Provider value={{
      currentStep, setCurrentStep,
      resumeText, setResumeText,
      jdText, setJdText,
      resumeFileName, setResumeFileName,
      jdFileName, setJdFileName,
      analysisResult, setAnalysisResult,
      isAnalyzing, setIsAnalyzing,
      viewMode, setViewMode,
    }}>
      {children}
    </AnalysisContext.Provider>
  );
};
