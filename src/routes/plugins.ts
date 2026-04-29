import { Router } from "express"
import { PluginsController } from "../controllers/plugins/PluginsController"

/**
 * @summary Router for plugins.
 * @description Router for plugins.
 */
const pluginsRouter: Router = Router()

/**
 * @summary Get plugins pagination.
 * @returns The plugins pagination.
 */
pluginsRouter.get("/", PluginsController.getPluginsPagination)

/**
 * @summary Get all plugins.
 * @returns The all plugins.
 */
pluginsRouter.get("/all", PluginsController.getAllPlugins)

export { pluginsRouter }
