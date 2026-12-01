package com.neubofy.veto.services

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.IBinder
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import com.neubofy.veto.R
import com.neubofy.veto.data.Settings
import com.neubofy.veto.data.SettingsRepository
import com.neubofy.veto.utils.DisturbThief
import com.neubofy.veto.utils.TheftEventListener
import com.neubofy.veto.utils.TheftSensorManager
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class TheftModeService : Service(), TheftEventListener {

    private lateinit var sensorManager: TheftSensorManager
    private lateinit var disturbThief: DisturbThief
    private lateinit var settings: SettingsRepository

    private var lastLocateTime = 0L
    private var isUnlockReceiverRegistered = false

    private val unlockReceiver = object : android.content.BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action == Intent.ACTION_USER_PRESENT) {
                Log.i("TheftModeService", "Device unlocked (ACTION_USER_PRESENT). Ending theft mode.")
                settings.set(Settings.SET_THEFT_MODE_ACTIVE, false)
                settings.set(Settings.SET_THEFT_MODE_CONFIRMED, false)
                try {
                    val alarmManager = getSystemService(Context.ALARM_SERVICE) as android.app.AlarmManager
                    val alarmIntent = Intent(this@TheftModeService, com.neubofy.veto.receiver.TheftConfirmedReceiver::class.java)
                    val pendingIntent = android.app.PendingIntent.getBroadcast(
                        this@TheftModeService, 0, alarmIntent,
                        android.app.PendingIntent.FLAG_UPDATE_CURRENT or android.app.PendingIntent.FLAG_IMMUTABLE
                    )
                    alarmManager.cancel(pendingIntent)
                } catch (_: Exception) {}
                try {
                    val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                    nm.cancel(701)
                } catch (_: Exception) {}
                RingerService.stopRinging(this@TheftModeService)
                sendBroadcast(Intent("com.neubofy.veto.ACTION_FINISH_LOCK_SCREEN").setPackage(packageName))
                stopSelf()
            }
        }
    }

    companion object {
        private const val CHANNEL_ID = "veto_theft_service"
        private const val NOTIFICATION_ID = 702
        private const val WORK_LOCATE_NAME = "veto_theft_locate_worker"
        
        const val ACTION_GOOD_EVENT = "ACTION_GOOD_EVENT"
    }

    override fun onCreate() {
        super.onCreate()
        
        settings = SettingsRepository.getInstance(this)
        disturbThief = DisturbThief(this)
        sensorManager = TheftSensorManager(this, this)
        
        createNotificationChannel()
        val notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("Theft Protection Active")
            .setContentText("Monitoring device state...")
            .setSmallIcon(R.drawable.ic_security)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setOngoing(true)
            .build()
            
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            androidx.core.app.ServiceCompat.startForeground(
                this,
                NOTIFICATION_ID,
                notification,
                android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
            )
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }
        
        sensorManager.register()
        try {
            androidx.core.content.ContextCompat.registerReceiver(
                this,
                unlockReceiver,
                android.content.IntentFilter(Intent.ACTION_USER_PRESENT),
                androidx.core.content.ContextCompat.RECEIVER_EXPORTED
            )
            isUnlockReceiverRegistered = true
        } catch (_: Exception) {}
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_GOOD_EVENT) {
            val type = intent.getStringExtra("type") ?: "unknown"
            onGoodEvent(type)
        } else if (intent?.action == "ACTION_BAD_EVENT_WRONG_PASS") {
            onBadEvent("wrong_password")
        } else if (intent?.action == "ACTION_BAD_EVENT_WRONG_PASS_LIMIT") {
            onBadEvent("wrong_password_limit")
        } else if (intent?.action == "ACTION_BAD_EVENT_RE_TRIGGER") {
            onBadEvent("re_trigger")
        }
        
        // If theft mode was disabled while we were starting up
        if (!(settings.get(Settings.SET_THEFT_MODE_ACTIVE) as Boolean)) {
            stopSelf()
        }
        
        return START_STICKY
    }

    override fun onBind(intent: Intent?): IBinder? {
        return null
    }

    override fun onDestroy() {
        super.onDestroy()
        if (isUnlockReceiverRegistered) {
            try { unregisterReceiver(unlockReceiver) } catch (_: Exception) {}
            isUnlockReceiverRegistered = false
        }
        sensorManager.unregister()
        disturbThief.stop()
        
        // Cancel the background location worker when theft mode stops
        WorkManager.getInstance(this).cancelUniqueWork(WORK_LOCATE_NAME)
    }

    override fun onBadEvent(type: String) {
        Log.d("TheftModeService", "Bad event detected: $type")
        
        if (!(settings.get(Settings.SET_THEFT_MODE_ACTIVE) as Boolean)) {
            stopSelf()
            return
        }
        
        val ringtoneUri = settings.get(Settings.SET_RINGER_TONE) as String
        disturbThief.start(ringtoneUri)

        // Intelligent Locate (Background Worker)
        val locateWork = PeriodicWorkRequestBuilder<com.neubofy.veto.workers.TheftLocateWorker>(
            15, java.util.concurrent.TimeUnit.MINUTES
        ).build()
        
        WorkManager.getInstance(this).enqueueUniquePeriodicWork(
            WORK_LOCATE_NAME,
            ExistingPeriodicWorkPolicy.KEEP,
            locateWork
        )
    }

    override fun onGoodEvent(type: String) {
        Log.d("TheftModeService", "Good event detected: $type")
        disturbThief.stop()
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Theft Service",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Runs the theft protection sensors"
            }
            val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            manager.createNotificationChannel(channel)
        }
    }
}
