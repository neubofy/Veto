package com.neubofy.veto.workers

import android.app.NotificationManager
import android.content.Context
import android.content.pm.ServiceInfo
import android.os.Build
import android.service.notification.StatusBarNotification
import androidx.core.app.NotificationCompat
import androidx.work.CoroutineWorker
import androidx.work.ForegroundInfo
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import com.neubofy.veto.VetoApplication
import com.neubofy.veto.R
import com.neubofy.veto.commands.CommandHandler
import com.neubofy.veto.transports.InAppTransport
import com.neubofy.veto.transports.NotificationReplyTransport
import com.neubofy.veto.transports.SmsTransport
import com.neubofy.veto.utils.Notifications
import com.neubofy.veto.utils.log
import kotlin.random.Random

class CommandExecutionWorker(
    context: Context,
    parameters: WorkerParameters,
) : CoroutineWorker(context, parameters) {

    companion object {
        // Required
        const val KEY_COMMAND = "KEY_COMMAND"
        const val KEY_TRANSPORT_TYPE = "KEY_TRANSPORT_TYPE"
        const val KEY_DESTINATION = "KEY_DESTINATION"

        // Command-specific
        const val KEY_SMS_SUBSCRIPTION_ID = "KEY_SMS_SUBSCRIPTION_ID"
        const val KEY_NOTIF_KEY = "KEY_NOTIF_KEY"

        // Transport types
        const val TRANS_SMS = "TRANS_SMS"
        const val TRANS_NOTIFICATION_REPLY = "TRANS_NOTIFICATION_REPLY"
        const val TRANS_INAPP = "TRANS_INAPP"
        const val TRANS_NEXTJS_SERVER = "TRANS_NEXTJS_SERVER"

        private val TAG = CommandExecutionWorker::class.simpleName
    }

    private val notificationManager = context.getSystemService(NotificationManager::class.java)

    override suspend fun doWork(): Result {
        // required by all transports
        val command = inputData.getString(KEY_COMMAND) ?: return Result.failure()
        val transportType = inputData.getString(KEY_TRANSPORT_TYPE) ?: return Result.failure()
        val destination = inputData.getString(KEY_DESTINATION) ?: "Unknown destination"

        applicationContext.log()
            .i(
                TAG,
                "Starting worker $id for transport=$transportType, destination=$destination"
            )

        val commandHandler = createCommandHandler(transportType, destination)
            ?: return Result.failure()

        val foregroundInfo = createForegroundInfo(command, destination)
        try {
            setForeground(foregroundInfo)
        } catch (e: Exception) {
            applicationContext.log().w(TAG, "Cannot start as foreground: ${e.message}")
            // Continue executing, and try work in background
        }

        try {
            commandHandler.execute(applicationContext, command)
        } catch (e: Exception) {
            val encRepo = com.neubofy.veto.data.EncryptedSettingsRepository.getInstance(applicationContext)
            val isCloudEnabled = encRepo.isTransportEnabled("cloud")
            val knownKeywords = com.neubofy.veto.commands.availableCommands(applicationContext).map { it.keyword.lowercase() }.toSet()
            val baseCmdName = command.trim().split(Regex("\\s+")).let { parts ->
                val second = parts.getOrNull(1)?.lowercase()
                val third = parts.getOrNull(2)?.lowercase()
                when {
                    second != null && second in knownKeywords -> second
                    third != null && third in knownKeywords -> third
                    else -> "command"
                }
            }

            if (e is kotlinx.coroutines.CancellationException) {
                applicationContext.log().w(TAG, "Worker $id was cancelled/interrupted")
                if (isCloudEnabled) {
                    val transport = com.neubofy.veto.transports.NextJsServerTransport(applicationContext)
                    transport.send(applicationContext, "Command execution interrupted or cancelled by user.", baseCmdName)
                }
                throw e
            } else {
                applicationContext.log().e(TAG, "Worker $id failed with exception: ${e.message}")
                if (isCloudEnabled) {
                    val transport = com.neubofy.veto.transports.NextJsServerTransport(applicationContext)
                    transport.send(applicationContext, "Command execution failed: ${e.message}", baseCmdName)
                }
                return Result.failure()
            }
        }

        applicationContext.log().i(TAG, "Finishing worker $id")
        return Result.success()
    }

    fun createCommandHandler(
        transportType: String,
        destination: String
    ): CommandHandler<*>? {
        // not required by all transports
        val subscriptionId = inputData.getInt(KEY_SMS_SUBSCRIPTION_ID, -1)
        val notificationKey = inputData.getString(KEY_NOTIF_KEY) ?: ""

        val commandHandler: CommandHandler<*> = when (transportType) {
            TRANS_SMS -> {
                val transport = SmsTransport(applicationContext, destination, subscriptionId)
                CommandHandler<String>(transport, true)
            }

            TRANS_NOTIFICATION_REPLY -> {
                val app = applicationContext as VetoApplication
                var cached = app.latestStatusBarNotification
                if (cached?.packageName != destination || cached?.key != notificationKey) {
                    val activeNotifs = com.neubofy.veto.services.NotificationListenService.instance?.activeNotifications
                    cached = if (notificationKey.isNotBlank()) activeNotifs?.firstOrNull { it.key == notificationKey } else null
                }

                if (cached == null) {
                    applicationContext.log().e(
                        TAG,
                        "Could not resolve StatusBarNotification for destination=$destination, key=$notificationKey"
                    )
                    return null
                }
                val transport = NotificationReplyTransport(applicationContext, cached)
                CommandHandler<StatusBarNotification?>(transport, true)
            }

            TRANS_INAPP -> {
                val transport = InAppTransport(applicationContext)
                CommandHandler<Unit>(transport, false)
            }

            TRANS_NEXTJS_SERVER -> {
                val transport = com.neubofy.veto.transports.NextJsServerTransport(applicationContext)
                CommandHandler<Unit>(transport, false)
            }

            else -> {
                applicationContext.log().e(TAG, "Invalid transport: $transportType")
                return null
            }
        }

        return commandHandler
    }

    private fun createForegroundInfo(command: String, destination: String): ForegroundInfo {
        val intent = WorkManager.getInstance(applicationContext).createCancelPendingIntent(id)

        val title = applicationContext.getString(R.string.executing_title)
        val safeCmd = command.trim().split(Regex("\\s+")).firstOrNull() ?: "veto"
        val text = applicationContext.getString(R.string.executing_text, safeCmd, destination)
        val cancel = applicationContext.getString(android.R.string.cancel)

        val notification = NotificationCompat
            .Builder(applicationContext, Notifications.CHANNEL_EXECUTION_SERVICE.toString())
            .setTicker(title)
            .setContentTitle(title)
            .setContentText(text)
            .setOngoing(true)
            .setSmallIcon(R.drawable.ic_notifications)
            .build()

        val notificationId = 100_000 + Random.nextInt(100_000)

        val type = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION
        } else {
            0
        }
        return ForegroundInfo(notificationId, notification, type)
    }
}
