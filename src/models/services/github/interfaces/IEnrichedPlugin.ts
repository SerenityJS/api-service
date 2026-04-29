import type { IPluginCommit } from "./IPluginCommit"
import type { IPluginContributor } from "./IPluginContributor"
import type { IPluginRelease } from "./IPluginRelease"

interface IEnrichedPlugin {
    readonly id: number
    readonly approved: boolean
    readonly name: string
    readonly owner: string
    readonly url: string
    readonly branch: string
    readonly description: string | null
    readonly version: string | null
    readonly stars: number
    readonly downloads: number
    readonly forks: number
    readonly issues: number
    readonly keywords: string[]
    readonly logo: string
    readonly banner: string | null
    readonly published: string | null
    readonly updated: string | null
    readonly readme: string | null
    readonly gallery: string[]
    readonly contributors: IPluginContributor[]
    readonly commits: IPluginCommit[]
    readonly releases: IPluginRelease[]
}

export type { IEnrichedPlugin }
