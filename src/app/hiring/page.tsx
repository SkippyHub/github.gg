'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { JobPostingCard } from '@/components/hiring/JobPostingCard';
import { DeveloperCard } from '@/components/hiring/DeveloperCard';
import { JobPostingForm } from '@/components/hiring/JobPostingForm';
import { Search, Filter, Plus, Users, Briefcase, TrendingUp } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';

export default function HiringPage() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<'jobs' | 'developers'>('jobs');
  const [searchQuery, setSearchQuery] = useState('');
  const [showJobForm, setShowJobForm] = useState(false);
  const [filters, setFilters] = useState({
    experience: '',
    jobType: '',
    location: '',
    skills: [] as string[],
  });

  // Handle URL parameters
  useEffect(() => {
    const search = searchParams.get('search');
    const tab = searchParams.get('tab');
    
    if (search) {
      setSearchQuery(search);
    }
    
    if (tab && (tab === 'jobs' || tab === 'developers')) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  // Fetch data based on active tab
  const { data: jobs, isLoading: jobsLoading } = trpc.hiring.getJobPostings.useQuery({
    limit: 20,
    status: 'active',
    ...(filters.experience && filters.experience !== 'all' && { experienceLevel: filters.experience as any }),
    ...(filters.jobType && filters.jobType !== 'all' && { jobType: filters.jobType as any }),
    ...(filters.location && { location: filters.location }),
  });

  const { data: developers, isLoading: developersLoading } = trpc.hiring.searchDevelopers.useQuery({
    limit: 20,
    ...(filters.experience && filters.experience !== 'all' && { experience: filters.experience as any }),
    ...(filters.jobType && filters.jobType !== 'all' && { availabilityType: filters.jobType as any }),
    ...(filters.location && { location: filters.location }),
  });

  const handleApplyToJob = (jobId: string) => {
    // TODO: Implement job application
    console.log('Applying to job:', jobId);
  };

  const handleContactDeveloper = (developerId: string) => {
    // TODO: Implement developer contact
    console.log('Contacting developer:', developerId);
  };

  return (
    <>
      {/* Job Posting Form Modal */}
      {showJobForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <JobPostingForm 
              onSuccess={() => {
                setShowJobForm(false);
                // Refetch jobs
                window.location.reload();
              }}
              onCancel={() => setShowJobForm(false)}
            />
          </div>
        </div>
      )}
      
      <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center space-y-4 mb-8">
        <div className="flex items-center justify-center gap-3">
          <Briefcase className="h-8 w-8 text-blue-500" />
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Developer Marketplace
          </h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Connect with top developers or find your next opportunity. 
          Powered by AI analysis and verified skills.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Badge variant="secondary" className="text-sm">
            <TrendingUp className="h-3 w-3 mr-1" />
            AI-Powered Matching
          </Badge>
          <Badge variant="secondary" className="text-sm">
            <Users className="h-3 w-3 mr-1" />
            Verified Skills
          </Badge>
        </div>
      </div>

      {/* Search and Filters */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search & Filter
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Input
              placeholder="Search jobs or developers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Select
              value={filters.experience}
              onValueChange={(value) => setFilters(prev => ({ ...prev, experience: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Experience Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="junior">Junior</SelectItem>
                <SelectItem value="mid">Mid-Level</SelectItem>
                <SelectItem value="senior">Senior</SelectItem>
                <SelectItem value="lead">Lead</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.jobType}
              onValueChange={(value) => setFilters(prev => ({ ...prev, jobType: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Job Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="full-time">Full-Time</SelectItem>
                <SelectItem value="part-time">Part-Time</SelectItem>
                <SelectItem value="contract">Contract</SelectItem>
                <SelectItem value="freelance">Freelance</SelectItem>
              </SelectContent>
            </Select>

            <Input
              placeholder="Location"
              value={filters.location}
              onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
            />

                     <Button 
                       className="w-full"
                       onClick={() => setShowJobForm(true)}
                     >
                       <Plus className="h-4 w-4 mr-2" />
                       Post Job
                     </Button>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'jobs' | 'developers')}>
        <TabsList className="grid w-full grid-cols-2 mb-8">
          <TabsTrigger value="jobs" className="flex items-center gap-2">
            <Briefcase className="h-4 w-4" />
            Jobs ({jobs?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="developers" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Developers ({developers?.length || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="jobs" className="space-y-6">
          {jobsLoading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="h-4 bg-gray-200 rounded"></div>
                      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : jobs && jobs.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {jobs.map((job) => (
                <JobPostingCard
                  key={job.id}
                  job={job}
                  onApply={handleApplyToJob}
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No jobs found</h3>
                <p className="text-muted-foreground mb-4">
                  Try adjusting your search criteria or check back later.
                </p>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Post a Job
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="developers" className="space-y-6">
          {developersLoading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="h-4 bg-gray-200 rounded"></div>
                      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : developers && developers.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {developers.map((developer) => (
                <DeveloperCard
                  key={developer.id}
                  developer={developer}
                  onContact={handleContactDeveloper}
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No developers found</h3>
                <p className="text-muted-foreground mb-4">
                  Try adjusting your search criteria or check back later.
                </p>
                <Button>
                  <Users className="h-4 w-4 mr-2" />
                  Browse All
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Stats Section */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Marketplace Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">150+</div>
              <div className="text-sm text-muted-foreground">Active Developers</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">50+</div>
              <div className="text-sm text-muted-foreground">Open Positions</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">95%</div>
              <div className="text-sm text-muted-foreground">Match Success Rate</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
    </>
  );
}
