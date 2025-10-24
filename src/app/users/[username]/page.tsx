'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  User, 
  Star, 
  GitFork, 
  Eye, 
  Calendar, 
  CheckCircle, 
  Code, 
  TrendingUp,
  Award,
  Target,
  Lightbulb,
  ExternalLink,
  Github
} from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

export default function UserProfilePage() {
  const params = useParams();
  const username = params.username as string;
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch all profiles to find the specific user
  const { data: profiles, isLoading } = trpc.profile.getAllAnalyzedProfiles.useQuery({
    limit: 100,
    offset: 0,
  });

  // Find the specific user profile
  const userProfile = profiles?.find(p => p.username === username);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-6">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-gray-200 rounded-full"></div>
            <div className="space-y-2">
              <div className="h-6 bg-gray-200 rounded w-32"></div>
              <div className="h-4 bg-gray-200 rounded w-48"></div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center py-12">
          <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Developer Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The developer "{username}" was not found in our analyzed profiles.
          </p>
          <Button asChild>
            <Link href="/users">Browse All Developers</Link>
          </Button>
        </div>
      </div>
    );
  }

  const { profileData } = userProfile;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Profile Header */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex items-start space-x-6">
            <Avatar className="h-20 w-20">
              <AvatarImage src={`https://github.com/${username}.png`} />
              <AvatarFallback className="bg-gradient-to-br from-purple-500 to-blue-500 text-white text-2xl font-bold">
                {username.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold">{username}</h1>
                <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  AI Analyzed
                </Badge>
              </div>
              
              <div className="flex items-center gap-4 mb-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600">{profileData.overallScore}</div>
                  <div className="text-sm text-muted-foreground">Overall Score</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{profileData.topRepos.length}</div>
                  <div className="text-sm text-muted-foreground">Repositories</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{profileData.topSkills.length}</div>
                  <div className="text-sm text-muted-foreground">Skills</div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link href={`https://github.com/${username}`} target="_blank">
                    <Github className="h-4 w-4 mr-2" />
                    GitHub Profile
                  </Link>
                </Button>
                <Button size="sm">
                  <User className="h-4 w-4 mr-2" />
                  Hire Developer
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="skills">Skills</TabsTrigger>
          <TabsTrigger value="repositories">Repositories</TabsTrigger>
          <TabsTrigger value="analysis">AI Analysis</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                About {username}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                {profileData.summary}
              </p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Performance Metrics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Overall Score</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-purple-600 h-2 rounded-full" 
                        style={{ width: `${profileData.overallScore}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-bold">{profileData.overallScore}/100</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Repository Count</span>
                  <span className="text-sm font-bold">{profileData.topRepos.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Skills Identified</span>
                  <span className="text-sm font-bold">{profileData.topSkills.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Last Analyzed</span>
                  <span className="text-sm text-muted-foreground">
                    {formatDistanceToNow(userProfile.updatedAt, { addSuffix: true })}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Top Repositories
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {profileData.topRepos.slice(0, 3).map((repo, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Code className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="font-medium">{repo.name}</div>
                        <div className="text-sm text-muted-foreground">{repo.language}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-purple-600">{repo.significanceScore}</div>
                      <div className="text-xs text-muted-foreground">significance</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Skills Tab */}
        <TabsContent value="skills" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Technical Skills
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {profileData.topSkills.map((skill, index) => (
                  <Badge key={index} variant="secondary" className="text-sm px-3 py-1">
                    {skill}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Repositories Tab */}
        <TabsContent value="repositories" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code className="h-5 w-5" />
                Top Repositories
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {profileData.topRepos.map((repo, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-4">
                    <Code className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <div className="font-semibold">{repo.name}</div>
                      <div className="text-sm text-muted-foreground">{repo.language}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-sm font-bold text-purple-600">{repo.significanceScore}</div>
                      <div className="text-xs text-muted-foreground">significance</div>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Star className="h-4 w-4" />
                      {repo.stargazersCount}
                    </div>
                    <Button asChild size="sm" variant="outline">
                      <Link href={`https://github.com/${username}/${repo.name}`} target="_blank">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        View
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Analysis Tab */}
        <TabsContent value="analysis" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5" />
                AI-Generated Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Development Suggestions</h4>
                <ul className="space-y-2">
                  {profileData.suggestions.map((suggestion, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Lightbulb className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-muted-foreground">{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div>
                <h4 className="font-semibold mb-2">Analysis Summary</h4>
                <p className="text-sm text-muted-foreground">
                  Based on AI analysis of {profileData.topRepos.length} repositories, {username} demonstrates 
                  strong proficiency in {profileData.topSkills.slice(0, 3).join(', ')} with an overall 
                  development score of {profileData.overallScore}/100. The analysis indicates 
                  {profileData.overallScore >= 80 ? ' excellent' : profileData.overallScore >= 60 ? ' good' : ' developing'} 
                  technical skills and code quality.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
