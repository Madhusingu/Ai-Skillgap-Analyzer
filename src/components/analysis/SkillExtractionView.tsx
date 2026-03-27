import { useAnalysis } from '@/context/AnalysisContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { ArrowRight, ArrowLeft } from 'lucide-react';

const categoryLabel = { technical: 'Technical', soft: 'Soft Skills', tools: 'Tools & Frameworks' };
const categoryColor = { technical: 'bg-primary/10 text-primary', soft: 'bg-accent/10 text-accent', tools: 'bg-chart-3/10 text-chart-3' };

export const SkillExtractionView = () => {
  const { analysisResult, setCurrentStep } = useAnalysis();
  if (!analysisResult) return null;

  const renderSkills = (skills: typeof analysisResult.resumeSkills, title: string) => (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-['Space_Grotesk']">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {(['technical', 'soft', 'tools'] as const).map((cat) => {
          const catSkills = skills.filter((s) => s.category === cat);
          if (!catSkills.length) return null;
          return (
            <div key={cat}>
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                {categoryLabel[cat]}
              </h4>
              <div className="space-y-2">
                {catSkills.map((skill) => (
                  <div key={skill.name} className="flex items-center gap-3">
                    <Badge variant="secondary" className={`text-xs ${categoryColor[cat]}`}>
                      {skill.name}
                    </Badge>
                    <div className="flex-1">
                      <Progress value={skill.confidence * 100} className="h-1.5" />
                    </div>
                    <span className="text-xs text-muted-foreground w-10 text-right">
                      {Math.round(skill.confidence * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );

  return (
    <div className="max-w-5xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold font-['Space_Grotesk'] mb-2">Extracted Skills</h2>
        <p className="text-muted-foreground">AI-powered skill extraction from your documents</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {renderSkills(analysisResult.resumeSkills, 'Resume Skills')}
        {renderSkills(analysisResult.jdSkills, 'Job Description Skills')}
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setCurrentStep('upload')} className="gap-2">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Button onClick={() => setCurrentStep('analyze')} className="gap-2">
          View Analysis <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
