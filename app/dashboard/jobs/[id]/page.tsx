'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { db, auth } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, onSnapshot } from 'firebase/firestore';
import { DashboardNav } from '@/components/dashboard-nav';
import { ResumeUploader } from '@/components/resume-uploader';
import { CandidatesList } from '@/components/candidates-list';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import Link from 'next/link';

interface Job {
  id: string;
  title: string;
  description: string;
  level: string;
  createdAt: any;
}

interface Candidate {
  id: string;
  candidateId: string;
  score: number | null;
  status: string;
  uploadedAt: any;
}

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = params.id as string;

  const [job, setJob] = useState<Job | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!jobId || !auth.currentUser) return;

    // Fetch job details
    const fetchJob = async () => {
      try {
        const docRef = doc(db, 'jobs', jobId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setJob({ id: docSnap.id, ...docSnap.data() } as Job);
        } else {
          setError('Job not found');
        }
      } catch (err: any) {
        setError(err.message);
      }
      setLoading(false);
    };

    fetchJob();

    // Subscribe to candidates for this job
    const q = query(collection(db, 'candidates'), where('jobId', '==', jobId));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const candidatesList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Candidate[];
      setCandidates(candidatesList.sort((a, b) => (b.score || 0) - (a.score || 0)));
    });

    return () => unsubscribe();
  }, [jobId]);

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

  if (error || !job) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardNav />
        <div className="container mx-auto px-4 py-8">
          <Alert variant="destructive">
            <AlertDescription>{error || 'Job not found'}</AlertDescription>
          </Alert>
          <Link href="/dashboard">
            <Button className="mt-4">Back to Jobs</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <Link href="/dashboard" className="text-sm text-primary hover:underline mb-4 block">
            ← Back to Jobs
          </Link>

          <h1 className="text-3xl font-bold mb-2">{job.title}</h1>
          <p className="text-muted-foreground mb-8">{job.level} • {candidates.length} applicant{candidates.length !== 1 ? 's' : ''}</p>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-1">
              <ResumeUploader jobId={jobId} />
            </div>

            <div className="md:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Job Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm whitespace-pre-wrap">{job.description}</p>
                </CardContent>
              </Card>

              <div>
                <h2 className="text-2xl font-bold mb-4">Applications ({candidates.length})</h2>
                <CandidatesList candidates={candidates} jobId={jobId} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
