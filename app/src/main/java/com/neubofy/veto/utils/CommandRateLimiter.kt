package com.neubofy.veto.utils

import java.util.ArrayDeque

/**
 * In-memory sliding-window rate limiter and failed-PIN lockout guard for incoming commands
 * across SMS, Notification Reply, and FCM transports.
 */
object CommandRateLimiter {
    private const val SOURCE_WINDOW_MS = 60_000L
    private const val MAX_COMMANDS_PER_SOURCE_PER_WINDOW = 5

    private const val GLOBAL_WINDOW_MS = 60_000L
    private const val MAX_GLOBAL_COMMANDS_PER_WINDOW = 12

    private const val PIN_FAIL_WINDOW_MS = 10 * 60_000L
    private const val MAX_FAILED_PIN_ATTEMPTS = 5
    private const val PIN_LOCKOUT_DURATION_MS = 15 * 60_000L

    private val lock = Any()
    private val sourceTimestamps = mutableMapOf<String, ArrayDeque<Long>>()
    private val globalTimestamps = ArrayDeque<Long>()
    private val failedPinTimestamps = mutableMapOf<String, ArrayDeque<Long>>()
    private val lockedOutUntil = mutableMapOf<String, Long>()

    data class Decision(val allowed: Boolean, val reason: String? = null)

    /**
     * Checks whether a command from [sourceKey] (e.g. "sms:+1234", "notif:com.whatsapp", "fcm:uid")
     * should be accepted or dropped.
     */
    fun tryAcquire(sourceKey: String, now: Long = System.currentTimeMillis()): Decision {
        synchronized(lock) {
            val normalizedKey = sourceKey.trim().lowercase().ifEmpty { "unknown" }

            // 1. Check failed-PIN lockout
            val lockUntil = lockedOutUntil[normalizedKey]
            if (lockUntil != null) {
                if (now < lockUntil) {
                    val remainingSec = ((lockUntil - now) / 1000L).coerceAtLeast(1L)
                    return Decision(false, "Source locked out due to repeated failed auth (${remainingSec}s remaining)")
                } else {
                    lockedOutUntil.remove(normalizedKey)
                }
            }

            // 2. Global burst cap
            prune(globalTimestamps, now - GLOBAL_WINDOW_MS)
            if (globalTimestamps.size >= MAX_GLOBAL_COMMANDS_PER_WINDOW) {
                return Decision(false, "Global command rate limit reached ($MAX_GLOBAL_COMMANDS_PER_WINDOW/min)")
            }

            // 3. Per-source sliding window
            val queue = sourceTimestamps.getOrPut(normalizedKey) { ArrayDeque() }
            prune(queue, now - SOURCE_WINDOW_MS)
            if (queue.size >= MAX_COMMANDS_PER_SOURCE_PER_WINDOW) {
                return Decision(false, "Per-source rate limit reached ($MAX_COMMANDS_PER_SOURCE_PER_WINDOW/min)")
            }

            queue.addLast(now)
            globalTimestamps.addLast(now)

            // Periodic map cleanup to avoid unbounded memory growth
            if (sourceTimestamps.size > 200) {
                sourceTimestamps.entries.removeAll { (_, q) ->
                    prune(q, now - SOURCE_WINDOW_MS)
                    q.isEmpty()
                }
            }
            return Decision(true)
        }
    }

    /**
     * Records a failed authentication / PIN attempt for [sourceKey].
     * Returns true if this attempt triggered a lockout.
     */
    fun recordAuthFailure(sourceKey: String, now: Long = System.currentTimeMillis()): Boolean {
        synchronized(lock) {
            val normalizedKey = sourceKey.trim().lowercase().ifEmpty { "unknown" }
            val failures = failedPinTimestamps.getOrPut(normalizedKey) { ArrayDeque() }
            prune(failures, now - PIN_FAIL_WINDOW_MS)
            failures.addLast(now)
            if (failures.size >= MAX_FAILED_PIN_ATTEMPTS) {
                lockedOutUntil[normalizedKey] = now + PIN_LOCKOUT_DURATION_MS
                failures.clear()
                return true
            }
            return false
        }
    }

    /**
     * Clears failed auth tracking after a valid authenticated command.
     */
    fun recordAuthSuccess(sourceKey: String) {
        synchronized(lock) {
            val normalizedKey = sourceKey.trim().lowercase().ifEmpty { "unknown" }
            failedPinTimestamps.remove(normalizedKey)
            lockedOutUntil.remove(normalizedKey)
        }
    }

    private fun prune(queue: ArrayDeque<Long>, cutoff: Long) {
        while (queue.isNotEmpty() && queue.first() < cutoff) {
            queue.removeFirst()
        }
    }
}
