import { useAnalysis } from '@/context/AnalysisContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, Legend, Tooltip,
} from 'recharts';
import { cn } from '@/lib/utils';

export const GapAnalysisDashboard = () => {
  const { analysisResult, setCurrentStep } = useAnalysis();
  if (!analysisResult) return null;

  const { overallMatch, skillMatches, categoryScores, similarityMatrix } = analysisResult;

  // Build radar data
  const radarData = categoryScores.map((c) => ({
    category: c.category,
    Resume: c.resumeScore,
    'Job Desc': c.jdScore,
  }));

  // Unique skills for heatmap
  const resumeSkillNames = [...new Set(similarityMatrix.map((s) => s.resumeSkill))];
  const jdSkillNames = [...new Set(similarityMatrix.map((s) => s.jdSkill))];

  const getHeatColor = (score: number) => {
    if (score >= 0.8) return 'bg-primary/80 text-primary-foreground';
    if (score >= 0.5) return 'bg-primary/40 text-foreground';
    if (score >= 0.3) return 'bg-primary/20 text-foreground';
    return 'bg-muted text-muted-foreground';
  };

  const matchedCount = skillMatches.filter((m) => m.status === 'matched').length;
  const partialCount = skillMatches.filter((m) => m.status === 'partial').length;
  const missingCount = skillMatches.filter((m) => m.status === 'missing').length;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold font-['Space_Grotesk'] mb-2">Skill Gap Analysis</h2>
        <p className="text-muted-foreground">Comprehensive comparison between your skills and job requirements</p>
      </div>

      {/* Top row: Match score + quick stats */}
      <div className="grid md:grid-cols-4 gap-4 mb-6">
        <Card className="md:col-span-1">
          <CardContent className="pt-6 flex flex-col items-center justify-center">
            <div className="relative h-32 w-32">
              <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
                <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--primary))" strokeWidth="8"
                  strokeDasharray={`${overallMatch * 2.64} 264`} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-3xl font-bold font-['Space_Grotesk']">{overallMatch}%</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-2">Overall Match</p>
          </CardContent>
        </Card>

        {[
          { label: 'Matched', count: matchedCount, color: 'text-primary' },
          { label: 'Partial', count: partialCount, color: 'text-accent' },
          { label: 'Missing', count: missingCount, color: 'text-destructive' },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="pt-6 text-center">
              <div className={cn('text-3xl font-bold font-["Space_Grotesk"]', s.color)}>{s.count}</div>
              <p className="text-sm text-muted-foreground mt-1">{s.label} Skills</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Radar chart + Skill table */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader><CardTitle className="text-base font-['Space_Grotesk']">Category Comparison</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="category" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Radar name="Resume" dataKey="Resume" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.3} />
                <Radar name="Job Desc" dataKey="Job Desc" stroke="hsl(var(--accent))" fill="hsl(var(--accent))" fillOpacity={0.3} />
                <Legend />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base font-['Space_Grotesk']">Skill Comparison</CardTitle></CardHeader>
          <CardContent className="max-h-[340px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>JD Skill</TableHead>
                  <TableHead>Resume Skill</TableHead>
                  <TableHead>Match</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {skillMatches.map((m, i) => (
                  <TableRow key={i}>
                    <TableCell className="text-sm">{m.jdSkill}</TableCell>
                    <TableCell className="text-sm">{m.resumeSkill || '—'}</TableCell>
                    <TableCell className="text-sm">{Math.round(m.similarity * 100)}%</TableCell>
                    <TableCell>
                      <Badge variant={m.status === 'matched' ? 'default' : m.status === 'partial' ? 'secondary' : 'destructive'} className="text-xs">
                        {m.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Similarity Matrix */}
      {resumeSkillNames.length > 0 && jdSkillNames.length > 0 && (
        <Card className="mb-6">
          <CardHeader><CardTitle className="text-base font-['Space_Grotesk']">Similarity Matrix</CardTitle></CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="text-xs w-full">
              <thead>
                <tr>
                  <th className="p-2 text-left text-muted-foreground">Resume ↓ / JD →</th>
                  {jdSkillNames.slice(0, 10).map((j) => (
                    <th key={j} className="p-2 text-center text-muted-foreground max-w-[80px] truncate">{j}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {resumeSkillNames.slice(0, 10).map((r) => (
                  <tr key={r}>
                    <td className="p-2 font-medium truncate max-w-[100px]">{r}</td>
                    {jdSkillNames.slice(0, 10).map((j) => {
                      const entry = similarityMatrix.find((s) => s.resumeSkill === r && s.jdSkill === j);
                      const score = entry?.score ?? 0;
                      return (
                        <td key={j} className={cn('p-2 text-center rounded', getHeatColor(score))}>
                          {Math.round(score * 100)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setCurrentStep('extract')} className="gap-2">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Button onClick={() => setCurrentStep('report')} className="gap-2">
          View Recommendations <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
