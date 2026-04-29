import type { IGitHubRepositoryCommitAuthorUser } from "./IGitHubRepositoryCommitAuthorUser"
import type { IGitHubRepositoryCommitDetails } from "./IGitHubRepositoryCommitDetails"

interface IGitHubRepositoryCommit {
    readonly sha: string
    readonly html_url: string
    readonly commit: IGitHubRepositoryCommitDetails
    readonly author: IGitHubRepositoryCommitAuthorUser | null
}

export type { IGitHubRepositoryCommit }
