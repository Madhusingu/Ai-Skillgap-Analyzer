import { useCallback, useState } from 'react';
import { Upload, FileText, X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { parseFile } from '@/lib/fileParser';

interface FileUploadZoneProps {
  label: string;
  description: string;
  onTextParsed: (text: string, fileName: string) => void;
  fileName?: string;
  parsedText?: string;
}

export const FileUploadZone = ({ label, description, onTextParsed, fileName, parsedText }: FileUploadZoneProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState('');

  const handleFile = useCallback(async (file: File) => {
    setError('');
    setIsParsing(true);
    try {
      const text = await parseFile(file);
      onTextParsed(text, file.name);
    } catch (e: any) {
      setError(e.message || 'Failed to parse file');
    } finally {
      setIsParsing(false);
    }
  }, [onTextParsed]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const onInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const clear = () => {
    onTextParsed('', '');
    setError('');
  };

  if (fileName && parsedText) {
    return (
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{fileName}</span>
          </div>
          <button onClick={clear} className="text-muted-foreground hover:text-destructive transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="bg-muted rounded-lg p-3 max-h-48 overflow-y-auto">
          <pre className="text-xs text-muted-foreground whitespace-pre-wrap font-mono">{parsedText.slice(0, 2000)}</pre>
        </div>
      </div>
    );
  }

  return (
    <div>
      <label className="text-sm font-medium mb-2 block">{label}</label>
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={cn(
          'relative border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors',
          isDragging ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40',
        )}
      >
        <input
          type="file"
          accept=".pdf,.docx,.txt"
          onChange={onInputChange}
          className="absolute inset-0 opacity-0 cursor-pointer"
        />
        {isParsing ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
            <span className="text-sm text-muted-foreground">Parsing document...</span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Upload className="h-5 w-5 text-primary" />
            </div>
            <p className="text-sm font-medium">{description}</p>
            <p className="text-xs text-muted-foreground">PDF, DOCX, or TXT</p>
          </div>
        )}
      </div>
      {error && <p className="text-sm text-destructive mt-2">{error}</p>}
    </div>
  );
};
