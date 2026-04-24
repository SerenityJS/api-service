import { count, eq } from "drizzle-orm"
import { DatabaseClient } from "../../../globals/clients/DatabaseClient"
import { RedisClient } from "../../../globals/clients/RedisClient"
import { BaseDatabaseService } from "../../base/BaseDatabaseService"
import { pluginsTable } from "../../../globals/databases/DatabaseSchemas"
import type { IPlugin } from "../../../models/services/databases/plugins/base/interfaces/IPlugin"
import type { NotFoundInDatabaseType } from "../../../models/services/base/databases/types/NotFoundInDatabaseType"
import type { IPluginCreatePayload } from "../../../models/services/databases/plugins/base/interfaces/IPluginCreatePayload"
import type { IPluginUpdatePayload } from "../../../models/services/databases/plugins/base/interfaces/IPluginUpdatePayload"

/**
 * @summary Service for plugins.
 * @description Service for plugins.
 */
class PluginsService extends BaseDatabaseService {
    /**
     * @summary Private constructor.
     * @description Private constructor to prevent instantiation of the class.
     */
    private constructor() {
        super()
    }

    /**
     * @summary Plugins count caching key.
     * @description Plugins count caching key.
     */
    private static readonly PLUGINS_COUNT_CACHING_KEY: string = "pluginsCount"

    /**
     * @summary Get the number of plugins.
     * @description Get the number of plugins.
     * @returns The number of plugins.
     */
    public static async getPluginsCount(): Promise<number> {
        const cachedValue: number | null = await RedisClient.getValue(this.PLUGINS_COUNT_CACHING_KEY)
        if (cachedValue !== null) return cachedValue

        const queriedValue = await DatabaseClient.drizzleInstance
            .select({ count: count() })
            .from(pluginsTable)
            .execute()

        const finalResponse: number = queriedValue[0].count
        await RedisClient.setValue(this.PLUGINS_COUNT_CACHING_KEY, finalResponse)
        return finalResponse
    }

    /**
     * @summary Get the plugins by page.
     * @description Get the plugins by page.
     * @param page The page number.
     * @returns The plugins by page.
     */
    public static async getPluginsByPage(page: number): Promise<IPlugin[]> {
        const cachingKey: string = `pluginsByPage:${page}`
        const cachedValue: IPlugin[] | null = await RedisClient.getValue(cachingKey)
        if (cachedValue !== null) return cachedValue

        const queriedValues: IPlugin[] = await DatabaseClient.drizzleInstance
            .select()
            .from(pluginsTable)
            .offset((page - 1) * this.PAGE_SIZE)
            .limit(this.PAGE_SIZE)
            .execute()

        await RedisClient.setValue(cachingKey, queriedValues)
        return queriedValues
    }

    /**
     * @summary Get the plugin by ID.
     * @description Get the plugin by ID.
     * @param id The ID of the plugin.
     * @returns The plugin by ID.
     */
    public static async getPluginById(id: number): Promise<IPlugin | null> {
        const cachingKey: string = `pluginById:${id}`
        const cachedValue: IPlugin | NotFoundInDatabaseType | null = await RedisClient.getValue(cachingKey)
        if (cachedValue !== null) return cachedValue === this.NOT_FOUND_IN_DATABASE ? null : cachedValue

        const queriedValue: IPlugin[] = await DatabaseClient.drizzleInstance
            .select()
            .from(pluginsTable)
            .where(eq(pluginsTable.id, id))
            .execute()

        if (queriedValue.length === 0) {
            await RedisClient.setValue(cachingKey, this.NOT_FOUND_IN_DATABASE)
            return null
        }

        const finalResponse: IPlugin = queriedValue[0]
        await RedisClient.setValue(cachingKey, finalResponse)
        return finalResponse
    }

    /**
     * @summary Create a plugin.
     * @description Create a plugin.
     * @param plugin The plugin to create.
     * @returns The created plugin.
     */
    public static async createPlugin(plugin: IPluginCreatePayload): Promise<IPlugin | null> {
        try {
            const addedPlugin: IPlugin[] = await DatabaseClient.drizzleInstance
                .insert(pluginsTable)
                .values(plugin)
                .returning()
                .execute()

            await RedisClient.deleteValues(
                this.PLUGINS_COUNT_CACHING_KEY,
                `pluginsByPage:*`,
                `pluginById:${addedPlugin[0].id}`,
            )
            return addedPlugin[0]
        } catch {
            return null
        }
    }

    /**
     * @summary Update a plugin.
     * @description Update a plugin.
     * @param id The ID of the plugin.
     * @param plugin The plugin to update.
     * @returns The updated plugin.
     */
    public static async updatePlugin(id: number, plugin: IPluginUpdatePayload): Promise<IPlugin | null> {
        try {
            const updatedPlugin: IPlugin[] = await DatabaseClient.drizzleInstance
                .update(pluginsTable)
                .set(plugin)
                .where(eq(pluginsTable.id, id))
                .returning()
                .execute()

            await RedisClient.deleteValues(`pluginsByPage:*`, `pluginById:${id}`)
            return updatedPlugin[0]
        } catch {
            return null
        }
    }

    public static async deletePlugin(id: number): Promise<boolean> {
        try {
            await DatabaseClient.drizzleInstance.delete(pluginsTable).where(eq(pluginsTable.id, id)).execute()
            return true
        } catch {
            return false
        }
    }
}

export { PluginsService }
