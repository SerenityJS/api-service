/**
 * @summary Manager for the environment variables.
 * @description Manager for the environment variables.
 */
class EnvironmentVariables {
    /**
     * @summary Private constructor.
     * @description Private constructor that prevents the class from being instantiated.
     */
    private constructor() {}

    /**
     * @summary Get the port of the application.
     * @description Get the port of the application.
     * @returns The port of the application.
     */
    public static get APP_PORT(): number {
        const value: string | undefined = process.env.APP_PORT
        if (value === undefined) throw new Error("APP_PORT is not set.")
        const number: number = Number.parseInt(value, 10)
        if (Number.isNaN(number)) throw new Error("APP_PORT is not a number.")
        return number
    }

    /**
     * @summary Get the token of the Discord bot.
     * @description Get the token of the Discord bot.
     * @returns The token of the Discord bot.
     */
    public static get DISCORD_TOKEN(): string {
        const value: string | undefined = process.env.DISCORD_TOKEN
        if (value === undefined) throw new Error("DISCORD_TOKEN is not set.")
        return value
    }

    /**
     * @summary Get the ID of the Discord plugin approval channel.
     * @description Get the ID of the Discord plugin approval channel.
     * @returns The ID of the Discord plugin approval channel.
     */
    public static get DISCORD_PLUGIN_APPROVAL_CHANNEL_ID(): string {
        const value: string | undefined = process.env.DISCORD_PLUGIN_APPROVAL_CHANNEL_ID
        return value ?? "1411567293552529462"
    }

    /**
     * @summary Get the URL of the database.
     * @description Get the URL of the database.
     * @returns The URL of the database.
     */
    public static get DATABASE_URL(): string {
        const value: string | undefined = process.env.DATABASE_URL
        if (value === undefined) throw new Error("DATABASE_URL is not set.")
        return value
    }

    /**
     * @summary Get the enabled status of the cache engine.
     * @description Get the enabled status of the cache engine.
     * @returns The enabled status of the cache engine.
     */
    public static get CACHE_ENGINE_ENABLED(): boolean {
        const value: string | undefined = process.env.CACHE_ENGINE_ENABLED
        if (value === undefined) throw new Error("CACHE_ENGINE_ENABLED is not set.")
        switch (value.toLowerCase().trim()) {
            case "true":
                return true
            case "false":
                return false
            default:
                throw new Error("CACHE_ENGINE_ENABLED is not a boolean.")
        }
    }

    /**
     * @summary Get the URL of the cache engine.
     * @description Get the URL of the cache engine.
     * @returns The URL of the cache engine.
     */
    public static get CACHE_ENGINE_URL(): string | undefined {
        if (!this.CACHE_ENGINE_ENABLED) return undefined
        const value: string | undefined = process.env.CACHE_ENGINE_URL
        if (value === undefined) throw new Error("CACHE_ENGINE_URL is not set.")
        return value
    }

    /**
     * @summary Get the GitHub token.
     * @description Get the GitHub token used for authenticated GitHub API calls.
     * @returns The GitHub token if provided.
     */
    public static get GITHUB_TOKEN(): string | undefined {
        const value: string | undefined = process.env.GITHUB_TOKEN
        if (value === undefined) return undefined
        const trimmedValue: string = value.trim()
        return trimmedValue.length === 0 ? undefined : trimmedValue
    }
}

export { EnvironmentVariables }
