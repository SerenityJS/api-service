/**
 * @summary Configuration for the Discord client.
 * @description Configuration for the Discord client.
 */
class DiscordClientConfiguration {
    /**
     * @summary Private constructor.
     * @description Private constructor to prevent instantiation of the class.
     */
    private constructor() {}

    public static readonly DEFAULT_LOGO: string = "https://avatars.githubusercontent.com/u/92610726?s=88&v=4"

    /**
     * @summary Approval instructions.
     * @description Approval instructions.
     * @returns The approval instructions.
     */
    public static readonly APPROVAL_INSTRUCTIONS: string = `
  **Verify that the plugin meets the following criteria:**

  - The plugin is relevant to SerenityJS and its ecosystem.\n
  - The plugin is well-maintained and has at least a release on GitHub.\n
  - The plugin has a proper README file and documentation.\n
  - The plugin does not contain any malicious code or vulnerabilities.\n
  - The plugin follows best practices for coding and design.\n

  Please review the plugin and **approve** or **reject** it by clicking one of the buttons below.
  `
}

export { DiscordClientConfiguration }
