import { pgTable, text, timestamp, integer, boolean, json, uuid, decimal } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Job postings by employers
export const jobPostings = pgTable('job_postings', {
  id: uuid('id').primaryKey().defaultRandom(),
  employerId: text('employer_id').notNull(), // User ID of the employer
  title: text('title').notNull(),
  description: text('description').notNull(),
  company: text('company').notNull(),
  location: text('location'),
  remote: boolean('remote').default(false),
  jobType: text('job_type').notNull(), // 'full-time', 'part-time', 'contract', 'freelance'
  experienceLevel: text('experience_level').notNull(), // 'junior', 'mid', 'senior', 'lead'
  salaryMin: integer('salary_min'),
  salaryMax: integer('salary_max'),
  currency: text('currency').default('USD'),
  requiredSkills: json('required_skills').$type<string[]>().notNull(),
  preferredSkills: json('preferred_skills').$type<string[]>(),
  techStack: json('tech_stack').$type<string[]>().notNull(),
  benefits: json('benefits').$type<string[]>(),
  applicationDeadline: timestamp('application_deadline'),
  status: text('status').default('active'), // 'active', 'paused', 'closed', 'filled'
  isPublic: boolean('is_public').default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Developer availability and preferences
export const developerAvailability = pgTable('developer_availability', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull(),
  isAvailable: boolean('is_available').default(false),
  availabilityType: text('availability_type').notNull(), // 'full-time', 'part-time', 'contract', 'freelance'
  hourlyRate: integer('hourly_rate'),
  salaryExpectation: integer('salary_expectation'),
  currency: text('currency').default('USD'),
  location: text('location'),
  remoteOnly: boolean('remote_only').default(false),
  preferredJobTypes: json('preferred_job_types').$type<string[]>(),
  skills: json('skills').$type<string[]>().notNull(),
  experience: text('experience').notNull(), // 'junior', 'mid', 'senior', 'lead'
  bio: text('bio'),
  portfolio: json('portfolio').$type<{
    repositories: string[];
    projects: string[];
    achievements: string[];
  }>(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Job applications
export const jobApplications = pgTable('job_applications', {
  id: uuid('id').primaryKey().defaultRandom(),
  jobId: uuid('job_id').notNull().references(() => jobPostings.id),
  applicantId: text('applicant_id').notNull(),
  coverLetter: text('cover_letter'),
  resumeUrl: text('resume_url'),
  portfolioUrl: text('portfolio_url'),
  status: text('status').default('pending'), // 'pending', 'reviewed', 'shortlisted', 'rejected', 'accepted'
  employerNotes: text('employer_notes'),
  appliedAt: timestamp('applied_at').defaultNow(),
  reviewedAt: timestamp('reviewed_at'),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// AI-powered job matches
export const jobMatches = pgTable('job_matches', {
  id: uuid('id').primaryKey().defaultRandom(),
  jobId: uuid('job_id').notNull().references(() => jobPostings.id),
  developerId: text('developer_id').notNull(),
  matchScore: decimal('match_score', { precision: 5, scale: 2 }).notNull(), // 0.00 to 100.00
  skillMatch: decimal('skill_match', { precision: 5, scale: 2 }).notNull(),
  experienceMatch: decimal('experience_match', { precision: 5, scale: 2 }).notNull(),
  techStackMatch: decimal('tech_stack_match', { precision: 5, scale: 2 }).notNull(),
  availabilityMatch: decimal('availability_match', { precision: 5, scale: 2 }).notNull(),
  reasoning: text('reasoning'), // AI explanation for the match
  isRecommended: boolean('is_recommended').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

// Saved searches and alerts
export const savedSearches = pgTable('saved_searches', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  searchCriteria: json('search_criteria').$type<{
    skills: string[];
    experience: string[];
    location: string;
    jobType: string[];
    salaryRange: { min: number; max: number };
  }>().notNull(),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

// Hiring analytics and insights
export const hiringAnalytics = pgTable('hiring_analytics', {
  id: uuid('id').primaryKey().defaultRandom(),
  jobId: uuid('job_id').references(() => jobPostings.id),
  developerId: text('developer_id'),
  eventType: text('event_type').notNull(), // 'view', 'apply', 'match', 'contact'
  metadata: json('metadata').$type<Record<string, any>>(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Relations
export const jobPostingsRelations = relations(jobPostings, ({ many }) => ({
  applications: many(jobApplications),
  matches: many(jobMatches),
}));

export const jobApplicationsRelations = relations(jobApplications, ({ one }) => ({
  job: one(jobPostings, {
    fields: [jobApplications.jobId],
    references: [jobPostings.id],
  }),
}));

export const jobMatchesRelations = relations(jobMatches, ({ one }) => ({
  job: one(jobPostings, {
    fields: [jobMatches.jobId],
    references: [jobPostings.id],
  }),
}));
