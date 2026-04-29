import type { IGitHubReleaseAsset } from "./IGitHubReleaseAsset"

interface IGitHubRepositoryRelease {
    readonly name: string | null
    readonly tag_name: string
    readonly html_url: string
    readonly body: string | null
    readonly prerelease: boolean
    readonly published_at: string
    readonly assets: IGitHubReleaseAsset[]
}

export type { IGitHubRepositoryRelease }
