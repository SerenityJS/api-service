interface IGitHubReleaseAsset {
    readonly name: string
    readonly size: number
    readonly browser_download_url: string
    readonly download_count: number
}

export type { IGitHubReleaseAsset }
