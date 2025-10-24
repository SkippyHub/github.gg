'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Clock, DollarSign, Star, Trophy, Code, ExternalLink } from 'lucide-react';
import Link from 'next/link';

interface DeveloperCardProps {
  developer: {
    id: string;
    userId: string;
    skills: string[];
    experience: string;
    availability: string;
    location?: string;
    remoteOnly: boolean;
    hourlyRate?: number;
    currency: string;
    bio?: string;
    eloRating?: number;
    battleStats?: {
      wins: number;
      losses: number;
      winRate: number;
    };
    profileScore?: number;
    portfolio?: {
      repositories: string[];
      projects: string[];
      achievements: string[];
    };
  };
  showContactButton?: boolean;
  onContact?: (developerId: string) => void;
}

export function DeveloperCard({ developer, showContactButton = true, onContact }: DeveloperCardProps) {
  const getExperienceColor = (level: string) => {
    switch (level) {
      case 'junior': return 'bg-green-100 text-green-800';
      case 'mid': return 'bg-blue-100 text-blue-800';
      case 'senior': return 'bg-purple-100 text-purple-800';
      case 'lead': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAvailabilityColor = (type: string) => {
    switch (type) {
      case 'full-time': return 'bg-green-100 text-green-800';
      case 'part-time': return 'bg-blue-100 text-blue-800';
      case 'contract': return 'bg-yellow-100 text-yellow-800';
      case 'freelance': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTierFromElo = (elo: number) => {
    if (elo >= 1800) return { tier: 'Diamond', color: 'text-blue-600' };
    if (elo >= 1600) return { tier: 'Platinum', color: 'text-purple-600' };
    if (elo >= 1400) return { tier: 'Gold', color: 'text-yellow-600' };
    if (elo >= 1200) return { tier: 'Silver', color: 'text-gray-600' };
    return { tier: 'Bronze', color: 'text-orange-600' };
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <CardTitle className="text-xl">
              <Link 
                href={`/developers/${developer.userId}`}
                className="hover:text-blue-600 transition-colors"
              >
                {developer.userId}
              </Link>
            </CardTitle>
            {developer.bio && (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {developer.bio}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Badge className={getExperienceColor(developer.experience)}>
              {developer.experience}
            </Badge>
            <Badge className={getAvailabilityColor(developer.availability)}>
              {developer.availability}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Location and Availability */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          {developer.location && (
            <div className="flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              <span>{developer.location}</span>
            </div>
          )}
          {developer.remoteOnly && (
            <Badge variant="outline" className="text-xs">
              Remote Only
            </Badge>
          )}
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>Available for {developer.availability}</span>
          </div>
        </div>

        {/* Rate */}
        {developer.hourlyRate && (
          <div className="flex items-center gap-1 text-sm font-medium text-green-600">
            <DollarSign className="h-4 w-4" />
            <span>{developer.currency} {developer.hourlyRate}/hour</span>
          </div>
        )}

        {/* Performance Indicators */}
        <div className="flex items-center gap-4">
          {developer.eloRating && (
            <div className="flex items-center gap-1">
              <Trophy className="h-4 w-4" />
              <span className="text-sm font-medium">
                ELO: {developer.eloRating}
              </span>
              <Badge variant="outline" className="text-xs">
                {getTierFromElo(developer.eloRating).tier}
              </Badge>
            </div>
          )}
          
          {developer.battleStats && (
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4" />
              <span className="text-sm">
                {developer.battleStats.wins}W/{developer.battleStats.losses}L 
                ({Math.round(developer.battleStats.winRate)}%)
              </span>
            </div>
          )}
          
          {developer.profileScore && (
            <div className="flex items-center gap-1">
              <Code className="h-4 w-4" />
              <span className="text-sm font-medium">
                Score: {developer.profileScore}
              </span>
            </div>
          )}
        </div>

        {/* Skills */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Skills</h4>
          <div className="flex flex-wrap gap-1">
            {developer.skills.slice(0, 6).map((skill) => (
              <Badge key={skill} variant="secondary" className="text-xs">
                {skill}
              </Badge>
            ))}
            {developer.skills.length > 6 && (
              <Badge variant="secondary" className="text-xs">
                +{developer.skills.length - 6} more
              </Badge>
            )}
          </div>
        </div>

        {/* Portfolio Highlights */}
        {developer.portfolio && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Portfolio</h4>
            <div className="space-y-1">
              {developer.portfolio.repositories.length > 0 && (
                <div className="text-xs text-muted-foreground">
                  <strong>{developer.portfolio.repositories.length}</strong> repositories
                </div>
              )}
              {developer.portfolio.projects.length > 0 && (
                <div className="text-xs text-muted-foreground">
                  <strong>{developer.portfolio.projects.length}</strong> projects
                </div>
              )}
              {developer.portfolio.achievements.length > 0 && (
                <div className="text-xs text-muted-foreground">
                  <strong>{developer.portfolio.achievements.length}</strong> achievements
                </div>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          {showContactButton && (
            <Button 
              onClick={() => onContact?.(developer.userId)}
              className="flex-1"
            >
              Contact
            </Button>
          )}
          <Button asChild variant="outline">
            <Link href={`/developers/${developer.userId}`}>
              <ExternalLink className="h-4 w-4 mr-2" />
              View Profile
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
