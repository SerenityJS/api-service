interface IPluginCommit {
    readonly sha: string
    readonly html_url: string
    readonly message: string
    readonly date: string
    readonly author: string
}

export type { IPluginCommit }
