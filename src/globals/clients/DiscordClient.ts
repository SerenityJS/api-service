import axios from "axios"
import {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    Client,
    EmbedBuilder,
    Events,
    GatewayIntentBits,
    type GuildTextBasedChannel,
    type Interaction,
} from "discord.js"
import type { IPlugin } from "../../models/services/databases/plugins/base/interfaces/IPlugin"
import { PluginsService } from "../../services/databases/plugins/PluginsService"
import { DiscordClientConfiguration } from "../configuration/discord/DiscordClientConfiguration"
import { EnvironmentVariables } from "../EnvironmentVariables"

/**
 * @summary Client for the Discord bot (login, plugin approval flow).
 * @description Client for the Discord bot. Connects with `connect()`; posts approval requests to the
 * configured channel and handles Approve / Reject button interactions.
 */
class DiscordClient {
    /**
     * @summary Private constructor.
     * @description Private constructor that prevents the class from being instantiated.
     */
    private constructor() {}

    /**
     * @summary Internal instance of the Discord client.
     * @description Internal instance of the Discord client.
     * @returns The internal instance of the Discord client.
     */
    private static internalInstance: Client | null = null

    /**
     * @summary Has connected.
     * @description Has connected.
     * @returns The has connected.
     */
    private static hasConnected: boolean = false

    /**
     * @summary Interaction handler registered.
     * @description Interaction handler registered.
     * @returns The interaction handler registered.
     */
    private static interactionHandlerRegistered: boolean = false

    /**
     * @summary When ready.
     * @description When ready.
     * @returns The when ready.
     */
    private static whenReady: Promise<void> | null = null

    /**
     * @summary Get the instance of the Discord client.
     * @description Get the instance of the Discord client.
     * @returns The instance of the Discord client.
     */
    public static get instance(): Client {
        if (this.internalInstance === null) {
            this.internalInstance = new Client({
                intents: [GatewayIntentBits.Guilds],
            })
        }
        return this.internalInstance
    }

    /**
     * @summary Get the ready promise.
     * @description Get the ready promise.
     * @returns The ready promise.
     */
    private static getReady(): Promise<void> {
        if (this.whenReady === null) {
            const client: Client = this.instance
            this.whenReady = client.isReady()
                ? Promise.resolve()
                : new Promise((resolve) => {
                      client.once(Events.ClientReady, () => {
                          resolve()
                      })
                  })
        }

        return this.whenReady
    }

    /**
     * @summary Log in the bot and register interaction handling (no-op if `DISCORD_TOKEN` is unset).
     * @description Log in the bot and register interaction handling.
     */
    public static connect(): void {
        const token: string | undefined = process.env.DISCORD_TOKEN?.trim()
        if (!token) return
        if (this.hasConnected) {
            this.ensureInteractionHandler()
            return
        }
        this.hasConnected = true
        void this.instance.login(token)
        this.ensureInteractionHandler()
    }

    private static ensureInteractionHandler(): void {
        if (this.interactionHandlerRegistered) return
        this.interactionHandlerRegistered = true
        this.instance.on(Events.InteractionCreate, (interaction: Interaction) => {
            void this.handleInteraction(interaction).catch((error: unknown) => {
                console.error("DiscordClient.handleInteraction failed:", error)
            })
        })
    }

    /**
     * @summary Send an embed with approve / reject actions for a plugin.
     * @description Waits for the client to be ready, then posts to the plugin approval channel.
     */
    public static async sendPluginApprovalRequest(plugin: IPlugin): Promise<void> {
        if (!process.env.DISCORD_TOKEN?.trim()) return
        this.connect()
        await this.getReady()
        const channel = (await this.instance.channels.fetch(
            EnvironmentVariables.DISCORD_PLUGIN_APPROVAL_CHANNEL_ID,
        )) as GuildTextBasedChannel | null
        if (!channel?.isTextBased()) {
            console.error(
                `Channel with ID ${EnvironmentVariables.DISCORD_PLUGIN_APPROVAL_CHANNEL_ID} not found or is not text-based.`,
            )
            return
        }
        const embed: EmbedBuilder = new EmbedBuilder()
            .setTitle("New Plugin Approval Request")
            .setDescription(
                `A new plugin has been submitted for approval:\n\n**Name:** ${plugin.name}\n**Owner:** ${plugin.owner}\n**URL:** ${plugin.url}\n\n${DiscordClientConfiguration.APPROVAL_INSTRUCTIONS}`,
            )
            .setColor(0x8560e9)
            .setThumbnail(await this.getPluginLogoUrl(plugin))
        const row: ActionRowBuilder<ButtonBuilder> = new ActionRowBuilder<ButtonBuilder>().addComponents(
            new ButtonBuilder().setCustomId(`approve:${plugin.id}`).setLabel("Approve").setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId(`reject:${plugin.id}`).setLabel("Reject").setStyle(ButtonStyle.Danger),
        )
        await channel.send({ embeds: [embed], components: [row] })
    }

    /**
     * @summary Get the plugin logo URL.
     * @description Get the plugin logo URL.
     * @param plugin The plugin.
     * @returns The plugin logo URL.
     */
    private static async getPluginLogoUrl(plugin: IPlugin): Promise<string> {
        const url: string = `https://raw.githubusercontent.com/${plugin.owner}/${plugin.name}/${plugin.branch}/public/logo.png`
        try {
            const response = await axios.head(url)
            return response.status === 200 ? url : DiscordClientConfiguration.DEFAULT_LOGO
        } catch {
            return DiscordClientConfiguration.DEFAULT_LOGO
        }
    }

    /**
     * @summary Handle the interaction.
     * @description Handle the interaction.
     * @param interaction The interaction.
     */
    private static async handleInteraction(interaction: Interaction): Promise<void> {
        if (!interaction.isButton()) return
        const [action, idPart] = interaction.customId.split(":")
        if (action !== "approve" && action !== "reject") return
        const pluginId: number = Number(idPart)
        if (Number.isNaN(pluginId)) return
        const approved: boolean = action === "approve"
        await PluginsService.updatePlugin(pluginId, { approved })
        await interaction.reply({ content: `Plugin ${approved ? "approved" : "rejected"}.` })
        if (interaction.message && "edit" in interaction.message) {
            await interaction.message.edit({ components: [] })
        }
    }
}

export { DiscordClient }
