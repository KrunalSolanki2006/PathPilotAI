import { z } from 'zod';

const stringArray = z.array(z.string().trim().min(1)).default([]);

export const updateProfileSchema = z.object({
  // Personal Information
  name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80).optional(),
  college: z.string().trim().max(150).optional().default(''),
  location: z.string().trim().max(120).optional().default(''),

  // Education
  degree: z.string().trim().max(100).optional().default(''),
  branch: z.string().trim().max(120).optional().default(''),
  semester: z
    .union([z.number().int().min(1).max(12), z.null()])
    .optional()
    .default(null),
  graduationYear: z
    .union([z.number().int().min(2020).max(2035), z.null()])
    .optional()
    .default(null),
  relevantSubjects: stringArray,

  // Technical Knowledge
  programmingLanguages: stringArray,
  skills: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        proficiency: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner'),
      })
    )
    .default([]),
  developmentDomains: stringArray,
  toolsAndTechnologies: stringArray,

  // Interests
  interests: stringArray,

  // Experience
  projects: z
    .array(
      z.object({
        title: z.string().trim().min(1, 'Project title is required'),
        projectType: z.enum(['academic', 'personal']).default('personal'),
        description: z.string().trim().max(500).optional().default(''),
        techStack: stringArray,
        repoUrl: z.string().trim().max(300).optional().default(''),
      })
    )
    .default([]),
  internships: z
    .array(
      z.object({
        company: z.string().trim().min(1, 'Company name is required'),
        role: z.string().trim().min(1, 'Role is required'),
        duration: z.string().trim().max(80).optional().default(''),
        description: z.string().trim().max(500).optional().default(''),
      })
    )
    .default([]),
  certifications: z
    .array(
      z.object({
        name: z.string().trim().min(1, 'Certification name is required'),
        issuer: z.string().trim().max(120).optional().default(''),
        year: z.string().trim().max(20).optional().default(''),
      })
    )
    .default([]),

  // Career Goals
  desiredCareer: z.string().trim().max(120).optional().default(''),
  preferredTechnology: z.string().trim().max(120).optional().default(''),
  preferredStudyHours: z.number().min(0.5).max(16).optional().default(2),
});
