import { db } from '@/db';
import { jobPostings, developerAvailability, developerProfileCache, developerRankings } from '@/db/schema';
import { eq, and, sql } from 'drizzle-orm';

export interface JobMatchResult {
  developerId: string;
  matchScore: number;
  skillMatch: number;
  experienceMatch: number;
  techStackMatch: number;
  availabilityMatch: number;
  reasoning: string;
}

export interface DeveloperProfile {
  userId: string;
  skills: string[];
  experience: string;
  techStack: string[];
  availability: string;
  location?: string;
  remoteOnly: boolean;
  profileScore?: number;
  eloRating?: number;
  battleStats?: {
    wins: number;
    losses: number;
    winRate: number;
  };
}

/**
 * AI-powered job matching algorithm that leverages:
 * - Developer profile analysis data
 * - Arena battle performance (ELO ratings)
 * - Repository analysis scores
 * - Skill and experience matching
 */
export class HiringMatcher {
  
  /**
   * Find the best developers for a specific job posting
   */
  async findMatchesForJob(jobId: string, limit: number = 20): Promise<JobMatchResult[]> {
    // Get job details
    const job = await db.select().from(jobPostings).where(eq(jobPostings.id, jobId)).limit(1);
    if (!job.length) return [];
    
    const jobData = job[0];
    
    // Get all available developers with their profiles
    const developers = await this.getDeveloperProfiles();
    
    // Calculate matches
    const matches: JobMatchResult[] = [];
    
    for (const developer of developers) {
      const match = await this.calculateMatch(jobData, developer);
      if (match.matchScore >= 50) { // Only include matches with 50%+ score
        matches.push(match);
      }
    }
    
    // Sort by match score and return top results
    return matches
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, limit);
  }
  
  /**
   * Find the best jobs for a specific developer
   */
  async findJobsForDeveloper(developerId: string, limit: number = 20): Promise<JobMatchResult[]> {
    // Get developer profile
    const developer = await this.getDeveloperProfile(developerId);
    if (!developer) return [];
    
    // Get all active jobs
    const jobs = await db.select().from(jobPostings)
      .where(and(
        eq(jobPostings.status, 'active'),
        eq(jobPostings.isPublic, true)
      ));
    
    // Calculate matches
    const matches: JobMatchResult[] = [];
    
    for (const job of jobs) {
      const match = await this.calculateMatch(job, developer);
      if (match.matchScore >= 50) {
        matches.push(match);
      }
    }
    
    return matches
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, limit);
  }
  
  /**
   * Calculate match score between a job and developer
   */
  private async calculateMatch(job: any, developer: DeveloperProfile): Promise<JobMatchResult> {
    const skillMatch = this.calculateSkillMatch(job.requiredSkills, developer.skills);
    const experienceMatch = this.calculateExperienceMatch(job.experienceLevel, developer.experience);
    const techStackMatch = this.calculateTechStackMatch(job.techStack, developer.techStack);
    const availabilityMatch = this.calculateAvailabilityMatch(job.jobType, developer.availability);
    
    // Weighted overall score
    const matchScore = (
      skillMatch * 0.4 +
      experienceMatch * 0.25 +
      techStackMatch * 0.2 +
      availabilityMatch * 0.15
    );
    
    // Generate AI reasoning
    const reasoning = this.generateReasoning({
      skillMatch,
      experienceMatch,
      techStackMatch,
      availabilityMatch,
      job,
      developer
    });
    
    return {
      developerId: developer.userId,
      matchScore: Math.round(matchScore * 100) / 100,
      skillMatch: Math.round(skillMatch * 100) / 100,
      experienceMatch: Math.round(experienceMatch * 100) / 100,
      techStackMatch: Math.round(techStackMatch * 100) / 100,
      availabilityMatch: Math.round(availabilityMatch * 100) / 100,
      reasoning
    };
  }
  
  /**
   * Calculate skill matching score
   */
  private calculateSkillMatch(requiredSkills: string[], developerSkills: string[]): number {
    if (!requiredSkills.length) return 100;
    
    const matchedSkills = requiredSkills.filter(skill => 
      developerSkills.some(devSkill => 
        devSkill.toLowerCase().includes(skill.toLowerCase()) ||
        skill.toLowerCase().includes(devSkill.toLowerCase())
      )
    );
    
    return (matchedSkills.length / requiredSkills.length) * 100;
  }
  
  /**
   * Calculate experience level matching
   */
  private calculateExperienceMatch(jobLevel: string, developerLevel: string): number {
    const levels = ['junior', 'mid', 'senior', 'lead'];
    const jobIndex = levels.indexOf(jobLevel);
    const devIndex = levels.indexOf(developerLevel);
    
    if (devIndex >= jobIndex) {
      // Developer meets or exceeds requirement
      return 100;
    } else {
      // Partial match based on proximity
      const gap = jobIndex - devIndex;
      return Math.max(0, 100 - (gap * 25));
    }
  }
  
  /**
   * Calculate tech stack matching
   */
  private calculateTechStackMatch(jobTechStack: string[], developerTechStack: string[]): number {
    if (!jobTechStack.length) return 100;
    
    const matchedTech = jobTechStack.filter(tech =>
      developerTechStack.some(devTech =>
        devTech.toLowerCase().includes(tech.toLowerCase()) ||
        tech.toLowerCase().includes(devTech.toLowerCase())
      )
    );
    
    return (matchedTech.length / jobTechStack.length) * 100;
  }
  
  /**
   * Calculate availability matching
   */
  private calculateAvailabilityMatch(jobType: string, developerAvailability: string): number {
    if (jobType === developerAvailability) return 100;
    
    // Some flexibility in matching
    const compatibleTypes = {
      'full-time': ['full-time', 'contract'],
      'part-time': ['part-time', 'freelance', 'contract'],
      'contract': ['contract', 'freelance', 'part-time'],
      'freelance': ['freelance', 'contract', 'part-time']
    };
    
    const compatible = compatibleTypes[jobType as keyof typeof compatibleTypes] || [];
    return compatible.includes(developerAvailability) ? 80 : 0;
  }
  
  /**
   * Generate AI reasoning for the match
   */
  private generateReasoning(data: {
    skillMatch: number;
    experienceMatch: number;
    techStackMatch: number;
    availabilityMatch: number;
    job: any;
    developer: DeveloperProfile;
  }): string {
    const { skillMatch, experienceMatch, techStackMatch, availabilityMatch, job, developer } = data;
    
    const reasons = [];
    
    if (skillMatch >= 80) {
      reasons.push(`Excellent skill match (${Math.round(skillMatch)}%)`);
    } else if (skillMatch >= 60) {
      reasons.push(`Good skill match (${Math.round(skillMatch)}%)`);
    }
    
    if (experienceMatch >= 90) {
      reasons.push(`Perfect experience level match`);
    } else if (experienceMatch >= 70) {
      reasons.push(`Good experience level match`);
    }
    
    if (techStackMatch >= 80) {
      reasons.push(`Strong tech stack alignment`);
    } else if (techStackMatch >= 60) {
      reasons.push(`Good tech stack overlap`);
    }
    
    if (availabilityMatch >= 90) {
      reasons.push(`Perfect availability match`);
    }
    
    // Add credibility indicators
    if (developer.eloRating && developer.eloRating >= 1600) {
      reasons.push(`High ELO rating (${developer.eloRating}) indicates strong performance`);
    }
    
    if (developer.battleStats && developer.battleStats.winRate >= 70) {
      reasons.push(`High win rate (${Math.round(developer.battleStats.winRate)}%) in competitive battles`);
    }
    
    if (developer.profileScore && developer.profileScore >= 85) {
      reasons.push(`High AI-analyzed profile score (${developer.profileScore})`);
    }
    
    return reasons.length > 0 
      ? reasons.join(', ')
      : `Basic match with room for growth in skills and experience`;
  }
  
  /**
   * Get comprehensive developer profiles with AI analysis data
   */
  private async getDeveloperProfiles(): Promise<DeveloperProfile[]> {
    // Get availability data
    const availabilityData = await db.select().from(developerAvailability);
    
    // Get AI analysis data
    const profiles = await db.select({
      userId: developerProfileCache.username,
      profileData: developerProfileCache.profileData,
      updatedAt: developerProfileCache.updatedAt,
    }).from(developerProfileCache);
    
    // Get arena performance data
    const rankings = await db.select().from(developerRankings);
    
    // Combine all data
    const developers: DeveloperProfile[] = [];
    
    for (const avail of availabilityData) {
      if (!avail.isAvailable) continue;
      
      const profile = profiles.find(p => p.userId === avail.userId);
      const ranking = rankings.find(r => r.username === avail.userId);
      
      const developer: DeveloperProfile = {
        userId: avail.userId,
        skills: avail.skills,
        experience: avail.experience,
        techStack: this.extractTechStackFromProfile(profile?.profileData),
        availability: avail.availabilityType,
        location: avail.location,
        remoteOnly: avail.remoteOnly,
        profileScore: profile?.profileData?.overallScore,
        eloRating: ranking?.eloRating,
        battleStats: ranking ? {
          wins: ranking.wins,
          losses: ranking.losses,
          winRate: ranking.totalBattles > 0 ? (ranking.wins / ranking.totalBattles) * 100 : 0
        } : undefined
      };
      
      developers.push(developer);
    }
    
    return developers;
  }
  
  /**
   * Get single developer profile
   */
  private async getDeveloperProfile(developerId: string): Promise<DeveloperProfile | null> {
    const developers = await this.getDeveloperProfiles();
    return developers.find(d => d.userId === developerId) || null;
  }
  
  /**
   * Extract tech stack from AI profile analysis
   */
  private extractTechStackFromProfile(profileData: any): string[] {
    if (!profileData?.topSkills) return [];
    return profileData.topSkills;
  }
}
