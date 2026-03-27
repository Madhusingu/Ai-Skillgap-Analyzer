import { useAnalysis } from '@/context/AnalysisContext';
import { FileUploadZone } from './FileUploadZone';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { analyzeSkills } from '@/lib/analyzeSkills';
import { useToast } from '@/hooks/use-toast';

export const UploadStep = () => {
  const {
    resumeText, setResumeText, jdText, setJdText,
    resumeFileName, setResumeFileName, jdFileName, setJdFileName,
    setCurrentStep, setAnalysisResult, isAnalyzing, setIsAnalyzing,
  } = useAnalysis();
  const { toast } = useToast();

  const canProceed = resumeText.length > 0 && jdText.length > 0;

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      const result = await analyzeSkills(resumeText, jdText);
      setAnalysisResult(result);
      setCurrentStep('extract');
    } catch (e: any) {
      toast({ title: 'Analysis Failed', description: e.message, variant: 'destructive' });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold font-['Space_Grotesk'] mb-2">Upload Documents</h2>
        <p className="text-muted-foreground">Upload your resume and the target job description to begin analysis</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <FileUploadZone
          label="Resume"
          description="Drop your resume here"
          fileName={resumeFileName}
          parsedText={resumeText}
          onTextParsed={(text, name) => { setResumeText(text); setResumeFileName(name); }}
        />
        <FileUploadZone
          label="Job Description"
          description="Drop job description here"
          fileName={jdFileName}
          parsedText={jdText}
          onTextParsed={(text, name) => { setJdText(text); setJdFileName(name); }}
        />
      </div>

      <div className="flex justify-center">
        <Button
          size="lg"
          disabled={!canProceed || isAnalyzing}
          onClick={handleAnalyze}
          className="gap-2 px-8"
        >
          {isAnalyzing ? 'Analyzing...' : 'Analyze Skills'}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
