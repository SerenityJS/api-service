import { DiscordClient } from "../../globals/clients/DiscordClient"
import { RedisClient } from "../../globals/clients/RedisClient"
import type { IPlugin } from "../../models/services/databases/plugins/base/interfaces/IPlugin"
import type { IEnrichedPlugin } from "../../models/services/github/interfaces"
import { PluginsService } from "../databases/plugins/PluginsService"
import { GitHubClientService } from "./GitHubClientService"
import { GitHubPluginEnrichmentService } from "./GitHubPluginEnrichmentService"

/**
 * @summary Service for GitHub synchronization.
 * @description Synchronizes plugin repositories from GitHub into the database and keeps enriched cache fresh.
 */
class GitHubSyncService {
    private constructor() {}

    private static readonly ENRICHED_PLUGINS_CACHE_KEY: string = "github:enrichedPlugins"
    private static readonly REFRESH_TIME_IN_MILLISECONDS: number = 5 * 60 * 1000
    private static readonly CACHE_REBUILD_TIME_IN_MILLISECONDS: number = 60 * 60 * 1000

    private static hasStarted: boolean = false
    private static isRefreshing: boolean = false
    private static enrichedPlugins: IEnrichedPlugin[] = []

    public static start(): void {
        if (this.hasStarted) return
        this.hasStarted = true

        void this.refreshAndRebuildCache()
        setInterval(() => {
            void this.refreshDiscoveredPlugins()
        }, this.REFRESH_TIME_IN_MILLISECONDS)
        setInterval(() => {
            void this.refreshAndRebuildCache()
        }, this.CACHE_REBUILD_TIME_IN_MILLISECONDS)
    }

    public static async getAllPlugins(): Promise<IEnrichedPlugin[]> {
        if (this.enrichedPlugins.length > 0) return this.enrichedPlugins

        const cachedPlugins: IEnrichedPlugin[] | null = await RedisClient.getValue(this.ENRICHED_PLUGINS_CACHE_KEY)
        if (cachedPlugins !== null) {
            this.enrichedPlugins = cachedPlugins
            return this.enrichedPlugins
        }

        await this.rebuildApprovedPluginsCache()
        return this.enrichedPlugins
    }

    public static async getPluginsByPage(page: number, pageSize: number): Promise<IEnrichedPlugin[]> {
        const plugins: IEnrichedPlugin[] = await this.getAllPlugins()
        const offset: number = (page - 1) * pageSize
        return plugins.slice(offset, offset + pageSize)
    }

    public static async getPluginsCount(): Promise<number> {
        const plugins: IEnrichedPlugin[] = await this.getAllPlugins()
        return plugins.length
    }

    private static async refreshAndRebuildCache(): Promise<void> {
        await this.refreshDiscoveredPlugins()
        await this.rebuildApprovedPluginsCache()
    }

    private static async refreshDiscoveredPlugins(): Promise<void> {
        if (this.isRefreshing) return
        this.isRefreshing = true

        try {
            const repositories = await GitHubClientService.searchPluginRepositories()
            for (const repository of repositories) {
                const owner: string = repository.owner.login
                const name: string = repository.name

                const existingPlugin: IPlugin | null = await PluginsService.getPluginByOwnerAndName(owner, name)
                if (existingPlugin !== null) continue

                const releases = await GitHubClientService.getReleases(owner, name)
                if (releases.length === 0) continue

                const createdPlugin: IPlugin | null = await PluginsService.createPlugin({
                    approved: false,
                    name,
                    owner,
                    url: repository.html_url,
                    branch: repository.default_branch,
                })

                if (createdPlugin !== null) {
                    await DiscordClient.sendPluginApprovalRequest(createdPlugin)
                }
            }
        } catch (error: unknown) {
            console.error("GitHubSyncService.refreshDiscoveredPlugins failed:", error)
        } finally {
            this.isRefreshing = false
        }
    }

    private static async rebuildApprovedPluginsCache(): Promise<void> {
        const approvedPlugins: IPlugin[] = await PluginsService.getApprovedPlugins()
        const enrichedPluginsSettled: Array<IEnrichedPlugin | null> = await Promise.all(
            approvedPlugins.map((plugin) => GitHubPluginEnrichmentService.enrich(plugin)),
        )

        this.enrichedPlugins = enrichedPluginsSettled.filter((plugin): plugin is IEnrichedPlugin => plugin !== null)
        await RedisClient.setValue(
            this.ENRICHED_PLUGINS_CACHE_KEY,
            this.enrichedPlugins,
            Math.floor(this.CACHE_REBUILD_TIME_IN_MILLISECONDS / 1000),
        )
    }
}

export { GitHubSyncService }
