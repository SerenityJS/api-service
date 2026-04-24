import { RedisClient as NativeRedisClient } from "bun"
import { EnvironmentVariables } from "../EnvironmentVariables"

/**
 * @summary Client for the Redis cache engine.
 * @description Client for the Redis cache engine.
 */
class RedisClient {
    /**
     * @summary Private constructor.
     * @description Private constructor that prevents the class from being instantiated.
     */
    private constructor() {}

    /**
     * The internal instance of the Redis client.
     * @private
     */
    private static internalInstance: NativeRedisClient | null = null

    /**
     * @summary Get the instance of the Redis client.
     * @description Get the instance of the Redis client.
     * @returns The instance of the Redis client.
     */
    public static get instance(): NativeRedisClient {
        if (this.internalInstance === null) {
            this.internalInstance = new NativeRedisClient(EnvironmentVariables.CACHE_ENGINE_URL!)
        }

        return this.internalInstance
    }

    /**
     * @summary Get the value of a key.
     * @description Get the value of a key.
     * @param key The key to get the value of.
     * @param defaultValue The default value to return if the key is not found.
     * @returns The value of the key.
     */
    public static async getValue<T>(key: string, defaultValue: T | null = null): Promise<T | null> {
        if (!EnvironmentVariables.CACHE_ENGINE_ENABLED) return defaultValue
        const value: string | null = await this.instance.get(key)
        if (value === null) return defaultValue
        return JSON.parse(value) as T
    }

    /**
     * @summary Get the keys of a pattern.
     * @description Get the keys of a pattern.
     * @param patterns The patterns to get the keys of.
     * @returns The keys of the patterns.
     */
    public static async getKeys(...patterns: readonly string[]): Promise<string[]> {
        if (!EnvironmentVariables.CACHE_ENGINE_ENABLED) return []
        switch (patterns.length) {
            case 0:
                return []
            case 1:
                return await this.instance.keys(patterns[0])
            default:
                return await Promise.all(patterns.map((pattern) => this.instance.keys(pattern))).then((keys) =>
                    keys.flat(),
                )
        }
    }

    /**
     * @summary Set the value of a key.
     * @description Set the value of a key.
     * @param key The key to set the value of.
     * @param value The value to set.
     * @param timeToLive The time to live in seconds.
     */
    public static async setValue(key: string, value: unknown, timeToLive: number = 60): Promise<void> {
        if (!EnvironmentVariables.CACHE_ENGINE_ENABLED) return
        await Promise.all([this.instance.set(key, JSON.stringify(value)), this.instance.expire(key, timeToLive)])
    }

    /**
     * @summary Delete the values of a key.
     * @description Delete the values of a key.
     * @param keysOrPatterns The keys or patterns to delete.
     */
    public static async deleteValues(...keysOrPatterns: readonly string[]): Promise<void> {
        if (!EnvironmentVariables.CACHE_ENGINE_ENABLED || keysOrPatterns.length === 0) return
        const keysToDelete: string[] = []
        const patternsToDelete: string[] = []

        for (const keyOrPattern of keysOrPatterns) {
            if (keyOrPattern.includes("*")) {
                patternsToDelete.push(keyOrPattern)
            } else {
                keysToDelete.push(keyOrPattern)
            }
        }

        await this.instance.del(
            ...keysToDelete,
            ...(await Promise.all(patternsToDelete.map((pattern) => this.instance.keys(pattern))).then((keys) =>
                keys.flat(),
            )),
        )
    }
}

export { RedisClient }
