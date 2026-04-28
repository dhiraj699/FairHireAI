'use client';

import React, { useState } from 'react';
import { DashboardNav } from '@/components/dashboard-nav';
import { JobForm } from '@/components/job-form';
import { JobsList } from '@/components/jobs-list';

export default function DashboardPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleJobCreated = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-card to-background/50">
      <DashboardNav />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground">Job Listings</h1>
            <p className="text-muted-foreground mt-2">Create and manage job openings with AI-powered fair recruitment</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-1">
              <div className="sticky top-20">
                <JobForm onSuccess={handleJobCreated} />
              </div>
            </div>
            
            <div className="md:col-span-2">
              <JobsList key={refreshKey} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
