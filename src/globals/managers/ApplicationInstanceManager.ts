import cors from "cors"
import express from "express"
import { pluginsRouter } from "../../routes/plugins"

/**
 * @summary Manager for the application instance.
 * @description Manager for the application instance.
 */
class ApplicationInstanceManager {
    /**
     * @summary Private constructor.
     * @description Private constructor that prevents the class from being instantiated.
     */
    private constructor() {}

    /**
     * The internal instance of the application.
     * @private
     */
    private static internalInstance: express.Express | null = null

    /**
     * @summary Get the instance of the application.
     * @description Get the instance of the application.
     * @returns The instance of the application.
     */
    public static get instance(): express.Express {
        if (this.internalInstance === null) {
            this.internalInstance = express()
            this.internalInstance.use(express.json(), cors())
            this.loadRoutes()
        }

        return this.internalInstance
    }

    /**
     * @summary Load the routes of the application.
     * @description Load the routes of the application.
     * @remarks Every single router you add to the application must be loaded here.
     */
    private static loadRoutes(): void {
        if (this.internalInstance === null) return
        this.internalInstance.use("/v1/plugins", pluginsRouter)
    }
}

export { ApplicationInstanceManager }
