import { DiscordClientConfiguration } from "../../globals/configuration/discord/DiscordClientConfiguration"
import type { IPlugin } from "../../models/services/databases/plugins/base/interfaces/IPlugin"
import type {
    IEnrichedPlugin,
    IPluginCommit,
    IPluginContributor,
    IPluginRelease,
} from "../../models/services/github/interfaces"
import { BaseGitHubService } from "../base/BaseGitHubService"
import { GitHubClientService } from "./GitHubClientService"

/**
 * @summary Service for plugin enrichment.
 * @description Builds rich plugin payloads by collecting metadata from GitHub.
 */
class GitHubPluginEnrichmentService extends BaseGitHubService {
    private constructor() {
        super()
    }

    public static async enrich(plugin: IPlugin): Promise<IEnrichedPlugin | null> {
        const repository = await GitHubClientService.getRepository(plugin.owner, plugin.name)
        if (repository === null) return null

        const [releases, contributors, commits, readme, packageJSON, logo, banner, gallery] = await Promise.all([
            GitHubClientService.getReleases(plugin.owner, plugin.name),
            GitHubClientService.getContributors(plugin.owner, plugin.name),
            GitHubClientService.getCommits(plugin.owner, plugin.name),
            GitHubClientService.getReadme(plugin.owner, plugin.name, plugin.branch),
            GitHubClientService.getPackageJSON(plugin.owner, plugin.name, plugin.branch),
            this.getLogo(plugin),
            this.getBanner(plugin),
            this.getGallery(plugin),
        ])

        const mappedReleases: IPluginRelease[] = releases.map((release) => ({
            name: release.name ?? release.tag_name,
            tag: release.tag_name,
            url: release.html_url,
            description: release.body ?? "",
            prerelease: release.prerelease,
            date: release.published_at,
            assets: release.assets.map((asset) => ({
                name: asset.name,
                size: asset.size,
                download_url: asset.browser_download_url,
                download_count: asset.download_count,
            })),
        }))
        const mappedContributors: IPluginContributor[] = contributors.map((contributor) => ({
            username: contributor.login,
            profile_url: contributor.html_url,
            avatar_url: contributor.avatar_url,
            contributions: contributor.contributions,
        }))
        const mappedCommits: IPluginCommit[] = commits.map((commit) => ({
            sha: commit.sha,
            html_url: commit.html_url,
            message: commit.commit.message,
            date: commit.commit.author.date,
            author: commit.author?.login ?? commit.commit.author.name,
        }))

        const downloads: number = mappedReleases.reduce(
            (totalDownloads, release) =>
                totalDownloads +
                release.assets.reduce((releaseDownloads, asset) => releaseDownloads + asset.download_count, 0),
            0,
        )

        return {
            id: plugin.id,
            approved: plugin.approved,
            name: plugin.name,
            owner: plugin.owner,
            url: plugin.url,
            branch: plugin.branch,
            description: repository.description,
            version: packageJSON?.version ?? null,
            stars: repository.stargazers_count,
            downloads,
            forks: repository.forks_count,
            issues: repository.open_issues_count,
            keywords: packageJSON?.keywords ?? [],
            logo,
            banner,
            published: repository.created_at,
            updated: repository.updated_at,
            readme,
            gallery,
            contributors: mappedContributors,
            commits: mappedCommits,
            releases: mappedReleases,
        }
    }

    private static async getLogo(plugin: IPlugin): Promise<string> {
        const logoUrl: string = this.buildRawRepositoryFileUrl(
            plugin.owner,
            plugin.name,
            plugin.branch,
            "public/logo.png",
        )
        const logoExists: boolean = await GitHubClientService.doesRawFileExist(logoUrl)
        if (!logoExists) return DiscordClientConfiguration.DEFAULT_LOGO
        return logoUrl
    }

    private static async getBanner(plugin: IPlugin): Promise<string | null> {
        const bannerUrl: string = this.buildRawRepositoryFileUrl(
            plugin.owner,
            plugin.name,
            plugin.branch,
            "public/banner.png",
        )
        const bannerExists: boolean = await GitHubClientService.doesRawFileExist(bannerUrl)
        if (!bannerExists) return null
        return bannerUrl
    }

    private static async getGallery(plugin: IPlugin): Promise<string[]> {
        const galleryUrls: string[] = []
        for (let i = 1; i <= 10; i++) {
            const imageUrl: string = this.buildRawRepositoryFileUrl(
                plugin.owner,
                plugin.name,
                plugin.branch,
                `public/gallery/image${i}.png`,
            )
            const exists: boolean = await GitHubClientService.doesRawFileExist(imageUrl)
            if (!exists) break
            galleryUrls.push(imageUrl)
        }

        return galleryUrls
    }
}

export { GitHubPluginEnrichmentService }
