'use client';

import React, { useEffect, useState } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { DashboardNav } from '@/components/dashboard-nav';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import Link from 'next/link';

interface CandidateRecord {
  id: string;
  candidateId: string;
  jobId: string;
  jobTitle: string;
  score: number | null;
  status: string;
  uploadedAt: any;
}

export default function CandidatesPage() {
  const [candidates, setCandidates] = useState<CandidateRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'candidates'),
      where('recruiterId', '==', auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const candidatesList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as CandidateRecord[];
      setCandidates(candidatesList.sort((a, b) => (b.score || 0) - (a.score || 0)));
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-card to-background/50">
      <DashboardNav />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground">All Candidates</h1>
            <p className="text-muted-foreground mt-2">Review and compare candidates across all job openings</p>
          </div>

          {candidates.length === 0 ? (
            <Card>
              <CardContent className="pt-8">
                <div className="text-center">
                  <p className="text-muted-foreground mb-4">No candidates yet</p>
                  <p className="text-sm text-muted-foreground">Upload resumes for your job listings to see candidates here</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {candidates.map((candidate) => (
                <Link key={candidate.id} href={`/dashboard/candidate/${candidate.id}`}>
                  <Card className="hover:shadow-lg hover:border-primary/50 transition-all cursor-pointer h-full border-border/50">
                    <CardHeader>
                      <CardTitle className="text-lg">{candidate.candidateId}</CardTitle>
                      <CardDescription className="line-clamp-1">{candidate.jobTitle}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {candidate.score !== null ? (
                          <>
                            <div className="flex items-baseline gap-2">
                              <div className={`text-2xl font-bold ${
                                candidate.score >= 75 ? 'text-green-600' :
                                candidate.score >= 50 ? 'text-yellow-600' :
                                'text-orange-600'
                              }`}>
                                {candidate.score}
                              </div>
                              <span className="text-sm text-muted-foreground">/100</span>
                            </div>
                            <p className="text-xs text-muted-foreground capitalize">
                              {candidate.status === 'analyzed' ? 'Analyzed' : 'Analyzing'}
                            </p>
                          </>
                        ) : (
                          <div className="flex items-center gap-2">
                            <Spinner className="w-4 h-4" />
                            <span className="text-sm text-muted-foreground">Analyzing...</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
