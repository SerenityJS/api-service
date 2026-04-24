import { boolean, pgTable, serial, varchar } from "drizzle-orm/pg-core"

/**
 * @summary Plugins table.
 * @description Plugins table.
 */
const pluginsTable = pgTable("plguins", {
    id: serial("id").notNull().primaryKey(),
    approved: boolean("approved").notNull().default(false),
    name: varchar("name", { length: 255 }).notNull(),
    owner: varchar("owner", { length: 255 }).notNull(),
    url: varchar("url", { length: 255 }).notNull(),
    branch: varchar("branch", { length: 255 }).notNull().default("main"),
})

export { pluginsTable }
