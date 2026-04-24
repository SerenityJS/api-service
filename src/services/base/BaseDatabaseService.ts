import type { NotFoundInDatabaseType } from "../../models/services/base/databases/types/NotFoundInDatabaseType"

/**
 * @summary Base class for database services.
 * @description Base class for database services.
 */
abstract class BaseDatabaseService {
    /**
     * @summary Private constructor.
     * @description Private constructor to prevent instantiation of the class.
     */
    private constructor() {}

    /**
     * @summary Not found in database type.
     * @description It is a type that represents that the item was not found in the databsae, so it saves it to the database.
     */
    protected static readonly NOT_FOUND_IN_DATABASE: NotFoundInDatabaseType = "__NOT_FOUND_IN_DATABASE__" as const
}

export { BaseDatabaseService }
