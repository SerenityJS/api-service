import type { IGitHubRepository } from "./IGitHubRepository"

interface IGitHubRepositoryQuery {
    readonly total_count: number
    readonly incomplete_results: boolean
    readonly items: IGitHubRepository[]
}

export type { IGitHubRepositoryQuery }
