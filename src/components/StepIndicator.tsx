import { AnalysisStep } from '@/types/analysis';
import { Upload, Brain, BarChart3, FileText, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const stepConfig: { key: AnalysisStep; label: string; icon: any }[] = [
  { key: 'upload', label: 'Upload', icon: Upload },
  { key: 'extract', label: 'Extract', icon: Brain },
  { key: 'analyze', label: 'Analyze', icon: BarChart3 },
  { key: 'report', label: 'Report', icon: FileText },
];

const stepOrder: AnalysisStep[] = ['upload', 'extract', 'analyze', 'report'];

export const StepIndicator = ({ currentStep }: { currentStep: AnalysisStep }) => {
  const currentIdx = stepOrder.indexOf(currentStep);

  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {stepConfig.map((step, i) => {
        const isComplete = i < currentIdx;
        const isCurrent = i === currentIdx;
        const Icon = isComplete ? Check : step.icon;

        return (
          <div key={step.key} className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <div className={cn(
                'h-9 w-9 rounded-full flex items-center justify-center text-sm transition-colors',
                isComplete && 'bg-primary text-primary-foreground',
                isCurrent && 'bg-primary text-primary-foreground ring-4 ring-primary/20',
                !isComplete && !isCurrent && 'bg-muted text-muted-foreground',
              )}>
                <Icon className="h-4 w-4" />
              </div>
              <span className={cn(
                'text-sm font-medium hidden sm:block',
                isCurrent ? 'text-foreground' : 'text-muted-foreground',
              )}>
                {step.label}
              </span>
            </div>
            {i < stepConfig.length - 1 && (
              <div className={cn(
                'w-12 h-0.5 mx-1',
                i < currentIdx ? 'bg-primary' : 'bg-border',
              )} />
            )}
          </div>
        );
      })}
    </div>
  );
};
