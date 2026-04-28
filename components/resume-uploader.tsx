'use client';

import React, { useRef, useState } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, getDoc, doc, updateDoc } from 'firebase/firestore';
import { extractTextFromPDF } from '@/lib/pdf-parser';
import { anonymizeResume } from '@/lib/anonymization';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Spinner } from '@/components/ui/spinner';

interface ResumeUploaderProps {
  jobId: string;
}

export function ResumeUploader({ jobId }: ResumeUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [analyzing, setAnalyzing] = useState(false);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.includes('pdf')) {
      setError('Please upload a PDF file');
      return;
    }

    setError('');
    setSuccess('');
    setUploading(true);
    setAnalyzing(true);

    try {
      if (!auth.currentUser) throw new Error('Not authenticated');

      // Extract text from PDF
      const resumeText = await extractTextFromPDF(file);
      
      // Get job details
      const jobDoc = await getDoc(doc(db, 'jobs', jobId));
      if (!jobDoc.exists()) throw new Error('Job not found');
      const jobData = jobDoc.data();

      // Get next candidate index for this job
      const candidatesSnapshot = await (collection(db, 'candidates') as any);
      const candidateCount = 0; // Simplified - in production use aggregation

      // Anonymize resume
      const { anonymizedText, candidateId, removedInfo } = anonymizeResume(resumeText, candidateCount);

      // Save candidate record
      const candidateRef = await addDoc(collection(db, 'candidates'), {
        jobId,
        jobTitle: jobData.title,
        recruiterId: auth.currentUser.uid,
        candidateId,
        originalFileName: file.name,
        fileSize: file.size,
        resumeText: anonymizedText,
        removedPII: removedInfo,
        score: null,
        analysis: null,
        status: 'pending',
        uploadedAt: serverTimestamp(),
      });

      // Call API to analyze resume
      setAnalyzing(true);
      const analysisResponse = await fetch('/api/analyze-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText: anonymizedText,
          jobDescription: jobData.description,
          candidateId,
        }),
      });

      if (!analysisResponse.ok) {
        throw new Error('Failed to analyze resume');
      }

      const analysis = await analysisResponse.json();

      // Update candidate with analysis results
      await updateDoc(doc(db, 'candidates', candidateRef.id), {
        score: analysis.score,
        analysis: {
          relevantSkills: analysis.relevantSkills,
          strengths: analysis.strengths,
          concerns: analysis.concerns,
          reasoning: analysis.reasoning,
        },
        status: 'analyzed',
      });

      setSuccess(`Resume processed successfully! Score: ${analysis.score}/100`);
      
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      setTimeout(() => {
        setSuccess('');
      }, 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to process resume');
    } finally {
      setUploading(false);
      setAnalyzing(false);
    }
  };

  return (
    <Card className="border-accent/20 shadow-lg bg-gradient-to-br from-card to-card/50">
      <CardHeader className="border-b border-accent/10 bg-gradient-to-r from-accent/5 to-primary/5">
        <CardTitle className="text-accent">Upload Resume</CardTitle>
        <CardDescription>Upload a PDF for anonymous, bias-free AI analysis</CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {success && (
          <Alert className="mb-4 bg-green-50 border-green-200">
            <AlertDescription className="text-green-800">{success}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-4">
          <div
            className="border-2 border-dashed border-accent rounded-lg p-8 text-center hover:bg-accent/5 hover:border-accent/80 transition-all cursor-pointer bg-accent/2"
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              onChange={handleFileSelect}
              disabled={uploading}
              className="hidden"
            />
            <div className="flex flex-col items-center gap-2">
              <div className="text-3xl">📄</div>
              <div className="text-sm text-muted-foreground">
                <p className="font-medium mb-1">Click to upload or drag and drop</p>
                <p className="text-xs">PDF files only - Your data will be anonymized</p>
              </div>
            </div>
          </div>

          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="w-full"
            variant="outline"
          >
            {uploading ? (
              <span className="flex items-center gap-2">
                {analyzing ? 'Analyzing...' : 'Uploading...'}
                <Spinner className="w-4 h-4" />
              </span>
            ) : (
              'Select PDF'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
