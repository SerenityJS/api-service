import type { IGitHubRepositoryOwner } from "./IGitHubRepositoryOwner"

interface IGitHubRepository {
    readonly id: number
    readonly name: string
    readonly owner: IGitHubRepositoryOwner
    readonly html_url: string
    readonly default_branch: string
    readonly description: string | null
    readonly stargazers_count: number
    readonly forks_count: number
    readonly open_issues_count: number
    readonly created_at: string
    readonly updated_at: string
}

export type { IGitHubRepository }
