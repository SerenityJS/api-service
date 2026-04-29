interface IPluginReleaseAsset {
    readonly name: string
    readonly size: number
    readonly download_url: string
    readonly download_count: number
}

export type { IPluginReleaseAsset }
