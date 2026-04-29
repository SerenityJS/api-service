import axios from "axios"
import type {
    IGitHubRepository,
    IGitHubRepositoryCommit,
    IGitHubRepositoryContributor,
    IGitHubRepositoryQuery,
    IGitHubRepositoryRelease,
    IPluginPackageJSON,
} from "../../models/services/github/interfaces"
import { BaseGitHubService } from "../base/BaseGitHubService"

/**
 * @summary Service for GitHub API calls.
 * @description Encapsulates all HTTP interactions with the GitHub and raw GitHub endpoints.
 */
class GitHubClientService extends BaseGitHubService {
    private constructor() {
        super()
    }

    public static async searchPluginRepositories(): Promise<IGitHubRepository[]> {
        try {
            const response = await axios.get<IGitHubRepositoryQuery>(
                "https://api.github.com/search/repositories",
                this.buildRequestConfig({
                    params: {
                        q: this.DEFAULT_REPOSITORY_SEARCH_QUERY,
                        per_page: 100,
                    },
                }),
            )
            return response.data.items
        } catch {
            return []
        }
    }

    public static async getRepository(owner: string, name: string): Promise<IGitHubRepository | null> {
        try {
            const response = await axios.get<IGitHubRepository>(
                this.buildRepositoryApiUrl(owner, name),
                this.buildRequestConfig(),
            )
            return response.data
        } catch {
            return null
        }
    }

    public static async getReleases(owner: string, name: string): Promise<IGitHubRepositoryRelease[]> {
        try {
            const response = await axios.get<IGitHubRepositoryRelease[]>(
                this.buildRepositoryApiUrl(owner, name, "/releases"),
                this.buildRequestConfig(),
            )
            return response.data
        } catch {
            return []
        }
    }

    public static async getContributors(owner: string, name: string): Promise<IGitHubRepositoryContributor[]> {
        try {
            const response = await axios.get<IGitHubRepositoryContributor[]>(
                this.buildRepositoryApiUrl(owner, name, "/contributors"),
                this.buildRequestConfig(),
            )
            return response.data
        } catch {
            return []
        }
    }

    public static async getCommits(owner: string, name: string): Promise<IGitHubRepositoryCommit[]> {
        try {
            const response = await axios.get<IGitHubRepositoryCommit[]>(
                this.buildRepositoryApiUrl(owner, name, "/commits"),
                this.buildRequestConfig({
                    params: { per_page: 100 },
                }),
            )
            return response.data
        } catch {
            return []
        }
    }

    public static async getReadme(owner: string, name: string, branch: string): Promise<string | null> {
        try {
            const response = await axios.get<string>(
                this.buildRawRepositoryFileUrl(owner, name, branch, "README.md"),
                this.buildRequestConfig(),
            )
            return response.data
        } catch {
            return null
        }
    }

    public static async getPackageJSON(
        owner: string,
        name: string,
        branch: string,
    ): Promise<IPluginPackageJSON | null> {
        try {
            const response = await axios.get<IPluginPackageJSON>(
                this.buildRawRepositoryFileUrl(owner, name, branch, "package.json"),
                this.buildRequestConfig(),
            )
            return response.data
        } catch {
            return null
        }
    }

    public static async doesRawFileExist(rawFileUrl: string): Promise<boolean> {
        try {
            const response = await axios.head(rawFileUrl, this.buildRequestConfig())
            return response.status === 200
        } catch {
            return false
        }
    }
}

export { GitHubClientService }
