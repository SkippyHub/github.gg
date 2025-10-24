'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Clock, DollarSign, Users, Star, ExternalLink } from 'lucide-react';
import Link from 'next/link';

interface JobPostingCardProps {
  job: {
    id: string;
    title: string;
    company: string;
    location?: string;
    remote: boolean;
    jobType: string;
    experienceLevel: string;
    salaryMin?: number;
    salaryMax?: number;
    currency: string;
    requiredSkills: string[];
    techStack: string[];
    benefits?: string[];
    createdAt: string;
  };
  showApplyButton?: boolean;
  onApply?: (jobId: string) => void;
}

export function JobPostingCard({ job, showApplyButton = true, onApply }: JobPostingCardProps) {
  const formatSalary = () => {
    if (!job.salaryMin && !job.salaryMax) return null;
    
    const min = job.salaryMin ? `${job.currency} ${job.salaryMin.toLocaleString()}` : '';
    const max = job.salaryMax ? `${job.currency} ${job.salaryMax.toLocaleString()}` : '';
    
    if (min && max) return `${min} - ${max}`;
    if (min) return `${min}+`;
    if (max) return `Up to ${max}`;
    return null;
  };

  const getExperienceColor = (level: string) => {
    switch (level) {
      case 'junior': return 'bg-green-100 text-green-800';
      case 'mid': return 'bg-blue-100 text-blue-800';
      case 'senior': return 'bg-purple-100 text-purple-800';
      case 'lead': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getJobTypeColor = (type: string) => {
    switch (type) {
      case 'full-time': return 'bg-green-100 text-green-800';
      case 'part-time': return 'bg-blue-100 text-blue-800';
      case 'contract': return 'bg-yellow-100 text-yellow-800';
      case 'freelance': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <CardTitle className="text-xl">
              <Link 
                href={`/jobs/${job.id}`}
                className="hover:text-blue-600 transition-colors"
              >
                {job.title}
              </Link>
            </CardTitle>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="h-4 w-4" />
              <span className="font-medium">{job.company}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Badge className={getExperienceColor(job.experienceLevel)}>
              {job.experienceLevel}
            </Badge>
            <Badge className={getJobTypeColor(job.jobType)}>
              {job.jobType}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Location and Remote */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          {job.location && (
            <div className="flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              <span>{job.location}</span>
            </div>
          )}
          {job.remote && (
            <Badge variant="outline" className="text-xs">
              Remote
            </Badge>
          )}
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{new Date(job.createdAt).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Salary */}
        {formatSalary() && (
          <div className="flex items-center gap-1 text-sm font-medium text-green-600">
            <DollarSign className="h-4 w-4" />
            <span>{formatSalary()}</span>
          </div>
        )}

        {/* Skills */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Required Skills</h4>
          <div className="flex flex-wrap gap-1">
            {job.requiredSkills.slice(0, 6).map((skill) => (
              <Badge key={skill} variant="secondary" className="text-xs">
                {skill}
              </Badge>
            ))}
            {job.requiredSkills.length > 6 && (
              <Badge variant="secondary" className="text-xs">
                +{job.requiredSkills.length - 6} more
              </Badge>
            )}
          </div>
        </div>

        {/* Tech Stack */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Tech Stack</h4>
          <div className="flex flex-wrap gap-1">
            {job.techStack.slice(0, 4).map((tech) => (
              <Badge key={tech} variant="outline" className="text-xs">
                {tech}
              </Badge>
            ))}
            {job.techStack.length > 4 && (
              <Badge variant="outline" className="text-xs">
                +{job.techStack.length - 4} more
              </Badge>
            )}
          </div>
        </div>

        {/* Benefits */}
        {job.benefits && job.benefits.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Benefits</h4>
            <div className="flex flex-wrap gap-1">
              {job.benefits.slice(0, 3).map((benefit) => (
                <Badge key={benefit} variant="outline" className="text-xs">
                  {benefit}
                </Badge>
              ))}
              {job.benefits.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{job.benefits.length - 3} more
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          {showApplyButton && (
            <Button 
              onClick={() => onApply?.(job.id)}
              className="flex-1"
            >
              Apply Now
            </Button>
          )}
          <Button asChild variant="outline">
            <Link href={`/jobs/${job.id}`}>
              <ExternalLink className="h-4 w-4 mr-2" />
              View Details
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
