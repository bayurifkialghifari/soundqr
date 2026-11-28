package com.karuhundeveloper.soundqr;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.provider.Settings;
import android.util.Log;

/**
 * Opens the system screen where the user can lift per-app battery limits.
 * Every Android OEM keeps its own switches (Samsung, Xiaomi, Pixel, ...), and
 * only the AOSP Doze whitelist is readable through public APIs, so the app
 * sends the user to the app's own battery page instead of guessing.
 */
public final class BatteryAccess {

    private static final String TAG = "SoundQR";

    private BatteryAccess() {}

    public static boolean openSettings(Context context) {
        String packageName = context.getPackageName();

        Intent details = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
        details.setData(Uri.parse("package:" + packageName));
        details.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            context.startActivity(details);
            return true;
        } catch (Exception error) {
            Log.d(TAG, "Cannot open app details", error);
        }

        Intent list = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
        list.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            context.startActivity(list);
            return true;
        } catch (Exception error) {
            Log.d(TAG, "Cannot open battery settings", error);
            return false;
        }
    }
}
