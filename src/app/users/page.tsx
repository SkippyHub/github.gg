'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, User } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { DeveloperProfileCard } from '@/components/profile/DeveloperProfileCard';

export default function UsersPage() {
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch all analyzed profiles
  const { data: profiles, isLoading } = trpc.profile.getAllAnalyzedProfiles.useQuery({
    limit: 100,
    offset: 0,
  });

  // Filter profiles based on search query
  const filteredProfiles = profiles?.filter(profile => 
    profile.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    profile.profileData.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
    profile.profileData.topSkills.some(skill => 
      skill.toLowerCase().includes(searchQuery.toLowerCase())
    )
  ) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center space-y-4 mb-8">
        <div className="flex items-center justify-center gap-3">
          <User className="h-8 w-8 text-purple-500" />
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            Analyzed Developer Profiles
          </h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Discover developers with AI-generated insights and analysis
        </p>
      </div>

      {/* Search Bar */}
      <Card className="mb-8">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search developers by username, skills, or summary..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Developer Profiles Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Developer Profiles ({filteredProfiles.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center space-x-4 p-4 border rounded-lg animate-pulse">
                  <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                    <div className="flex space-x-2">
                      <div className="h-6 bg-gray-200 rounded w-16"></div>
                      <div className="h-6 bg-gray-200 rounded w-20"></div>
                      <div className="h-6 bg-gray-200 rounded w-14"></div>
                    </div>
                  </div>
                  <div className="text-right space-y-2">
                    <div className="h-6 bg-gray-200 rounded w-16"></div>
                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredProfiles.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredProfiles.map((profile) => (
                <DeveloperProfileCard
                  key={profile.username}
                  username={profile.username}
                  profileData={profile.profileData}
                  updatedAt={profile.updatedAt}
                  variant="detailed"
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No developers found</h3>
              <p className="text-muted-foreground">
                {searchQuery ? 'Try adjusting your search terms.' : 'No developer profiles available yet.'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{profiles?.length || 0}</div>
              <div className="text-sm text-muted-foreground">Total Developers</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {profiles ? Math.round(profiles.reduce((acc, p) => acc + p.profileData.overallScore, 0) / profiles.length) : 0}
              </div>
              <div className="text-sm text-muted-foreground">Average Score</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {profiles ? profiles.reduce((acc, p) => acc + p.profileData.topRepos.length, 0) : 0}
              </div>
              <div className="text-sm text-muted-foreground">Total Repositories</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}