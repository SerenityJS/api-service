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
}

export { EnvironmentVariables }
