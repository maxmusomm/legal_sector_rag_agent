'use client';

import { useState, useCallback, DragEvent, ChangeEvent } from 'react';
import { UploadCloud, FileText, CheckCircle, XCircle, Loader2 } from 'lucide-react';

import { Banner } from '@/components/banner';
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { summarizeDocumentAction } from '@/lib/actions';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

type UploadState = 'idle' | 'uploading' | 'success' | 'error';

export default function UploadPage() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [uploadState, setUploadState] = useState<UploadState>('idle');
  const [summary, setSummary] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isDragActive, setIsDragActive] = useState(false);

  const handleFileProcessing = useCallback(async (selectedFile: File) => {
    setFile(selectedFile);
    setUploadState('uploading');
    setErrorMessage('');
    setSummary('');

    // For this demo, we'll just simulate a delay and use mock text.
    const mockText = `Content of ${selectedFile.name}`;
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate processing time
      const result = await summarizeDocumentAction(mockText);

      if (result.status === 'success' && result.summary) {
        setSummary(result.summary);
        setUploadState('success');
      } else {
        const errorMsg = result.message || 'An unknown error occurred.';
        setErrorMessage(errorMsg);
        setUploadState('error');
        toast({ variant: 'destructive', title: 'Error', description: errorMsg });
      }
    } catch (e) {
      const errorMsg = 'Failed to connect to the summarization service.';
      setErrorMessage(errorMsg);
      setUploadState('error');
      toast({ variant: 'destructive', title: 'Error', description: errorMsg });
    }
  }, [toast]);

  const handleDrop = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragActive(false);
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      handleFileProcessing(event.dataTransfer.files[0]);
    }
  }, [handleFileProcessing]);

  const handleDrag = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.type === "dragenter" || event.type === "dragover") {
      setIsDragActive(true);
    } else if (event.type === "dragleave") {
      setIsDragActive(false);
    }
  }, []);

  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      handleFileProcessing(event.target.files[0]);
    }
  };

  const resetState = () => {
    setFile(null);
    setUploadState('idle');
    setSummary('');
    setErrorMessage('');
  };
  
  const renderStateContent = () => {
    switch (uploadState) {
      case 'uploading':
        return (
          <div className="text-center">
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 font-semibold font-headline">Processing {file?.name}...</p>
            <p className="text-sm text-muted-foreground">Please wait while we analyze your document.</p>
          </div>
        );
      case 'success':
        return (
          <div className="text-center max-w-lg w-full">
            <CheckCircle className="mx-auto h-12 w-12 text-green-500" />
            <p className="mt-4 font-semibold font-headline">{file?.name} Processed Successfully</p>
            <Card className="mt-4 text-left">
              <CardHeader>
                <CardTitle className="text-lg font-headline">Document Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{summary}</p>
                <Button onClick={resetState} className="mt-4 w-full sm:w-auto">Upload Another Document</Button>
              </CardContent>
            </Card>
          </div>
        );
      case 'error':
        return (
          <div className="text-center">
            <XCircle className="mx-auto h-12 w-12 text-destructive" />
            <p className="mt-4 font-semibold font-headline">Upload Failed</p>
            <p className="text-sm text-destructive mt-1">{errorMessage}</p>
            <Button onClick={resetState} variant="outline" className="mt-4">Try Again</Button>
          </div>
        );
      case 'idle':
      default:
        return (
          <div 
            onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop} 
            onClick={() => document.getElementById('fileInput')?.click()} 
            className={cn('mx-auto flex w-full max-w-lg cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center transition-colors', {
                'border-primary bg-accent': isDragActive,
                'border-border hover:border-primary/50 hover:bg-accent/50': !isDragActive
            })}
          >
            <input id="fileInput" type="file" className="hidden" onChange={handleFileSelect} accept="application/pdf" />
            <UploadCloud className="h-12 w-12 text-muted-foreground" />
            <p className="mt-4 font-bold font-headline">Drag & drop a PDF here, or click to select a file</p>
            <p className="text-sm text-muted-foreground">Simulated upload for demo purposes</p>
          </div>
        );
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <Banner />
      <main className="flex-1 container mx-auto px-4 md:px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl font-headline">Upload Document</CardTitle>
              <CardDescription>Upload a PDF document to generate a summary. This is a simulated process.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center py-16">
              {renderStateContent()}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
