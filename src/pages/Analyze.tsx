import { AnalysisProvider, useAnalysis } from '@/context/AnalysisContext';
import { StepIndicator } from '@/components/StepIndicator';
import { UploadStep } from '@/components/upload/UploadStep';
import { SkillExtractionView } from '@/components/analysis/SkillExtractionView';
import { GapAnalysisDashboard } from '@/components/analysis/GapAnalysisDashboard';
import { RecommendationsView } from '@/components/analysis/RecommendationsView';
import { Link } from 'react-router-dom';
import { Target } from 'lucide-react';

const AnalyzeContent = () => {
  const { currentStep } = useAnalysis();

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-primary flex items-center justify-center">
              <Target className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
            <span className="font-bold text-sm font-['Space_Grotesk']">SkillGap AI</span>
          </Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <StepIndicator currentStep={currentStep} />

        {currentStep === 'upload' && <UploadStep />}
        {currentStep === 'extract' && <SkillExtractionView />}
        {currentStep === 'analyze' && <GapAnalysisDashboard />}
        {currentStep === 'report' && <RecommendationsView />}
      </div>
    </div>
  );
};

const Analyze = () => (
  <AnalysisProvider>
    <AnalyzeContent />
  </AnalysisProvider>
);

export default Analyze;
