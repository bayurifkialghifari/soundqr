package com.karuhundeveloper.soundqr;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;

/**
 * Brings the listener back after a reboot or an app update. Both events leave
 * the service unbound on many OEM builds until something asks for a rebind.
 */
public class ListenerBootReceiver extends BroadcastReceiver {

    private static final String TAG = "SoundQR";
    private static final long BOOT_SETTLE_MS = 8000L;

    @Override
    public void onReceive(Context context, Intent intent) {
        final Context app = context.getApplicationContext();
        ListenerGuard.ensureComponentEnabled(app);
        ListenerGuard.schedule(app);

        String action = intent == null ? "" : intent.getAction();
        if (!Intent.ACTION_BOOT_COMPLETED.equals(action)) {
            ListenerGuard.ensure(app);
            return;
        }

        // Android binds notification listeners a few seconds after boot, so
        // wait before deciding that the service is missing.
        final PendingResult pending = goAsync();
        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            try {
                ListenerGuard.ensure(app);
            } catch (Exception error) {
                Log.w(TAG, "Boot listener check failed", error);
            } finally {
                pending.finish();
            }
        }, BOOT_SETTLE_MS);
    }
}
