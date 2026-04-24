import { defineConfig } from "drizzle-kit"

/**
 * @summary Get the database URL.
 * @description Get the database URL.
 * @returns The database URL.
 */
const DATABASE_URL = (): string => {
    const rawValue: string | undefined = process.env.DATABASE_URL

    if (!rawValue) {
        throw new Error("DATABASE_URL is not set and Drizzle cannot handle this operation.")
    }

    return rawValue
}

/**
 * @summary Drizzle configuration.
 * @description Drizzle configuration.
 */
export default defineConfig({
    schema: "./src/globals/databases/DatabaseSchemas.ts",
    dialect: "postgresql",
    out: "./drizzle",
    dbCredentials: {
        url: DATABASE_URL(),
    },
})
