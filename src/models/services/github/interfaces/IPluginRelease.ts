import type { IPluginReleaseAsset } from "./IPluginReleaseAsset"

interface IPluginRelease {
    readonly name: string
    readonly tag: string
    readonly url: string
    readonly description: string
    readonly prerelease: boolean
    readonly date: string
    readonly assets: IPluginReleaseAsset[]
}

export type { IPluginRelease }
