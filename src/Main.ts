import { DiscordClient } from "./globals/clients/DiscordClient"
import { ApplicationInstanceManager } from "./globals/managers/ApplicationInstanceManager"
import { EnvironmentVariables } from "./globals/EnvironmentVariables"
import { GitHubSyncService } from "./services/github"

/**
 * @summary Main class.
 * @description Main class for the application.
 */
// eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
class Main {
    /**
     * @summary Private constructor.
     * @description Private constructor that prevents the class from being instantiated.
     */
    private constructor() {}

    /**
     * @summary Static initializer.
     * @description Static initializer that initializes the application.
     */
    static {
        void this.init()
    }

    /**
     * @summary Initialize the application.
     * @description Initialize the application.
     */
    private static async init(): Promise<void> {
        DiscordClient.connect()
        GitHubSyncService.start()
        ApplicationInstanceManager.instance.listen(EnvironmentVariables.APP_PORT, () => {
            console.log(`Server is running on port ${EnvironmentVariables.APP_PORT}.`)
        })
    }
}
