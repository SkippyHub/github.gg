import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CheckCircle, Star, GitFork, Eye, Calendar, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

interface DeveloperProfileCardProps {
  username: string;
  profileData: {
    summary: string;
    overallScore: number;
    topSkills: string[];
    topRepos: Array<{
      name: string;
      significanceScore: number;
      language: string;
      stargazersCount: number;
    }>;
  };
  updatedAt: Date;
  variant?: 'default' | 'compact' | 'detailed';
}

export function DeveloperProfileCard({ 
  username, 
  profileData, 
  updatedAt, 
  variant = 'default' 
}: DeveloperProfileCardProps) {
  if (variant === 'compact') {
    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={`https://github.com/${username}.png`} />
              <AvatarFallback className="bg-gradient-to-br from-purple-500 to-blue-500 text-white text-sm font-semibold">
                {username.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Link 
                  href={`/users/${username}`}
                  className="font-semibold hover:text-blue-600 transition-colors truncate"
                >
                  {username}
                </Link>
                <Badge variant="secondary" className="text-xs bg-purple-100 text-purple-700">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  AI
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-1">
                {profileData.summary}
              </p>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-purple-600">{profileData.overallScore}</div>
              <div className="text-xs text-muted-foreground">/100</div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (variant === 'detailed') {
    return (
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <div className="flex items-center space-x-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={`https://github.com/${username}.png`} />
              <AvatarFallback className="bg-gradient-to-br from-purple-500 to-blue-500 text-white text-xl font-bold">
                {username.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <CardTitle className="text-xl">{username}</CardTitle>
                <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  AI Analyzed
                </Badge>
              </div>
              <p className="text-muted-foreground text-sm line-clamp-2">
                {profileData.summary}
              </p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">{profileData.overallScore}</div>
              <div className="text-sm text-muted-foreground">Overall Score</div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-semibold mb-2">Top Skills</h4>
            <div className="flex flex-wrap gap-1">
              {profileData.topSkills.slice(0, 6).map((skill, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {skill}
                </Badge>
              ))}
              {profileData.topSkills.length > 6 && (
                <Badge variant="outline" className="text-xs">
                  +{profileData.topSkills.length - 6}
                </Badge>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-2">Top Repositories</h4>
            <div className="space-y-2">
              {profileData.topRepos.slice(0, 3).map((repo, index) => (
                <div key={index} className="flex items-center justify-between p-2 border rounded">
                  <div className="flex items-center gap-2">
                    <div className="font-medium text-sm">{repo.name}</div>
                    <Badge variant="secondary" className="text-xs">{repo.language}</Badge>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3" />
                      {repo.stargazersCount}
                    </div>
                    <div className="text-purple-600 font-semibold">{repo.significanceScore}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t">
            <div className="text-sm text-muted-foreground">
              <Calendar className="h-4 w-4 inline mr-1" />
              Updated {formatDistanceToNow(updatedAt, { addSuffix: true })}
            </div>
            <div className="flex gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href={`https://github.com/${username}`} target="_blank">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  GitHub
                </Link>
              </Button>
              <Button asChild size="sm">
                <Link href={`/users/${username}`}>
                  View Profile
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Default variant
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-center space-x-4">
          <Avatar className="h-12 w-12">
            <AvatarImage src={`https://github.com/${username}.png`} />
            <AvatarFallback className="bg-gradient-to-br from-purple-500 to-blue-500 text-white font-semibold">
              {username.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Link 
                href={`/users/${username}`}
                className="font-semibold hover:text-blue-600 transition-colors truncate"
              >
                {username}
              </Link>
              <Badge variant="secondary" className="text-xs bg-purple-100 text-purple-700">
                <CheckCircle className="h-3 w-3 mr-1" />
                AI
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
              {profileData.summary}
            </p>
            <div className="flex flex-wrap gap-1">
              {profileData.topSkills.slice(0, 3).map((skill, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {skill}
                </Badge>
              ))}
              {profileData.topSkills.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{profileData.topSkills.length - 3}
                </Badge>
              )}
            </div>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{profileData.overallScore}</div>
            <div className="text-xs text-muted-foreground">/100</div>
            <div className="text-xs text-muted-foreground mt-1">
              {formatDistanceToNow(updatedAt, { addSuffix: true })}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
