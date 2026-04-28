'use client';

import React, { useEffect, useState } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, query, where, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import Link from 'next/link';
import { Spinner } from '@/components/ui/spinner';

interface Job {
  id: string;
  title: string;
  description: string;
  level: string;
  createdAt: any;
}

export function JobsList() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'jobs'),
      where('recruiterId', '==', auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const jobsList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Job[];
      setJobs(jobsList);
      setLoading(false);
    }, (err) => {
      setError(err.message);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleDelete = async (jobId: string) => {
    setDeletingId(jobId);
    try {
      await deleteDoc(doc(db, 'jobs', jobId));
    } catch (err) {
      setError('Failed to delete job');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (jobs.length === 0) {
    return (
      <Card>
        <CardContent className="pt-8">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">No job listings yet</p>
            <p className="text-sm text-muted-foreground">Create your first job listing to start receiving applications</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {jobs.map((job) => (
        <Card key={job.id}>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle>{job.title}</CardTitle>
                <CardDescription>{job.level} • Created {new Date(job.createdAt?.toDate?.()).toLocaleDateString()}</CardDescription>
              </div>
              <div className="flex gap-2">
                <Link href={`/dashboard/jobs/${job.id}`}>
                  <Button variant="outline" size="sm">View</Button>
                </Link>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(job.id)}
                  disabled={deletingId === job.id}
                >
                  {deletingId === job.id ? 'Deleting...' : 'Delete'}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground line-clamp-2">{job.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
