import { z } from 'zod';
import { router, protectedProcedure, publicProcedure } from '@/lib/trpc/trpc';
import { db } from '@/db';
import { 
  jobPostings, 
  developerAvailability, 
  jobApplications, 
  jobMatches,
  savedSearches,
  hiringAnalytics 
} from '@/db/hiring-schema';
import { eq, and, desc, gte, lte, ilike, inArray, sql } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';

// Mock data for development
const mockJobPostings = [
  {
    id: 'job-1',
    employerId: 'employer-1',
    title: 'Senior Full-Stack Developer',
    description: 'We are looking for a senior full-stack developer to join our team. You will work on cutting-edge web applications using React, Node.js, and TypeScript.',
    company: 'TechCorp Inc.',
    location: 'San Francisco, CA',
    remote: true,
    jobType: 'full-time',
    experienceLevel: 'senior',
    salaryMin: 120000,
    salaryMax: 180000,
    currency: 'USD',
    requiredSkills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL'],
    preferredSkills: ['AWS', 'Docker', 'GraphQL'],
    techStack: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'AWS'],
    benefits: ['Health Insurance', '401k', 'Flexible Hours', 'Remote Work'],
    applicationDeadline: new Date('2024-12-31'),
    status: 'active',
    isPublic: true,
    createdAt: new Date('2024-10-24T10:00:00Z'),
    updatedAt: new Date('2024-10-24T10:00:00Z'),
  },
  {
    id: 'job-2',
    employerId: 'employer-2',
    title: 'Frontend Developer',
    description: 'Join our frontend team to build beautiful, responsive user interfaces. Experience with modern React and state management required.',
    company: 'StartupXYZ',
    location: 'New York, NY',
    remote: false,
    jobType: 'full-time',
    experienceLevel: 'mid',
    salaryMin: 80000,
    salaryMax: 120000,
    currency: 'USD',
    requiredSkills: ['React', 'JavaScript', 'CSS', 'HTML'],
    preferredSkills: ['Next.js', 'Tailwind CSS', 'Figma'],
    techStack: ['React', 'Next.js', 'Tailwind CSS', 'TypeScript'],
    benefits: ['Health Insurance', 'Stock Options', 'Learning Budget'],
    applicationDeadline: new Date('2024-11-30'),
    status: 'active',
    isPublic: true,
    createdAt: new Date('2024-10-23T15:00:00Z'),
    updatedAt: new Date('2024-10-23T15:00:00Z'),
  },
  {
    id: 'job-3',
    employerId: 'employer-3',
    title: 'Backend Developer',
    description: 'We need a backend developer to build scalable APIs and microservices. Experience with Python, Django, and cloud platforms preferred.',
    company: 'DataFlow Systems',
    location: 'Austin, TX',
    remote: true,
    jobType: 'contract',
    experienceLevel: 'senior',
    salaryMin: 100000,
    salaryMax: 150000,
    currency: 'USD',
    requiredSkills: ['Python', 'Django', 'PostgreSQL', 'REST APIs'],
    preferredSkills: ['AWS', 'Docker', 'Kubernetes', 'Redis'],
    techStack: ['Python', 'Django', 'PostgreSQL', 'Redis', 'AWS'],
    benefits: ['Flexible Schedule', 'Remote Work', 'Project Bonuses'],
    applicationDeadline: new Date('2024-12-15'),
    status: 'active',
    isPublic: true,
    createdAt: new Date('2024-10-22T09:00:00Z'),
    updatedAt: new Date('2024-10-22T09:00:00Z'),
  },
];

const mockDevelopers = [
  {
    id: 'dev-1',
    userId: 'dev-user-1',
    isAvailable: true,
    availabilityType: 'full-time',
    hourlyRate: 75,
    salaryExpectation: 140000,
    currency: 'USD',
    location: 'San Francisco, CA',
    remoteOnly: false,
    preferredJobTypes: ['full-time', 'contract'],
    skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'AWS'],
    experience: 'senior',
    bio: 'Senior full-stack developer with 8+ years of experience building scalable web applications. Passionate about clean code and modern development practices.',
    portfolio: {
      repositories: ['awesome-react-app', 'node-api-server', 'typescript-utils'],
      projects: ['E-commerce Platform', 'Real-time Chat App', 'Analytics Dashboard'],
      achievements: ['Led team of 5 developers', 'Improved app performance by 40%', 'Open source contributor'],
    },
    createdAt: new Date('2024-10-24T10:00:00Z'),
    updatedAt: new Date('2024-10-24T10:00:00Z'),
  },
  {
    id: 'dev-2',
    userId: 'admin-user',
    isAvailable: true,
    availabilityType: 'contract',
    hourlyRate: 90,
    salaryExpectation: 160000,
    currency: 'USD',
    location: 'New York, NY',
    remoteOnly: true,
    preferredJobTypes: ['contract', 'freelance'],
    skills: ['Python', 'Django', 'PostgreSQL', 'AWS', 'Docker'],
    experience: 'senior',
    bio: 'Backend specialist with expertise in Python, Django, and cloud architecture. Focus on building robust, scalable systems.',
    portfolio: {
      repositories: ['django-api', 'python-microservices', 'aws-deployment'],
      projects: ['Payment Processing System', 'Data Pipeline', 'API Gateway'],
      achievements: ['Reduced server costs by 60%', 'Built system handling 1M+ requests/day', 'Mentored 3 junior developers'],
    },
    createdAt: new Date('2024-10-23T15:00:00Z'),
    updatedAt: new Date('2024-10-23T15:00:00Z'),
  },
  {
    id: 'dev-3',
    userId: 'mock-dev-3',
    isAvailable: true,
    availabilityType: 'part-time',
    hourlyRate: 50,
    salaryExpectation: 80000,
    currency: 'USD',
    location: 'Austin, TX',
    remoteOnly: false,
    preferredJobTypes: ['part-time', 'freelance'],
    skills: ['React', 'JavaScript', 'CSS', 'HTML', 'Tailwind CSS'],
    experience: 'mid',
    bio: 'Frontend developer specializing in React and modern CSS. Love creating beautiful, responsive user interfaces.',
    portfolio: {
      repositories: ['react-components', 'css-framework', 'portfolio-site'],
      projects: ['Landing Page', 'Admin Dashboard', 'Mobile App UI'],
      achievements: ['Improved page load speed by 50%', 'Created reusable component library', 'Won design award'],
    },
    createdAt: new Date('2024-10-22T09:00:00Z'),
    updatedAt: new Date('2024-10-22T09:00:00Z'),
  },
];

export const hiringRouter = router({
  // Job Posting Management
  createJobPosting: protectedProcedure
    .input(z.object({
      title: z.string().min(1, 'Title is required'),
      description: z.string().min(10, 'Description must be at least 10 characters'),
      company: z.string().min(1, 'Company is required'),
      location: z.string().optional(),
      remote: z.boolean().default(false),
      jobType: z.enum(['full-time', 'part-time', 'contract', 'freelance']),
      experienceLevel: z.enum(['junior', 'mid', 'senior', 'lead']),
      salaryMin: z.number().optional(),
      salaryMax: z.number().optional(),
      currency: z.string().default('USD'),
      requiredSkills: z.array(z.string()).min(1, 'At least one skill is required'),
      preferredSkills: z.array(z.string()).optional(),
      techStack: z.array(z.string()).min(1, 'At least one tech stack item is required'),
      benefits: z.array(z.string()).optional(),
      applicationDeadline: z.date().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const jobPosting = await db.insert(jobPostings).values({
        employerId: ctx.user.id,
        ...input,
      }).returning();
      
      return jobPosting[0];
    }),

  updateJobPosting: protectedProcedure
    .input(z.object({
      id: z.string().uuid(),
      title: z.string().optional(),
      description: z.string().optional(),
      company: z.string().optional(),
      location: z.string().optional(),
      remote: z.boolean().optional(),
      jobType: z.enum(['full-time', 'part-time', 'contract', 'freelance']).optional(),
      experienceLevel: z.enum(['junior', 'mid', 'senior', 'lead']).optional(),
      salaryMin: z.number().optional(),
      salaryMax: z.number().optional(),
      currency: z.string().optional(),
      requiredSkills: z.array(z.string()).optional(),
      preferredSkills: z.array(z.string()).optional(),
      techStack: z.array(z.string()).optional(),
      benefits: z.array(z.string()).optional(),
      applicationDeadline: z.date().optional(),
      status: z.enum(['active', 'paused', 'closed', 'filled']).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const { id, ...updateData } = input;
      
      // Verify ownership
      const existingJob = await db.select().from(jobPostings).where(
        and(eq(jobPostings.id, id), eq(jobPostings.employerId, ctx.user.id))
      ).limit(1);
      
      if (!existingJob.length) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Job posting not found' });
      }
      
      const updated = await db.update(jobPostings)
        .set({ ...updateData, updatedAt: new Date() })
        .where(eq(jobPostings.id, id))
        .returning();
      
      return updated[0];
    }),

  getJobPostings: publicProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
      status: z.enum(['active', 'paused', 'closed', 'filled']).optional(),
      jobType: z.enum(['full-time', 'part-time', 'contract', 'freelance']).optional(),
      experienceLevel: z.enum(['junior', 'mid', 'senior', 'lead']).optional(),
      skills: z.array(z.string()).optional(),
      location: z.string().optional(),
      remote: z.boolean().optional(),
    }))
    .query(async ({ input }) => {
      // Use mock data for development
      let filteredJobs = [...mockJobPostings];
      
      // Apply filters
      if (input.status) {
        filteredJobs = filteredJobs.filter(job => job.status === input.status);
      }
      if (input.jobType) {
        filteredJobs = filteredJobs.filter(job => job.jobType === input.jobType);
      }
      if (input.experienceLevel) {
        filteredJobs = filteredJobs.filter(job => job.experienceLevel === input.experienceLevel);
      }
      if (input.location) {
        filteredJobs = filteredJobs.filter(job => 
          job.location?.toLowerCase().includes(input.location!.toLowerCase())
        );
      }
      if (input.remote !== undefined) {
        filteredJobs = filteredJobs.filter(job => job.remote === input.remote);
      }
      if (input.skills && input.skills.length > 0) {
        filteredJobs = filteredJobs.filter(job => 
          input.skills!.some(skill => 
            job.requiredSkills.some(requiredSkill => 
              requiredSkill.toLowerCase().includes(skill.toLowerCase())
            )
          )
        );
      }
      
      // Sort by creation date and apply pagination
      filteredJobs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      return filteredJobs.slice(input.offset, input.offset + input.limit);
    }),

  getJobPosting: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ input }) => {
      const job = await db.select().from(jobPostings).where(eq(jobPostings.id, input.id)).limit(1);
      return job[0] || null;
    }),

  // Developer Availability Management
  updateAvailability: protectedProcedure
    .input(z.object({
      isAvailable: z.boolean(),
      availabilityType: z.enum(['full-time', 'part-time', 'contract', 'freelance']),
      hourlyRate: z.number().optional(),
      salaryExpectation: z.number().optional(),
      currency: z.string().default('USD'),
      location: z.string().optional(),
      remoteOnly: z.boolean().default(false),
      preferredJobTypes: z.array(z.string()).optional(),
      skills: z.array(z.string()).min(1, 'At least one skill is required'),
      experience: z.enum(['junior', 'mid', 'senior', 'lead']),
      bio: z.string().optional(),
      portfolio: z.object({
        repositories: z.array(z.string()),
        projects: z.array(z.string()),
        achievements: z.array(z.string()),
      }).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      // Check if availability record exists
      const existing = await db.select().from(developerAvailability)
        .where(eq(developerAvailability.userId, ctx.user.id))
        .limit(1);
      
      if (existing.length > 0) {
        // Update existing
        const updated = await db.update(developerAvailability)
          .set({ ...input, updatedAt: new Date() })
          .where(eq(developerAvailability.userId, ctx.user.id))
          .returning();
        return updated[0];
      } else {
        // Create new
        const created = await db.insert(developerAvailability).values({
          userId: ctx.user.id,
          ...input,
        }).returning();
        return created[0];
      }
    }),

  getAvailability: protectedProcedure
    .query(async ({ ctx }) => {
      const availability = await db.select().from(developerAvailability)
        .where(eq(developerAvailability.userId, ctx.user.id))
        .limit(1);
      return availability[0] || null;
    }),

  // Job Applications
  applyToJob: protectedProcedure
    .input(z.object({
      jobId: z.string().uuid(),
      coverLetter: z.string().optional(),
      resumeUrl: z.string().url().optional(),
      portfolioUrl: z.string().url().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      // Check if already applied
      const existingApplication = await db.select().from(jobApplications)
        .where(and(
          eq(jobApplications.jobId, input.jobId),
          eq(jobApplications.applicantId, ctx.user.id)
        ))
        .limit(1);
      
      if (existingApplication.length > 0) {
        throw new TRPCError({ code: 'CONFLICT', message: 'Already applied to this job' });
      }
      
      const application = await db.insert(jobApplications).values({
        jobId: input.jobId,
        applicantId: ctx.user.id,
        coverLetter: input.coverLetter,
        resumeUrl: input.resumeUrl,
        portfolioUrl: input.portfolioUrl,
      }).returning();
      
      return application[0];
    }),

  getApplications: protectedProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
      status: z.enum(['pending', 'reviewed', 'shortlisted', 'rejected', 'accepted']).optional(),
    }))
    .query(async ({ input, ctx }) => {
      const { limit, offset, status } = input;
      
      let query = db.select({
        application: jobApplications,
        job: jobPostings,
      })
      .from(jobApplications)
      .innerJoin(jobPostings, eq(jobApplications.jobId, jobPostings.id))
      .where(eq(jobApplications.applicantId, ctx.user.id));
      
      if (status) {
        query = query.where(and(
          eq(jobApplications.applicantId, ctx.user.id),
          eq(jobApplications.status, status)
        ));
      }
      
      const applications = await query
        .orderBy(desc(jobApplications.appliedAt))
        .limit(limit)
        .offset(offset);
      
      return applications;
    }),

  // AI-Powered Job Matching
  getJobMatches: protectedProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
      minScore: z.number().min(0).max(100).default(70),
    }))
    .query(async ({ input, ctx }) => {
      const { limit, offset, minScore } = input;
      
      const matches = await db.select({
        match: jobMatches,
        job: jobPostings,
      })
      .from(jobMatches)
      .innerJoin(jobPostings, eq(jobMatches.jobId, jobPostings.id))
      .where(and(
        eq(jobMatches.developerId, ctx.user.id),
        sql`${jobMatches.matchScore} >= ${minScore}`
      ))
      .orderBy(desc(jobMatches.matchScore))
      .limit(limit)
      .offset(offset);
      
      return matches;
    }),

  // Search and Discovery
  searchDevelopers: publicProcedure
    .input(z.object({
      skills: z.array(z.string()).optional(),
      experience: z.enum(['junior', 'mid', 'senior', 'lead']).optional(),
      location: z.string().optional(),
      availabilityType: z.enum(['full-time', 'part-time', 'contract', 'freelance']).optional(),
      hourlyRateMax: z.number().optional(),
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
    }))
    .query(async ({ input }) => {
      // Use mock data for development
      let filteredDevelopers = [...mockDevelopers];
      
      // Apply filters
      if (input.experience) {
        filteredDevelopers = filteredDevelopers.filter(dev => dev.experience === input.experience);
      }
      if (input.availabilityType) {
        filteredDevelopers = filteredDevelopers.filter(dev => dev.availabilityType === input.availabilityType);
      }
      if (input.location) {
        filteredDevelopers = filteredDevelopers.filter(dev => 
          dev.location?.toLowerCase().includes(input.location!.toLowerCase())
        );
      }
      if (input.hourlyRateMax) {
        filteredDevelopers = filteredDevelopers.filter(dev => 
          dev.hourlyRate && dev.hourlyRate <= input.hourlyRateMax!
        );
      }
      if (input.skills && input.skills.length > 0) {
        filteredDevelopers = filteredDevelopers.filter(dev => 
          input.skills!.some(skill => 
            dev.skills.some(devSkill => 
              devSkill.toLowerCase().includes(skill.toLowerCase())
            )
          )
        );
      }
      
      // Sort by update date and apply pagination
      filteredDevelopers.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      
      return filteredDevelopers.slice(input.offset, input.offset + input.limit);
    }),

  // Analytics and Insights
  getHiringAnalytics: protectedProcedure
    .input(z.object({
      startDate: z.date().optional(),
      endDate: z.date().optional(),
    }))
    .query(async ({ input, ctx }) => {
      const { startDate, endDate } = input;
      
      let query = db.select().from(hiringAnalytics);
      
      const conditions = [];
      if (startDate) conditions.push(gte(hiringAnalytics.createdAt, startDate));
      if (endDate) conditions.push(lte(hiringAnalytics.createdAt, endDate));
      
      if (conditions.length > 0) {
        query = query.where(and(...conditions));
      }
      
      const analytics = await query.orderBy(desc(hiringAnalytics.createdAt));
      
      // Group by event type for insights
      const insights = analytics.reduce((acc, event) => {
        if (!acc[event.eventType]) {
          acc[event.eventType] = 0;
        }
        acc[event.eventType]++;
        return acc;
      }, {} as Record<string, number>);
      
      return {
        totalEvents: analytics.length,
        insights,
        events: analytics,
      };
    }),
});
