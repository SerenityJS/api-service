import type { Express } from "express"
import { pluginsRouter } from "./plugins"

const loadRoutes = (application: Express): void => {
    application.use("/plugins", pluginsRouter)
}

export { loadRoutes }
