'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface Candidate {
  id: string;
  candidateId: string;
  score: number | null;
  status: string;
  uploadedAt: any;
}

interface CandidatesListProps {
  candidates: Candidate[];
  jobId: string;
}

export function CandidatesList({ candidates, jobId }: CandidatesListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (candidates.length === 0) {
    return (
      <Card>
        <CardContent className="pt-8">
          <div className="text-center">
            <p className="text-muted-foreground">No applications yet</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {candidates.map((candidate) => (
        <Card key={candidate.id}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <CardTitle className="text-lg">{candidate.candidateId}</CardTitle>
                <CardDescription>
                  {candidate.status === 'analyzed' 
                    ? `Score: ${candidate.score}/100` 
                    : 'Analyzing...'}
                </CardDescription>
              </div>
              {candidate.score !== null && (
                <div className="text-right">
                  <div className={`text-3xl font-bold ${
                    candidate.score >= 75 ? 'text-green-600' :
                    candidate.score >= 50 ? 'text-yellow-600' :
                    'text-orange-600'
                  }`}>
                    {candidate.score}
                  </div>
                  <p className="text-xs text-muted-foreground">Merit Score</p>
                </div>
              )}
            </div>
          </CardHeader>
          {expandedId === candidate.id && (
            <CardContent className="pt-0 border-t">
              <Link href={`/dashboard/candidate/${candidate.id}`}>
                <Button variant="outline" className="w-full">
                  View Full Analysis
                </Button>
              </Link>
            </CardContent>
          )}
          {candidate.status === 'analyzed' && (
            <div className="px-6 pb-3">
              <button
                onClick={() => setExpandedId(expandedId === candidate.id ? null : candidate.id)}
                className="text-sm text-primary hover:underline"
              >
                {expandedId === candidate.id ? 'Show less' : 'Show details'}
              </button>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}
