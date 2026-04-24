import type { NotFoundInDatabaseType } from "../../models/services/base/databases/types/NotFoundInDatabaseType"

/**
 * @summary Base class for database services.
 * @description Base class for database services.
 */
abstract class BaseDatabaseService {
    /**
     * @summary Protected constructor.
     * @description Protected constructor to prevent instantiation of the class, while allowing inheritance.
     */
    protected constructor() {}

    /**
     * @summary Not found in database type.
     * @description It is a type that represents that the item was not found in the databsae, so it saves it to the database.
     */
    protected static readonly NOT_FOUND_IN_DATABASE: NotFoundInDatabaseType = "__NOT_FOUND_IN_DATABASE__" as const

    /**
     * @summary Default page size.
     * @description Default page size. Do not modify this value, it's only in case when you edit PAGE_SIZE.
     * @see `this.PAGE_SIZE` If you want to change the page size, you should edit this value.
     */
    protected static readonly DEFAULT_PAGE_SIZE: number = 50

    /**
     * @summary Page size.
     * @description A property used with pagination. It's set to the default page size by default.
     */
    protected static readonly PAGE_SIZE: number = this.DEFAULT_PAGE_SIZE
}

export { BaseDatabaseService }
