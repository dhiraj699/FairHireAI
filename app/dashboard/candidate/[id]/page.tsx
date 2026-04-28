'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { DashboardNav } from '@/components/dashboard-nav';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import Link from 'next/link';

interface CandidateData {
  candidateId: string;
  score: number;
  analysis: {
    relevantSkills: string[];
    strengths: string;
    concerns: string;
    reasoning: string;
  };
  status: string;
  uploadedAt: any;
  jobId?: string;
}

export default function CandidateDetailPage() {
  const params = useParams();
  const candidateId = params.id as string;

  const [candidate, setCandidate] = useState<CandidateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCandidate = async () => {
      try {
        const docRef = doc(db, 'candidates', candidateId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setCandidate(docSnap.data() as CandidateData);
        } else {
          setError('Candidate not found');
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCandidate();
  }, [candidateId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardNav />
        <div className="flex items-center justify-center py-32">
          <Spinner />
        </div>
      </div>
    );
  }

  if (error || !candidate) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardNav />
        <div className="container mx-auto px-4 py-8">
          <Alert variant="destructive">
            <AlertDescription>{error || 'Candidate not found'}</AlertDescription>
          </Alert>
          {candidate?.jobId && (
            <Link href={`/dashboard/jobs/${candidate.jobId}`}>
              <Button className="mt-4">Back to Job</Button>
            </Link>
          )}
          <Link href="/dashboard/candidates">
            <Button variant="outline" className="mt-2 ml-2">Back to Candidates</Button>
          </Link>
        </div>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'text-green-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-orange-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 75) return 'bg-green-50 border-green-200';
    if (score >= 50) return 'bg-yellow-50 border-yellow-200';
    return 'bg-orange-50 border-orange-200';
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Link href="/dashboard/candidates" className="text-sm text-primary hover:underline mb-4 block">
            ← Back to Candidates
          </Link>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-1">
              <Card className={getScoreBgColor(candidate.score)}>
                <CardHeader>
                  <CardTitle>Merit Score</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <div className={`text-5xl font-bold ${getScoreColor(candidate.score)} mb-2`}>
                    {candidate.score}
                  </div>
                  <p className="text-sm text-muted-foreground">/100</p>
                </CardContent>
              </Card>

              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-lg">Candidate ID</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm font-mono">{candidate.candidateId}</p>
                </CardContent>
              </Card>

              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-lg">Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm capitalize">{candidate.status}</p>
                </CardContent>
              </Card>
            </div>

            <div className="md:col-span-2 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Analysis Summary</CardTitle>
                  <CardDescription>AI-powered unbiased evaluation</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2">Reasoning</h3>
                    <p className="text-sm text-muted-foreground">{candidate.analysis?.reasoning}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Relevant Skills</CardTitle>
                </CardHeader>
                <CardContent>
                  {candidate.analysis?.relevantSkills && candidate.analysis.relevantSkills.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {candidate.analysis.relevantSkills.map((skill, idx) => (
                        <div key={idx} className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm">
                          {skill}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No specific skills matched</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Strengths</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{candidate.analysis.strengths}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Concerns or Gaps</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{candidate.analysis.concerns || 'None identified'}</p>
                </CardContent>
              </Card>

              <Alert className="bg-blue-50 border-blue-200">
                <AlertDescription className="text-blue-800 text-sm">
                  This evaluation is based on an anonymized resume to ensure unbiased assessment. 
                  The score reflects pure technical merit and job fit.
                </AlertDescription>
              </Alert>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
