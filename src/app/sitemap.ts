import { MetadataRoute } from 'next'

// Static export has no server to regenerate metadata routes, so this must be
// emitted once at build time. Content changes go live via a rebuild.
export const dynamic = 'force-static'
import { getAllCollegeSlugs } from '@/lib/queries/colleges'
import { getAllMedicalCollegeSlugs } from '@/lib/queries/medicalColleges'
import { getAllExamSlugs } from '@/lib/queries/exams'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://www.akashtalks.in'
    // Use a stable date to avoid confusing Google with constantly changing lastModified
    // Update this date when you make meaningful content changes
    const currentDate = new Date('2026-02-10')

    // Static pages
    const staticPages: MetadataRoute.Sitemap = [
        {
            url: baseUrl,
            lastModified: currentDate,
            changeFrequency: 'weekly',
            priority: 1.0,
        },
        {
            url: `${baseUrl}/colleges`,
            lastModified: currentDate,
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/exams`,
            lastModified: currentDate,
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/about`,
            lastModified: currentDate,
            changeFrequency: 'monthly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/contact`,
            lastModified: currentDate,
            changeFrequency: 'monthly',
            priority: 0.7,
        },
    ]

    const [collegeSlugs, medicalCollegeSlugs, examSlugs] = await Promise.all([
        getAllCollegeSlugs(),
        getAllMedicalCollegeSlugs(),
        getAllExamSlugs(),
    ]);

    // Dynamic engineering college pages
    const collegePages: MetadataRoute.Sitemap = collegeSlugs.map((college) => ({
        url: `${baseUrl}/colleges/${college.slug}`,
        lastModified: currentDate,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
    }))

    // Dynamic medical college pages
    const medicalCollegePages: MetadataRoute.Sitemap = medicalCollegeSlugs.map((college) => ({
        url: `${baseUrl}/medical-colleges/${college.slug}`,
        lastModified: currentDate,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
    }))

    // Dynamic exam pages
    const examPages: MetadataRoute.Sitemap = examSlugs.map((exam) => ({
        url: `${baseUrl}/exams/${exam.slug}`,
        lastModified: currentDate,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
    }))

    return [...staticPages, ...collegePages, ...medicalCollegePages, ...examPages]
}

