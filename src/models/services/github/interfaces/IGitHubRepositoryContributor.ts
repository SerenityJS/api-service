interface IGitHubRepositoryContributor {
    readonly login: string
    readonly html_url: string
    readonly avatar_url: string
    readonly contributions: number
}

export type { IGitHubRepositoryContributor }
