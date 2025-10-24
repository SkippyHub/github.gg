'use client';

import { HeroSection, FeaturesTimeline } from '@/components/home';
import { features } from '@/data/features';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Code2, Star, GitFork, Eye, Calendar } from 'lucide-react';
import Link from 'next/link';

// Mock development repositories
const mockRepos = [
  {
    name: 'dev-project',
    owner: 'dev',
    description: 'Sample development project with JavaScript, Express server, and comprehensive testing setup',
    language: 'JavaScript',
    stargazersCount: 42,
    forksCount: 8,
    watchersCount: 12,
    lastUpdated: '2024-10-24T10:30:00Z',
    topics: ['javascript', 'express', 'testing', 'development'],
    size: 1024,
    defaultBranch: 'main'
  },
  {
    name: 'sample-api',
    owner: 'dev',
    description: 'RESTful API built with Node.js and TypeScript',
    language: 'TypeScript',
    stargazersCount: 28,
    forksCount: 5,
    watchersCount: 8,
    lastUpdated: '2024-10-23T15:45:00Z',
    topics: ['api', 'typescript', 'nodejs', 'rest'],
    size: 2048,
    defaultBranch: 'main'
  },
  {
    name: 'frontend-demo',
    owner: 'dev',
    description: 'Modern React application with Tailwind CSS and Vite',
    language: 'TypeScript',
    stargazersCount: 35,
    forksCount: 12,
    watchersCount: 15,
    lastUpdated: '2024-10-22T09:15:00Z',
    topics: ['react', 'typescript', 'tailwind', 'vite'],
    size: 1536,
    defaultBranch: 'main'
  }
];

export default function Home() {
  const isDevMode = process.env.NEXT_PUBLIC_USE_DEV_AUTH === 'true';

  return (
    <div className="min-h-screen bg-white">
      <HeroSection />
      
      {isDevMode && (
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Development Mode Header */}
          <div className="text-center space-y-4 mb-8">
            <div className="flex items-center justify-center gap-3">
              <Code2 className="h-8 w-8 text-blue-500" />
              <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Development Repositories
              </h2>
            </div>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Mock repositories for local development and testing
            </p>
            <Badge variant="secondary" className="text-sm">
              <Code2 className="h-3 w-3 mr-1" />
              Development Environment
            </Badge>
          </div>

          {/* Mock Repositories */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
            {mockRepos.map((repo) => (
              <Card key={`${repo.owner}/${repo.name}`} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-lg">
                        <Link 
                          href={`/${repo.owner}/${repo.name}`}
                          className="hover:text-blue-600 transition-colors"
                        >
                          {repo.owner}/{repo.name}
                        </Link>
                      </CardTitle>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {repo.description}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {repo.language}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Topics */}
                  <div className="flex flex-wrap gap-1">
                    {repo.topics.slice(0, 3).map((topic) => (
                      <Badge key={topic} variant="secondary" className="text-xs">
                        {topic}
                      </Badge>
                    ))}
                    {repo.topics.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{repo.topics.length - 3} more
                      </Badge>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3" />
                      {repo.stargazersCount}
                    </div>
                    <div className="flex items-center gap-1">
                      <GitFork className="h-3 w-3" />
                      {repo.forksCount}
                    </div>
                    <div className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {repo.watchersCount}
                    </div>
                  </div>

                  {/* Last Updated */}
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    Updated {new Date(repo.lastUpdated).toLocaleDateString()}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button asChild size="sm" className="flex-1">
                      <Link href={`/${repo.owner}/${repo.name}`}>
                        View Repository
                      </Link>
                    </Button>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/${repo.owner}/${repo.name}/tree/${repo.defaultBranch}`}>
                        Browse Files
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Development Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code2 className="h-5 w-5" />
                Development Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <h4 className="font-medium mb-2">Available Features</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Repository browsing and file viewing</li>
                    <li>• Code analysis and diagrams</li>
                    <li>• Development authentication</li>
                    <li>• Mock data for testing</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Development Mode</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• No external API keys required</li>
                    <li>• Local database with Docker</li>
                    <li>• Hot reload for development</li>
                    <li>• Mock GitHub repositories</li>
                  </ul>
                </div>
              </div>
              
              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground">
                  These mock repositories work exactly like real GitHub repositories. 
                  You can browse files, view code, and test all features without external API calls.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      
      <FeaturesTimeline features={features} />
    </div>
  );
}
