import type { AxiosRequestConfig } from "axios"
import { EnvironmentVariables } from "../../globals/EnvironmentVariables"

/**
 * @summary Base class for GitHub services.
 * @description Provides shared constants and request helpers for GitHub API integrations.
 */
abstract class BaseGitHubService {
    /**
     * @summary Protected constructor.
     * @description Protected constructor to prevent direct instantiation while allowing inheritance.
     */
    protected constructor() {}

    protected static readonly GITHUB_API_BASE_URL: string = "https://api.github.com"
    protected static readonly GITHUB_RAW_BASE_URL: string = "https://raw.githubusercontent.com"
    protected static readonly DEFAULT_REPOSITORY_SEARCH_QUERY: string = "topic:serenityjs-plugin"

    protected static buildRequestConfig(extraConfig?: AxiosRequestConfig): AxiosRequestConfig {
        const token: string | undefined = EnvironmentVariables.GITHUB_TOKEN
        return {
            ...extraConfig,
            headers: {
                Accept: "application/vnd.github.v3+json",
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...(extraConfig?.headers ?? {}),
            },
        }
    }

    protected static buildRepositoryApiUrl(owner: string, name: string, suffix: string = ""): string {
        const normalizedSuffix: string = suffix.startsWith("/") || suffix.length === 0 ? suffix : `/${suffix}`
        return `${this.GITHUB_API_BASE_URL}/repos/${owner}/${name}${normalizedSuffix}`
    }

    protected static buildRawRepositoryFileUrl(owner: string, name: string, branch: string, filePath: string): string {
        const normalizedPath: string = filePath.startsWith("/") ? filePath.slice(1) : filePath
        return `${this.GITHUB_RAW_BASE_URL}/${owner}/${name}/${branch}/${normalizedPath}`
    }
}

export { BaseGitHubService }
