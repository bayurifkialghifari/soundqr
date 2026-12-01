package com.karuhundeveloper.soundqr;

import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;
import android.os.Handler;
import android.os.Looper;
import android.service.notification.NotificationListenerService;
import android.util.Log;
import androidx.core.app.NotificationManagerCompat;

/**
 * Keeps the notification listener bound.
 *
 * OEM builds (MIUI, ZUI) unbind or kill the listener when the app is swiped
 * away or idle for a while. {@code requestRebind()} alone is often ignored
 * there, while flipping the access switch in Settings always works. This class
 * does the same thing programmatically: disable the component, enable it again,
 * then ask for a rebind.
 */
public final class ListenerGuard {

    private static final String TAG = "SoundQR";
    private static final long CHECK_INTERVAL_MS = 15 * 60 * 1000L;
    private static final long RESTART_THROTTLE_MS = 20 * 1000L;
    private static final long REENABLE_DELAY_MS = 250L;
    private static final int JOB_ID = 0x5347;

    private static long lastRestartAt = 0;

    private ListenerGuard() {}

    private static ComponentName component(Context context) {
        return new ComponentName(context, SoundQrNotificationListener.class);
    }

    /** The user granted notification access to this app. */
    public static boolean accessGranted(Context context) {
        try {
            return NotificationManagerCompat.getEnabledListenerPackages(context).contains(
                context.getPackageName()
            );
        } catch (Exception error) {
            Log.w(TAG, "Cannot read notification access", error);
            return false;
        }
    }

    /**
     * Re-enable the component. Also called at startup so a crash in the middle
     * of {@link #restart(Context)} cannot leave the listener off forever.
     */
    public static void ensureComponentEnabled(Context context) {
        try {
            context.getPackageManager().setComponentEnabledSetting(
                component(context),
                PackageManager.COMPONENT_ENABLED_STATE_ENABLED,
                PackageManager.DONT_KILL_APP
            );
        } catch (Exception error) {
            Log.w(TAG, "Cannot enable listener component", error);
        }
    }

    public static void requestRebind(Context context) {
        try {
            NotificationListenerService.requestRebind(component(context));
            Log.i(TAG, "Requested listener rebind");
        } catch (Exception error) {
            Log.w(TAG, "Cannot request listener rebind", error);
        }
    }

    /** @return true when a component toggle was scheduled. */
    public static boolean restart(Context context) {
        if (!accessGranted(context)) return false;

        synchronized (ListenerGuard.class) {
            long now = System.currentTimeMillis();
            if (now - lastRestartAt < RESTART_THROTTLE_MS) return false;
            lastRestartAt = now;
        }

        PackageManager manager = context.getPackageManager();
        ComponentName name = component(context);
        try {
            manager.setComponentEnabledSetting(
                name,
                PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                PackageManager.DONT_KILL_APP
            );
        } catch (Exception error) {
            Log.w(TAG, "Cannot disable listener component", error);
            ensureComponentEnabled(context);
            return false;
        }

        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            ensureComponentEnabled(context);
            requestRebind(context);
            Log.i(TAG, "Listener component restarted");
        }, REENABLE_DELAY_MS);
        return true;
    }

    /** Restart the listener only when access is granted but the service is dead. */
    public static void ensure(Context context) {
        if (!accessGranted(context)) return;
        if (SoundQrNotificationListener.isConnected()) return;
        restart(context);
    }

    /** Periodic watchdog so a killed listener comes back without opening the app. */
    public static void schedule(Context context) {
        try {
            JobScheduler scheduler = (JobScheduler) context.getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (scheduler == null) return;
            if (scheduler.getPendingJob(JOB_ID) != null) return;

            JobInfo job = new JobInfo.Builder(JOB_ID, new ComponentName(context, ListenerGuardJob.class))
                .setPersisted(true)
                .setPeriodic(CHECK_INTERVAL_MS)
                .build();
            scheduler.schedule(job);
        } catch (Exception error) {
            Log.w(TAG, "Cannot schedule listener watchdog", error);
        }
    }
}
