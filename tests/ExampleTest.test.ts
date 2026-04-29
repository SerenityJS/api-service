import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from "bun:test"
import type { Request, Response } from "express"
import { PluginsController } from "../src/controllers/plugins/PluginsController"
import { EnvironmentVariables } from "../src/globals/EnvironmentVariables"
import { GitHubSyncService } from "../src/services/github"

describe("EnvironmentVariables.APP_PORT", () => {
    const OriginalEnvironment = { ...process.env }

    beforeEach(() => {
        process.env = { ...OriginalEnvironment }
    })

    afterEach(() => {
        process.env = { ...OriginalEnvironment }
    })

    test("returns a parsed port number when APP_PORT is valid", () => {
        process.env.APP_PORT = "3000"
        expect(EnvironmentVariables.APP_PORT).toBe(3000)
    })

    test("throws when APP_PORT is missing", () => {
        delete process.env.APP_PORT
        expect(() => EnvironmentVariables.APP_PORT).toThrow("APP_PORT is not set.")
    })
})

describe("EnvironmentVariables.CACHE_ENGINE_ENABLED", () => {
    const OriginalEnvironment = { ...process.env }

    beforeEach(() => {
        process.env = { ...OriginalEnvironment }
    })

    afterEach(() => {
        process.env = { ...OriginalEnvironment }
    })

    test("returns true for a true value", () => {
        process.env.CACHE_ENGINE_ENABLED = "true"
        expect(EnvironmentVariables.CACHE_ENGINE_ENABLED).toBe(true)
    })

    test("throws for invalid boolean values", () => {
        process.env.CACHE_ENGINE_ENABLED = "enabled"
        expect(() => EnvironmentVariables.CACHE_ENGINE_ENABLED).toThrow("CACHE_ENGINE_ENABLED is not a boolean.")
    })
})

describe("EnvironmentVariables.GITHUB_TOKEN", () => {
    const OriginalEnvironment = { ...process.env }

    beforeEach(() => {
        process.env = { ...OriginalEnvironment }
    })

    afterEach(() => {
        process.env = { ...OriginalEnvironment }
    })

    test("returns undefined for whitespace-only token", () => {
        process.env.GITHUB_TOKEN = "    "
        expect(EnvironmentVariables.GITHUB_TOKEN).toBeUndefined()
    })

    test("returns trimmed token value", () => {
        process.env.GITHUB_TOKEN = "  token-value  "
        expect(EnvironmentVariables.GITHUB_TOKEN).toBe("token-value")
    })
})

describe("PluginsController.getPluginsPagination", () => {
    test("returns 400 when page query is invalid", async () => {
        const RequestObject = { query: { page: "0" } } as unknown as Request
        const StatusSpy = mock(() => ResponseObject)
        const SendSpy = mock(() => ResponseObject)
        const ResponseObject = { status: StatusSpy, send: SendSpy } as unknown as Response
        const CountSpy = spyOn(GitHubSyncService, "getPluginsCount")
        const PageSpy = spyOn(GitHubSyncService, "getPluginsByPage")

        await PluginsController.getPluginsPagination(RequestObject, ResponseObject)

        expect(StatusSpy).toHaveBeenCalledWith(400)
        expect(SendSpy).toHaveBeenCalledWith({
            message: "Query parameter `page` must be a positive integer.",
        })
        expect(CountSpy).not.toHaveBeenCalled()
        expect(PageSpy).not.toHaveBeenCalled()
        CountSpy.mockRestore()
        PageSpy.mockRestore()
    })

    test("returns count and paged items for a valid page", async () => {
        const RequestObject = { query: { page: "2" } } as unknown as Request
        const StatusSpy = mock(() => ResponseObject)
        const SendSpy = mock(() => ResponseObject)
        const ResponseObject = { status: StatusSpy, send: SendSpy } as unknown as Response
        const CountSpy = spyOn(GitHubSyncService, "getPluginsCount").mockResolvedValue(51)
        const Items = [{ owner: "serenityjs", name: "sample-plugin" }]
        const PageSpy = spyOn(GitHubSyncService, "getPluginsByPage").mockResolvedValue(Items as never)

        await PluginsController.getPluginsPagination(RequestObject, ResponseObject)

        expect(CountSpy).toHaveBeenCalledTimes(1)
        expect(PageSpy).toHaveBeenCalledWith(2, 25)
        expect(StatusSpy).toHaveBeenCalledWith(200)
        expect(SendSpy).toHaveBeenCalledWith({
            count: 51,
            items: Items,
        })
        CountSpy.mockRestore()
        PageSpy.mockRestore()
    })

    test("returns 500 when services fail for paginated plugins", async () => {
        const RequestObject = { query: { page: "1" } } as unknown as Request
        const StatusSpy = mock(() => ResponseObject)
        const SendSpy = mock(() => ResponseObject)
        const ResponseObject = { status: StatusSpy, send: SendSpy } as unknown as Response
        const CountSpy = spyOn(GitHubSyncService, "getPluginsCount").mockRejectedValue(new Error("database down"))
        const PageSpy = spyOn(GitHubSyncService, "getPluginsByPage")

        await PluginsController.getPluginsPagination(RequestObject, ResponseObject)

        expect(StatusSpy).toHaveBeenCalledWith(500)
        expect(SendSpy).toHaveBeenCalledWith({ message: "Failed to fetch paginated plugins." })
        CountSpy.mockRestore()
        PageSpy.mockRestore()
    })
})

describe("PluginsController.getAllPlugins", () => {
    test("returns all plugins on success", async () => {
        const RequestObject = {} as unknown as Request
        const StatusSpy = mock(() => ResponseObject)
        const SendSpy = mock(() => ResponseObject)
        const ResponseObject = { status: StatusSpy, send: SendSpy } as unknown as Response
        const Items = [{ owner: "serenityjs", name: "plugin-a" }]
        const AllSpy = spyOn(GitHubSyncService, "getAllPlugins").mockResolvedValue(Items as never)

        await PluginsController.getAllPlugins(RequestObject, ResponseObject)

        expect(StatusSpy).toHaveBeenCalledWith(200)
        expect(SendSpy).toHaveBeenCalledWith(Items)
        AllSpy.mockRestore()
    })

    test("returns 500 when listing all plugins fails", async () => {
        const RequestObject = {} as unknown as Request
        const StatusSpy = mock(() => ResponseObject)
        const SendSpy = mock(() => ResponseObject)
        const ResponseObject = { status: StatusSpy, send: SendSpy } as unknown as Response
        const AllSpy = spyOn(GitHubSyncService, "getAllPlugins").mockRejectedValue(new Error("network error"))

        await PluginsController.getAllPlugins(RequestObject, ResponseObject)

        expect(StatusSpy).toHaveBeenCalledWith(500)
        expect(SendSpy).toHaveBeenCalledWith({ message: "Failed to fetch all plugins." })
        AllSpy.mockRestore()
    })
})
