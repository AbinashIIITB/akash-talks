"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

// Import data
import examsData from "@/data/exams.json"

// Types
export type CollegeItem = {
    id: string | number;
    name: string;
    location: string;
    imageUrl?: string;
    link?: string;
}
export type MedicalCollegeItem = {
    id: string | number;
    name: string;
    location: string;
    slug: string;
    imageUrl?: string;
}
export type ExamItem = typeof examsData[number]

export type SearchResult =
    | { type: 'college', item: CollegeItem }
    | { type: 'medical', item: MedicalCollegeItem }
    | { type: 'exam', item: ExamItem }

export interface UseSearchOptions {
    maxColleges?: number
    maxMedicalColleges?: number
    maxExams?: number
}

export function useSearch(queryStr: string, options: UseSearchOptions = {}) {
    const {
        maxColleges = 4,
        maxMedicalColleges = 4,
        maxExams = 3,
    } = options

    const [results, setResults] = React.useState<SearchResult[]>([])
    const [isLoading, setIsLoading] = React.useState(false)

    React.useEffect(() => {
        const trimmed = queryStr.trim();
        if (trimmed.length < 2) {
            setResults([])
            return
        }

        setIsLoading(true)
        const controller = new AbortController()

        fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, { signal: controller.signal })
            .then((res) => res.json())
            .then((data) => {
                const matchedColleges = (data.colleges || [])
                    .slice(0, maxColleges)
                    .map((c: any) => ({
                        type: 'college' as const,
                        item: {
                            id: c.id,
                            name: c.name,
                            location: c.location,
                            imageUrl: c.imageUrl,
                            link: `/colleges/${c.slug}`,
                        },
                    }))

                const matchedMedicalColleges = (data.medicalColleges || [])
                    .slice(0, maxMedicalColleges)
                    .map((c: any) => ({
                        type: 'medical' as const,
                        item: {
                            id: c.id,
                            name: c.name,
                            location: c.location,
                            slug: c.slug,
                            imageUrl: c.imageUrl,
                        },
                    }))

                // Filter Exams client-side from static JSON
                const matchedExams = examsData
                    .filter((e) => e.title.toLowerCase().includes(trimmed.toLowerCase()))
                    .slice(0, maxExams)
                    .map((e) => ({ type: 'exam' as const, item: e }))

                setResults([...matchedColleges, ...matchedMedicalColleges, ...matchedExams])
                setIsLoading(false)
            })
            .catch((err) => {
                if (err.name !== 'AbortError') {
                    console.error('Search error:', err)
                    setIsLoading(false)
                }
            })

        return () => controller.abort()
    }, [queryStr, maxColleges, maxMedicalColleges, maxExams])

    return { results, isLoading }
}

export function useSearchNavigation() {
    const router = useRouter()

    const navigateToResult = React.useCallback((result: SearchResult) => {
        if (result.type === 'college') {
            const href = result.item.link || `/colleges/${result.item.id}`
            router.push(href)
        } else if (result.type === 'medical') {
            router.push(`/medical-colleges/${result.item.slug}`)
        } else {
            const href = result.item.link || `/exams/${result.item.id}`
            router.push(href)
        }
    }, [router])

    return { navigateToResult }
}

// Helper to get display info for results
export function getResultInfo(result: SearchResult): { name: string; subtitle: string } {
    if (result.type === 'college') {
        return { name: result.item.name, subtitle: result.item.location }
    } else if (result.type === 'medical') {
        return { name: result.item.name, subtitle: result.item.location }
    } else {
        return { name: result.item.title, subtitle: '' }
    }
}

// Check if results have items of specific type
export function hasResultType(results: SearchResult[], type: 'college' | 'medical' | 'exam'): boolean {
    return results.some(r => r.type === type)
}

// Filter results by type
export function filterByType<T extends SearchResult['type']>(
    results: SearchResult[],
    type: T
): Extract<SearchResult, { type: T }>[] {
    return results.filter(r => r.type === type) as Extract<SearchResult, { type: T }>[]
}
