import { BunSQLDatabase, drizzle } from "drizzle-orm/bun-sql"
import { SQL, sql } from "bun"
import { EnvironmentVariables } from "../EnvironmentVariables"
import * as databaseSchemas from "../databases/DatabaseSchemas"

/**
 * @summary Client of the database.
 * @description Client of the database.
 */
class DatabaseClient {
    /**
     * @summary Private constructor.
     * @description Private constructor to prevent instantiation of the class.
     */
    private constructor() {}

    /**
     * @summary Internal instance of the Drizzle.
     */
    private static internalDrizzleInstance: BunSQLDatabase<typeof databaseSchemas> | null = null

    /**
     * @summary Internal instance of the native database.
     */
    private static internalNativeInstance: SQL | null = null

    /**
     * @summary Get the Drizzle instance.
     * @description Get the Drizzle instance.
     * @returns The Drizzle instance.
     */
    public static get drizzleInstance(): BunSQLDatabase<typeof databaseSchemas> {
        if (this.internalDrizzleInstance === null) {
            this.internalDrizzleInstance = drizzle(this.nativeInstance, {
                schema: databaseSchemas,
                logger: false,
            })
        }

        return this.internalDrizzleInstance
    }

    /**
     * @summary Get the native instance.
     * @description Get the native instance from BunSQL.
     * @returns The native instance.
     */
    public static get nativeInstance(): SQL {
        if (this.internalNativeInstance === null) {
            this.internalNativeInstance = new SQL(EnvironmentVariables.DATABASE_URL)
        }

        return this.internalNativeInstance
    }

    /**
     * @summary Ping the database.
     * @description Ping the database.
     * @returns The status of the database.
     */
    public static async ping(): Promise<boolean> {
        try {
            await this.nativeInstance(sql`SELECT 1`)
            return true
        } catch {
            return false
        }
    }
}

export { DatabaseClient }
