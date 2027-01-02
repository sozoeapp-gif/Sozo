package app.sozo.availability

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.os.SystemClock
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

// No credentials or driver identifiers cross this bridge. The signed-in
// Firebase client handles token refresh and sends the authenticated RPC.
class AvailabilityModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("SozoAvailability")
    Events("heartbeat")
    Function("confirm") {
      val context = requireNotNull(appContext.reactContext)
      AvailabilityService.confirm(context.applicationContext) { sendEvent("heartbeat") }
    }
    Function("stop") { stop() }
    OnDestroy { stop() }
  }

  private fun stop() {
    AvailabilityService.stop(appContext.reactContext?.applicationContext)
  }
}

class AvailabilityService : Service() {
  companion object {
    private const val CHANNEL = "driver_availability"
    private const val LEASE_MS = 75_000L
    private const val PERIOD_MS = 20_000L
    @Volatile private var deadline = 0L
    @Volatile private var pulse: (() -> Unit)? = null

    // Start from a visible activity. Later confirmations only extend the deadline.
    fun confirm(context: Context, callback: () -> Unit) {
      if (pulse == null) {
        val intent = Intent(context, AvailabilityService::class.java)
        if (Build.VERSION.SDK_INT >= 26) context.startForegroundService(intent)
        else context.startService(intent)
      }
      deadline = SystemClock.elapsedRealtime() + LEASE_MS
      pulse = callback
    }

    fun stop(context: Context?) {
      if (pulse == null) return
      pulse = null
      context?.stopService(Intent(context, AvailabilityService::class.java))
    }
  }

  private val handler = Handler(Looper.getMainLooper())
  private val cpu by lazy {
    getSystemService(PowerManager::class.java)
      .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "Sozo:DriverAvailability")
      .apply { setReferenceCounted(false) }
  }

  override fun onBind(intent: Intent?) = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    val builder = if (Build.VERSION.SDK_INT >= 26) {
      getSystemService(NotificationManager::class.java).createNotificationChannel(
        NotificationChannel(CHANNEL, "Driver availability", NotificationManager.IMPORTANCE_LOW)
      )
      Notification.Builder(this, CHANNEL)
    } else {
      @Suppress("DEPRECATION")
      Notification.Builder(this)
    }
    val open = PendingIntent.getActivity(this, 0,
      packageManager.getLaunchIntentForPackage(packageName), PendingIntent.FLAG_IMMUTABLE)
    val notice = builder.setContentTitle("You’re online")
      .setContentText("Open Sozo Driver to go offline.")
      .setSmallIcon(R.drawable.sozo_available)
      .setContentIntent(open).setOngoing(true).setShowWhen(false)
      .setCategory(Notification.CATEGORY_SERVICE).build()
    startForeground(581, notice)
    handler.removeCallbacksAndMessages(null)
    schedule()
    return START_NOT_STICKY
  }

  // Android pauses UI timers when minimized. Use a native timer and a bounded
  // CPU lock so screen-off sleep doesn't skip the next renewal. Never wake the display.
  private fun schedule() {
    val remaining = deadline - SystemClock.elapsedRealtime()
    if (remaining <= 0 || pulse == null) {
      pulse = null
      stopSelf()
      return
    }
    cpu.acquire(remaining)
    handler.postDelayed({
      if (SystemClock.elapsedRealtime() < deadline) pulse?.invoke()
      schedule()
    }, minOf(PERIOD_MS, remaining))
  }

  override fun onDestroy() {
    handler.removeCallbacksAndMessages(null)
    pulse = null
    if (cpu.isHeld) cpu.release()
    super.onDestroy()
  }
}
