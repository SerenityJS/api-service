import type { IGitHubRepositoryCommitAuthor } from "./IGitHubRepositoryCommitAuthor"

interface IGitHubRepositoryCommitDetails {
    readonly message: string
    readonly author: IGitHubRepositoryCommitAuthor
}

export type { IGitHubRepositoryCommitDetails }
