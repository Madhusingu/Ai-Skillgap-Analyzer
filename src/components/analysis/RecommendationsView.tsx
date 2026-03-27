import { useAnalysis } from '@/context/AnalysisContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Download, BookOpen, Users } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import jsPDF from 'jspdf';

const priorityColor = {
  high: 'bg-destructive/10 text-destructive border-destructive/20',
  medium: 'bg-chart-3/10 text-chart-3 border-chart-3/20',
  low: 'bg-primary/10 text-primary border-primary/20',
};

export const RecommendationsView = () => {
  const { analysisResult, setCurrentStep, viewMode, setViewMode } = useAnalysis();
  if (!analysisResult) return null;

  const { recommendations, skillMatches, overallMatch, categoryScores } = analysisResult;

  // Bar chart data: missing skill scores
  const missingSkills = skillMatches
    .filter((m) => m.status === 'missing' || m.status === 'partial')
    .map((m) => ({ name: m.jdSkill, gap: Math.round((1 - m.similarity) * 100) }))
    .sort((a, b) => b.gap - a.gap)
    .slice(0, 10);

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Skill Gap Analysis Report', 20, 20);
    doc.setFontSize(12);
    doc.text(`Overall Match: ${overallMatch}%`, 20, 35);

    let y = 50;
    doc.setFontSize(14);
    doc.text('Skill Matches', 20, y); y += 10;
    doc.setFontSize(10);
    skillMatches.forEach((m) => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.text(`${m.jdSkill} → ${m.resumeSkill || 'Missing'} (${Math.round(m.similarity * 100)}%) [${m.status}]`, 20, y);
      y += 7;
    });

    y += 10;
    doc.setFontSize(14);
    doc.text('Recommendations', 20, y); y += 10;
    doc.setFontSize(10);
    recommendations.forEach((r) => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.text(`[${r.priority.toUpperCase()}] ${r.skill}: ${r.description}`, 20, y);
      y += 7;
      r.courses.forEach((c) => {
        if (y > 270) { doc.addPage(); y = 20; }
        doc.text(`  • ${c}`, 25, y);
        y += 6;
      });
    });

    doc.save('skill-gap-report.pdf');
  };

  const exportCSV = () => {
    let csv = 'JD Skill,Resume Skill,Similarity,Status\n';
    skillMatches.forEach((m) => {
      csv += `"${m.jdSkill}","${m.resumeSkill}",${Math.round(m.similarity * 100)}%,${m.status}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'skill-gap-report.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold font-['Space_Grotesk'] mb-2">Recommendations & Report</h2>
        <p className="text-muted-foreground">Personalized upskilling path and exportable report</p>
      </div>

      {/* Role toggle */}
      <div className="flex justify-center mb-6">
        <div className="inline-flex rounded-lg border border-border p-1 bg-muted/50">
          <button
            onClick={() => setViewMode('jobseeker')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${viewMode === 'jobseeker' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'}`}
          >
            <BookOpen className="h-4 w-4" /> Job Seeker
          </button>
          <button
            onClick={() => setViewMode('recruiter')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${viewMode === 'recruiter' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'}`}
          >
            <Users className="h-4 w-4" /> Recruiter
          </button>
        </div>
      </div>

      <Tabs defaultValue="recommendations">
        <TabsList className="mb-6">
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          <TabsTrigger value="gaps">Gap Chart</TabsTrigger>
        </TabsList>

        <TabsContent value="recommendations">
          {viewMode === 'jobseeker' ? (
            <div className="grid gap-4">
              {recommendations.map((rec) => (
                <Card key={rec.skill} className="border-l-4" style={{ borderLeftColor: rec.priority === 'high' ? 'hsl(var(--destructive))' : rec.priority === 'medium' ? 'hsl(var(--chart-3))' : 'hsl(var(--primary))' }}>
                  <CardContent className="pt-5">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold font-['Space_Grotesk']">{rec.skill}</h3>
                      <Badge className={priorityColor[rec.priority]}>{rec.priority}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{rec.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {rec.courses.map((c) => (
                        <Badge key={c} variant="outline" className="text-xs">{c}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardHeader><CardTitle className="text-base font-['Space_Grotesk']">Candidate Assessment</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium">Overall Fit:</span>
                    <span className="text-2xl font-bold text-primary font-['Space_Grotesk']">{overallMatch}%</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {categoryScores.map((c) => (
                      <div key={c.category} className="p-3 rounded-lg border border-border">
                        <div className="text-xs text-muted-foreground">{c.category}</div>
                        <div className="text-lg font-bold font-['Space_Grotesk']">{c.resumeScore}%</div>
                        <div className="text-xs text-muted-foreground">Required: {c.jdScore}%</div>
                      </div>
                    ))}
                  </div>
                  <div>
                    <h4 className="text-sm font-medium mb-2">Missing Skills ({skillMatches.filter(m => m.status === 'missing').length})</h4>
                    <div className="flex flex-wrap gap-2">
                      {skillMatches.filter(m => m.status === 'missing').map(m => (
                        <Badge key={m.jdSkill} variant="destructive" className="text-xs">{m.jdSkill}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="gaps">
          <Card>
            <CardHeader><CardTitle className="text-base font-['Space_Grotesk']">Skill Gap Distribution</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={missingSkills} layout="vertical" margin={{ left: 80 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={80} />
                  <Tooltip />
                  <Bar dataKey="gap" radius={[0, 4, 4, 0]}>
                    {missingSkills.map((_, i) => (
                      <Cell key={i} fill={i < 3 ? 'hsl(var(--destructive))' : i < 6 ? 'hsl(var(--chart-3))' : 'hsl(var(--primary))'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Export buttons */}
      <div className="flex justify-between mt-8">
        <Button variant="outline" onClick={() => setCurrentStep('analyze')} className="gap-2">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <div className="flex gap-3">
          <Button variant="outline" onClick={exportCSV} className="gap-2">
            <Download className="h-4 w-4" /> CSV
          </Button>
          <Button onClick={exportPDF} className="gap-2">
            <Download className="h-4 w-4" /> PDF Report
          </Button>
        </div>
      </div>
    </div>
  );
};
