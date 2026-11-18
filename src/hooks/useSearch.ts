"use client"
import bundledArticles from "@/content/search-index.json"

import * as React from "react"
import { useRouter } from "next/navigation"

// Import data
import collegesData from "@/data/colleges.json"
import { medicalColleges } from "@/lib/data"
import examsData from "@/data/exams.json"

// Types
export type CollegeItem = typeof collegesData[number]
export type MedicalCollegeItem = typeof medicalColleges[number]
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

type ArticleIndexItem = { path: string; title: string; description: string; category: string }

// The bundled index is used immediately; the merged index (admin edits / new articles) swaps in once it loads.
// Fetched at most once per page session, and only after the first search.
let remoteIndex: ArticleIndexItem[] | null = null
let remoteRequest: Promise<ArticleIndexItem[] | null> | null = null

function loadRemoteIndex(): Promise<ArticleIndexItem[] | null> {
    remoteRequest ??= fetch("/api/search-index")
        .then(res => (res.ok ? res.json() : null))
        .then((data: unknown) => {
            if (Array.isArray(data) && data.length > 0 && data.every(a => a && typeof a.path === "string" && typeof a.title === "string")) {
                remoteIndex = data as ArticleIndexItem[]
            }
            return remoteIndex
        })
        .catch(() => null)
    return remoteRequest
}

export function useSearch(query: string, options: UseSearchOptions = {}) {
    const {
        maxColleges = 4,
        maxMedicalColleges = 4,
        maxExams = 3,
    } = options

    const [articles, setArticles] = React.useState<ArticleIndexItem[]>(remoteIndex ?? bundledArticles)
    const [results, setResults] = React.useState<SearchResult[]>([])
    const [isLoading, setIsLoading] = React.useState(false)

    const wantsIndex = query.trim().length > 0
    React.useEffect(() => {
        if (!wantsIndex) return
        let cancelled = false
        loadRemoteIndex().then(index => { if (!cancelled && index) setArticles(index) })
        return () => { cancelled = true }
    }, [wantsIndex])

    React.useEffect(() => {
        if (!query.trim()) {
            setResults([])
            return
        }

        setIsLoading(true)
        const lowerQuery = query.toLowerCase()

        // Filter Engineering Colleges
        const matchedColleges = collegesData
            .filter(c => c.name.toLowerCase().includes(lowerQuery) || c.location.toLowerCase().includes(lowerQuery))
            .slice(0, maxColleges)
            .map(c => ({ type: 'college' as const, item: c }))

        // Filter Medical Colleges
        const matchedMedicalColleges = medicalColleges
            .filter((c: MedicalCollegeItem) => c.name.toLowerCase().includes(lowerQuery) || c.location.toLowerCase().includes(lowerQuery))
            .slice(0, maxMedicalColleges)
            .map((c: MedicalCollegeItem) => ({ type: 'medical' as const, item: c }))

        // Filter Exams
        const matchedExams = examsData
            .filter(e => e.title.toLowerCase().includes(lowerQuery))
            .slice(0, maxExams)
            .map(e => ({ type: 'exam' as const, item: e }))

        const matchedGuides = articles.filter(a => `${a.title} ${a.description}`.toLowerCase().includes(lowerQuery)).slice(0, 4).map((a, i) => ({ type: 'exam' as const, item: { id: 10000 + i, title: a.title, description: a.description, logoUrl: '/logo.webp', link: a.path } }))
        setResults([...matchedGuides, ...matchedColleges, ...matchedMedicalColleges, ...matchedExams])
        setIsLoading(false)
    }, [query, articles, maxColleges, maxMedicalColleges, maxExams])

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
