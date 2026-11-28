package com.karuhundeveloper.soundqr;

import android.app.AppOpsManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.util.Log;
import java.lang.reflect.Method;
import java.util.Locale;

/**
 * Reads the OEM battery switches that live outside the AOSP Doze whitelist.
 * MIUI/HyperOS keeps its own "Battery saver" and "Autostart" app ops, so a
 * package can be Doze-exempt and still be frozen in the background.
 */
public final class MiuiOps {

    private static final String TAG = "SoundQR";

    private static final int OP_AUTOSTART = 10008;
    private static final int OP_BATTERY_SAVER = 10020;
    private static final int OP_BACKGROUND_RUN = 10021;

    private MiuiOps() {}

    public static boolean isMiui() {
        String manufacturer = Build.MANUFACTURER == null
            ? ""
            : Build.MANUFACTURER.toLowerCase(Locale.ROOT);
        String brand = Build.BRAND == null ? "" : Build.BRAND.toLowerCase(Locale.ROOT);
        return (
            manufacturer.contains("xiaomi") ||
            brand.contains("xiaomi") ||
            brand.contains("redmi") ||
            brand.contains("poco") ||
            !getProperty("ro.miui.ui.version.name").isEmpty()
        );
    }

    public static String oemLabel() {
        if (isMiui()) return "MIUI";
        String manufacturer = Build.MANUFACTURER == null ? "" : Build.MANUFACTURER.trim();
        return manufacturer.isEmpty() ? "Android" : manufacturer;
    }

    /** True when background is allowed, false when the OEM blocks it, null when unknown. */
    public static Boolean backgroundUnrestricted(Context context) {
        if (!isMiui()) return Boolean.TRUE;
        Boolean saver = opAllowed(context, OP_BATTERY_SAVER);
        Boolean run = opAllowed(context, OP_BACKGROUND_RUN);
        if (Boolean.FALSE.equals(saver) || Boolean.FALSE.equals(run)) return Boolean.FALSE;
        if (Boolean.TRUE.equals(saver) && Boolean.TRUE.equals(run)) return Boolean.TRUE;
        return null;
    }

    /** True when autostart is allowed, false when blocked, null when unknown. */
    public static Boolean autostartAllowed(Context context) {
        if (!isMiui()) return Boolean.TRUE;
        return opAllowed(context, OP_AUTOSTART);
    }

    private static Boolean opAllowed(Context context, int op) {
        try {
            AppOpsManager manager = (AppOpsManager) context.getSystemService(Context.APP_OPS_SERVICE);
            if (manager == null) return null;

            Method check = AppOpsManager.class.getMethod(
                "checkOpNoThrow",
                int.class,
                int.class,
                String.class
            );
            Object value = check.invoke(
                manager,
                op,
                context.getApplicationInfo().uid,
                context.getPackageName()
            );
            if (!(value instanceof Integer)) return null;

            int mode = (Integer) value;
            if (mode == AppOpsManager.MODE_ALLOWED) return Boolean.TRUE;
            if (mode == AppOpsManager.MODE_IGNORED || mode == AppOpsManager.MODE_ERRORED) {
                return Boolean.FALSE;
            }
            return null;
        } catch (Exception error) {
            Log.d(TAG, "MIUI op " + op + " not readable", error);
            return null;
        }
    }

    /** Opens the OEM "Battery saver" screen for this package. */
    public static boolean openBatterySettings(Context context) {
        String packageName = context.getPackageName();

        Intent powerKeeper = new Intent();
        powerKeeper.setComponent(
            new ComponentName(
                "com.miui.powerkeeper",
                "com.miui.powerkeeper.ui.HiddenAppsConfigActivity"
            )
        );
        powerKeeper.putExtra("package_name", packageName);
        powerKeeper.putExtra("package_label", appLabel(context));
        if (start(context, powerKeeper)) return true;

        Intent editor = new Intent("miui.intent.action.APP_PERM_EDITOR");
        editor.putExtra("extra_pkgname", packageName);
        if (start(context, editor)) return true;

        Intent details = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
        details.setData(Uri.parse("package:" + packageName));
        return start(context, details);
    }

    /** Opens the OEM autostart manager, falling back to the battery screen. */
    public static boolean openAutostartSettings(Context context) {
        Intent autostart = new Intent();
        autostart.setComponent(
            new ComponentName(
                "com.miui.securitycenter",
                "com.miui.permcenter.autostart.AutoStartManagementActivity"
            )
        );
        if (start(context, autostart)) return true;
        return openBatterySettings(context);
    }

    private static boolean start(Context context, Intent intent) {
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            ResolveInfo resolved = context
                .getPackageManager()
                .resolveActivity(intent, PackageManager.MATCH_DEFAULT_ONLY);
            if (resolved == null) return false;
            context.startActivity(intent);
            return true;
        } catch (Exception error) {
            Log.d(TAG, "Cannot open " + intent, error);
            return false;
        }
    }

    private static String appLabel(Context context) {
        try {
            PackageManager manager = context.getPackageManager();
            return manager.getApplicationLabel(context.getApplicationInfo()).toString();
        } catch (Exception ignored) {
            return "SoundQR";
        }
    }

    private static String getProperty(String key) {
        try {
            Class<?> systemProperties = Class.forName("android.os.SystemProperties");
            Method get = systemProperties.getMethod("get", String.class);
            Object value = get.invoke(null, key);
            return value == null ? "" : value.toString();
        } catch (Exception ignored) {
            return "";
        }
    }
}
