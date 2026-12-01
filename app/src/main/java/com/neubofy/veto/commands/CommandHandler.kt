package com.neubofy.veto.commands

import android.content.Context
import com.neubofy.veto.R
import com.neubofy.veto.data.EncryptedSettingsRepository
import com.neubofy.veto.data.Settings
import com.neubofy.veto.data.SettingsRepository
import com.neubofy.veto.transports.Transport
import com.neubofy.veto.utils.Notifications
import com.neubofy.veto.utils.log
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.job


// Order matters for the home screen
fun availableCommands(context: Context): List<Command> {
    val commands = mutableListOf(
        CameraCommand(context),
        FlashCommand(context),
        GpsCommand(context),
        // HelpCommand(context),
        LocateCommand(context),
        LockCommand(context),
        NoDisturbCommand(context),
        RingCommand(context),
        RingerModeCommand(context),
        StatsCommand(context),
        TheftCommand(context),

        AudioCommand(context),
        VideoCommand(context),
    )
    commands.add(HelpCommand(commands, context))
    return commands
}

/**
 * CommandHandler is the entry point for taking a string,
 * mapping it to a Command, and executing the command.
 *
 * Access control is done internally, after parsing the command.
 */
class CommandHandler<T>
@JvmOverloads constructor(
    private val transport: Transport<T>,
    private val showUsageNotification: Boolean = true,
) {

    /**
     * Parses and executes a command of the form "triggerWord command options", e.g. "veto locate cell"
     */
    @JvmOverloads
    suspend fun execute(
        context: Context,
        rawCommand: String,
        onHandlingStarted: () -> Unit = {},
    ) {
        val settings = SettingsRepository.getInstance(context)
        val vetoTriggerWord = settings.get(Settings.SET_Veto_COMMAND) as String

        val encSettings = EncryptedSettingsRepository.getInstance(context)
        val expectedPin = encSettings.getVetoPin()

        val cmds = availableCommands(context)
        val parser =
            CommandParser(vetoTriggerWord, expectedPin, HelpCommand(cmds, context), cmds)
        val parsed = parser.parse(rawCommand)

        when (parsed) {
            is ParserResult.Success -> {
                context.log().d(TAG, "Executing command: ${parsed.command.keyword}")
                val rateKey = when (transport) {
                    is com.neubofy.veto.transports.SmsTransport -> "sms:${transport.getDestinationString()}"
                    is com.neubofy.veto.transports.NotificationReplyTransport -> "notif:${transport.getDestinationString()}"
                    else -> "other:${transport.getDestinationString()}"
                }
                if (!transport.isAllowed(parsed)) {
                    val lockedOut = com.neubofy.veto.utils.CommandRateLimiter.recordAuthFailure(rateKey)
                    if (lockedOut) {
                        context.log().w(TAG, "Rate limiter locked out $rateKey due to repeated failed auth attempts.")
                    }
                    context.log().e(TAG, "Aborting, the transport denied the access.")
                    return
                }
                com.neubofy.veto.utils.CommandRateLimiter.recordAuthSuccess(rateKey)
                if (showUsageNotification) {
                    val sanitizedCmd = buildString {
                        append(parsed.triggerWord)
                        if (parsed.pin != null) append(" ****")
                        append(" ").append(parsed.command.keyword)
                        if (parsed.args.isNotEmpty()) append(" ").append(parsed.args.joinToString(" "))
                    }
                    showUsageNotification(context, sanitizedCmd)
                }

                // Only call this if we are actually handling the command, and not aborting.
                onHandlingStarted()

                // Register onStopped handler
                currentCoroutineContext().job.invokeOnCompletion {
                    parsed.command.onExecuteStopped()
                    transport.closeChannel()
                }
                
                // Auto-cancel theft mode if a different command arrives
                if (settings.get(Settings.SET_THEFT_MODE_ACTIVE) as Boolean && parsed.command.keyword != "theft") {
                    context.log().i(TAG, "Auto-canceling theft mode because a new command (${parsed.command.keyword}) was received.")
                    val theftCmd = TheftCommand(context)
                    theftCmd.executeInternal(listOf("end"), com.neubofy.veto.transports.InAppTransport(context))
                }

                parsed.command.execute(parsed.args, transport)
                // Cleanup should be run by the handler above
            }

            is ParserResult.Empty -> {
                context.log().w(TAG, "Cannot handle: args is empty.")
            }

            is ParserResult.TriggerWordMismatch -> {
                context.log().w(
                    TAG,
                    "Not handling: '${parsed.actual}' does not match trigger word '${parsed.expected}'"
                )
            }

            is ParserResult.InvalidPin -> {
                val rateKey = when (transport) {
                    is com.neubofy.veto.transports.SmsTransport -> "sms:${transport.getDestinationString()}"
                    is com.neubofy.veto.transports.NotificationReplyTransport -> "notif:${transport.getDestinationString()}"
                    else -> "other:${transport.getDestinationString()}"
                }
                val lockedOut = com.neubofy.veto.utils.CommandRateLimiter.recordAuthFailure(rateKey)
                if (lockedOut) {
                    context.log().w(TAG, "Rate limiter locked out $rateKey after repeated invalid PIN attempts.")
                } else {
                    context.log().w(TAG, "Rejected command '${parsed.attemptedCommand}' due to invalid PIN.")
                }
            }

            is ParserResult.UnknownCommand -> {
                context.log().w(TAG, "No matching command found.")
            }
        }
    }

    private fun showUsageNotification(context: Context, rawCommand: String) {
        val source = transport.getDestinationString()
        Notifications.notify(
            context,
            context.getString(R.string.usage_notification_title),
            context.getString(R.string.usage_notification_text_source, rawCommand, source),
            Notifications.CHANNEL_USAGE
        )
    }

    companion object {
        val TAG = CommandHandler::class.simpleName
    }
}
