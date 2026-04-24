/**
 * @summary Interface for a plugin update payload.
 * @description Interface for a plugin update payload.
 */
interface IPluginUpdatePayload {
    /**
     * @summary Whether the plugin is approved.
     * @description Whether the plugin is approved.
     */
    readonly approved?: boolean
    /**
     * @summary The name of the plugin.
     * @description The name of the plugin.
     */
    readonly name?: string
    /**
     * @summary The owner of the plugin.
     * @description The owner of the plugin.
     */
    readonly owner?: string
    /**
     * @summary The URL of the plugin.
     * @description The URL of the plugin.
     */
    readonly url?: string
    /**
     * @summary The branch of the plugin.
     * @description The branch of the plugin.
     */
    readonly branch?: string
}

export type { IPluginUpdatePayload }
