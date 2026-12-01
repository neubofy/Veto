package com.neubofy.veto.receiver

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.provider.Telephony
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.workDataOf
import com.neubofy.veto.data.Settings
import com.neubofy.veto.data.SettingsRepository
import com.neubofy.veto.utils.CommandRateLimiter
import com.neubofy.veto.utils.log
import com.neubofy.veto.workers.CommandExecutionWorker

class SmsReceiver : BroadcastReceiver() {

    companion object {
        private val TAG = SmsReceiver::class.simpleName
    }

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Telephony.Sms.Intents.SMS_RECEIVED_ACTION) {
            return
        }

        val messages = Telephony.Sms.Intents.getMessagesFromIntent(intent)
        if (messages.isNullOrEmpty()) {
            return
        }

        val subscriptionId = intent.getIntExtra("subscription", -1)

        // Concatenate multipart SMS PDUs grouped by sender
        val groupedBySender = LinkedHashMap<String, StringBuilder>()
        for (sms in messages) {
            val sender = sms.originatingAddress
            val body = sms.messageBody
            if (sender.isNullOrBlank() || body.isNullOrBlank()) continue
            groupedBySender.getOrPut(sender) { StringBuilder() }.append(body)
        }

        if (groupedBySender.isEmpty()) {
            return
        }

        val settings = SettingsRepository.getInstance(context)
        val vetoTriggerWord = (settings.get(Settings.SET_Veto_COMMAND) as String).trim()
        if (vetoTriggerWord.isEmpty()) return

        for ((phoneNumber, bodyBuilder) in groupedBySender) {
            val msg = bodyBuilder.toString().trim()
            if (!msg.startsWith(vetoTriggerWord, ignoreCase = true)) {
                continue
            }

            val decision = CommandRateLimiter.tryAcquire("sms:$phoneNumber")
            if (!decision.allowed) {
                context.log().w(TAG, "Dropped SMS command from $phoneNumber: ${decision.reason}")
                continue
            }

            val inputData = workDataOf(
                CommandExecutionWorker.KEY_COMMAND to msg,
                CommandExecutionWorker.KEY_TRANSPORT_TYPE to CommandExecutionWorker.TRANS_SMS,
                CommandExecutionWorker.KEY_DESTINATION to phoneNumber,
                CommandExecutionWorker.KEY_SMS_SUBSCRIPTION_ID to subscriptionId,
            )
            val workRequest = OneTimeWorkRequestBuilder<CommandExecutionWorker>()
                .setInputData(inputData)
                .build()
            WorkManager.getInstance(context).enqueue(workRequest)
        }
    }
}
