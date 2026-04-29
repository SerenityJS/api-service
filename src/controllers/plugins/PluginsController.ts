import type { Request, Response } from "express"
import { GitHubSyncService } from "../../services/github"

/**
 * @summary Controller for plugins.
 * @description Controller for plugins.
 */
class PluginsController {
    private static readonly PAGINATION_PAGE_SIZE: number = 25

    /**
     * @summary Private constructor.
     * @description Private constructor to prevent instantiation of the class.
     */
    private constructor() {}

    /**
     * @summary Get plugins pagination.
     * @description Get plugins pagination.
     * @param request The request object.
     * @param response The response object.
     * @returns The plugins pagination.
     */
    public static async getPluginsPagination(request: Request, response: Response): Promise<void> {
        const pageQuery: string | undefined = typeof request.query.page === "string" ? request.query.page : undefined
        const page: number = pageQuery === undefined ? 1 : Number.parseInt(pageQuery, 10)
        if (!Number.isInteger(page) || page < 1) {
            response.status(400).send({ message: "Query parameter `page` must be a positive integer." })
            return
        }

        try {
            const [count, items] = await Promise.all([
                GitHubSyncService.getPluginsCount(),
                GitHubSyncService.getPluginsByPage(page, this.PAGINATION_PAGE_SIZE),
            ])
            response.status(200).send({ count, items })
        } catch {
            response.status(500).send({ message: "Failed to fetch paginated plugins." })
        }
    }

    /**
     * @summary Get all plugins.
     * @description Get all plugins.
     * @param request The request object.
     * @param response The response object.
     * @returns The all plugins.
     */
    public static async getAllPlugins(_: Request, response: Response): Promise<void> {
        try {
            const plugins = await GitHubSyncService.getAllPlugins()
            response.status(200).send(plugins)
        } catch {
            response.status(500).send({ message: "Failed to fetch all plugins." })
        }
    }
}

export { PluginsController }
