package com.karuhundeveloper.soundqr;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.provider.OpenableColumns;
import android.provider.Settings;
import android.util.Base64;
import android.util.LruCache;
import android.view.Window;
import android.view.WindowManager;
import androidx.activity.result.ActivityResult;
import androidx.core.app.ActivityCompat;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStreamWriter;
import java.io.Writer;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.json.JSONObject;

@CapacitorPlugin(name = "SoundQrNative")
public class SoundQrNativePlugin extends Plugin {

    private static final String CONFIG_FILE = "soundqr-config.json";
    private static final String TEMPLATES_FILE = "soundqr-templates.json";

    private final LruCache<String, String> appIconCache = new LruCache<>(160);

    @PluginMethod
    public void getStatus(PluginCall call) {
        Context context = getContext();
        String packageName = context.getPackageName();

        JSObject result = new JSObject();
        result.put(
            "listenerEnabled",
            NotificationManagerCompat.getEnabledListenerPackages(context).contains(packageName)
        );
        result.put("serviceConnected", SoundQrNotificationListener.isConnected());

        PowerManager power = (PowerManager) context.getSystemService(Context.POWER_SERVICE);
        boolean batteryExempt = power != null && power.isIgnoringBatteryOptimizations(packageName);

        // Only the AOSP Doze whitelist is readable through public APIs. OEM
        // battery switches (Samsung, Xiaomi, Pixel, ...) stay the user's call.
        result.put("batteryExempt", batteryExempt);
        result.put("batteryOptimized", batteryExempt);
        result.put("notificationsEnabled", NotificationManagerCompat.from(context).areNotificationsEnabled());
        result.put("platform", "android");
        call.resolve(result);
    }

    @PluginMethod
    public void openBatterySettings(PluginCall call) {
        if (BatteryAccess.openSettings(getContext())) {
            call.resolve();
            return;
        }
        call.reject("Tidak bisa membuka setelan baterai.");
    }

    @PluginMethod
    public void rebindListener(PluginCall call) {
        Context context = getContext();
        // Toggle the component like the Settings switch does: requestRebind()
        // alone is ignored by several OEM builds.
        boolean restarted = ListenerGuard.restart(context);
        if (!restarted) ListenerGuard.requestRebind(context);
        resolveListenerState(call, System.currentTimeMillis());
    }

    /** The rebind is asynchronous, so give the system a moment before answering. */
    private void resolveListenerState(PluginCall call, long startedAt) {
        boolean connected = SoundQrNotificationListener.isConnected();
        if (!connected && System.currentTimeMillis() - startedAt < 2500) {
            new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(
                () -> resolveListenerState(call, startedAt),
                250
            );
            return;
        }

        JSObject result = new JSObject();
        result.put("serviceConnected", connected);
        call.resolve(result);
    }

    @PluginMethod
    public void listVoices(PluginCall call) {
        SoundQrSpeech.get(getContext()).voices(voices -> {
            JSArray array = new JSArray();
            for (android.speech.tts.Voice voice : voices) {
                JSObject item = new JSObject();
                item.put("name", voice.getName());
                item.put("locale", voice.getLocale() == null ? "id-ID" : voice.getLocale().toLanguageTag());
                item.put("quality", voice.getQuality());
                item.put("latency", voice.getLatency());
                array.put(item);
            }
            JSObject result = new JSObject();
            result.put("voices", array);
            call.resolve(result);
        });
    }

    @PluginMethod
    public void getSpeechStatus(PluginCall call) {
        SoundQrSpeech speech = SoundQrSpeech.get(getContext());
        speech.voices(voices -> {
            JSObject result = new JSObject();
            result.put("engineReady", speech.isEngineReady());
            result.put("indonesian", speech.hasIndonesian());
            result.put("voiceCount", voices.size());
            call.resolve(result);
        });
    }

    @PluginMethod
    public void getVoiceModel(PluginCall call) {
        JSObject result = new JSObject();
        result.put("ready", VoiceModel.isReady(getContext()));
        result.put("downloading", VoiceModel.isDownloading());
        result.put("progress", VoiceModel.progress());
        call.resolve(result);
    }

    @PluginMethod
    public void downloadVoiceModel(PluginCall call) {
        if (VoiceModel.isDownloading()) {
            call.reject("Unduhan suara masih berjalan.");
            return;
        }

        VoiceModel.download(getContext(), new VoiceModel.Listener() {
            @Override
            public void onProgress(int percent) {
                getBridge().executeOnMainThread(() -> {
                    JSObject event = new JSObject();
                    event.put("progress", percent);
                    notifyListeners("voiceModelProgress", event);
                });
            }

            @Override
            public void onDone(boolean ok, String error) {
                getBridge().executeOnMainThread(() -> {
                    if (ok) {
                        JSObject result = new JSObject();
                        result.put("ready", true);
                        call.resolve(result);
                    } else {
                        call.reject(error == null ? "Unduhan suara gagal." : error);
                    }
                });
            }
        });
    }

    @PluginMethod
    public void deleteVoiceModel(PluginCall call) {
        VoiceModel.delete(getContext());
        NeuralTts.get(getContext()).reset();
        SoundQrSpeech.get(getContext()).stop();
        call.resolve();
    }

    @PluginMethod
    public void openNotificationSettings(PluginCall call) {
        try {
            Intent intent = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            call.resolve();
        } catch (Exception error) {
            call.reject("Tidak bisa membuka akses notifikasi.", error);
        }
    }

    @PluginMethod
    public void openAppSettings(PluginCall call) {
        try {
            Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(Uri.parse("package:" + getContext().getPackageName()));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            call.resolve();
        } catch (Exception error) {
            call.reject("Tidak bisa membuka setelan aplikasi.", error);
        }
    }

    @PluginMethod
    public void listInstalledApps(PluginCall call) {
        try {
            PackageManager manager = getContext().getPackageManager();
            Intent launcher = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
            List<ResolveInfo> activities = manager.queryIntentActivities(launcher, 0);

            String ownPackage = getContext().getPackageName();
            Set<String> seenPackages = new HashSet<>();
            List<JSObject> apps = new ArrayList<>();

            for (ResolveInfo info : activities) {
                if (info.activityInfo == null) continue;
                String packageName = info.activityInfo.packageName;
                if (packageName == null || packageName.equals(ownPackage) || !seenPackages.add(packageName)) continue;

                String label = info.loadLabel(manager).toString();
                JSObject app = new JSObject();
                app.put("package", packageName);
                app.put("label", label);
                app.put("icon", JSONObject.NULL);
                apps.add(app);
            }

            Collections.sort(
                apps,
                new Comparator<JSObject>() {
                    @Override
                    public int compare(JSObject left, JSObject right) {
                        return left.getString("label", "").compareToIgnoreCase(right.getString("label", ""));
                    }
                }
            );

            JSArray array = new JSArray();
            for (JSObject app : apps) array.put(app);

            JSObject result = new JSObject();
            result.put("apps", array);
            call.resolve(result);
        } catch (Exception error) {
            call.reject("Gagal membaca daftar aplikasi.", error);
        }
    }

    private String loadAppIcon(String packageName, int size) {
        try {
            PackageManager manager = getContext().getPackageManager();
            Drawable drawable = manager.getApplicationIcon(packageName);
            Bitmap bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
            Canvas canvas = new Canvas(bitmap);
            drawable.setBounds(0, 0, size, size);
            drawable.draw(canvas);

            ByteArrayOutputStream stream = new ByteArrayOutputStream();
            bitmap.compress(Bitmap.CompressFormat.PNG, 100, stream);
            bitmap.recycle();

            return "data:image/png;base64," + Base64.encodeToString(stream.toByteArray(), Base64.NO_WRAP);
        } catch (Exception error) {
            return null;
        }
    }

    @PluginMethod
    public void getAppIcon(PluginCall call) {
        String packageName = call.getString("package");
        if (packageName == null || packageName.isEmpty()) {
            call.reject("Nama paket kosong.");
            return;
        }

        int size = call.getInt("size", 96);
        size = Math.max(24, Math.min(128, size));

        String key = packageName + "@" + size;
        String icon = appIconCache.get(key);
        if (icon == null) {
            icon = loadAppIcon(packageName, size);
            if (icon != null) appIconCache.put(key, icon);
        }

        JSObject result = new JSObject();
        result.put("icon", icon == null ? JSONObject.NULL : icon);
        call.resolve(result);
    }

    @PluginMethod
    public void syncConfig(PluginCall call) {
        String config = call.getString("config");
        String templates = call.getString("templates");

        if (config == null) {
            call.reject("Config kosong.");
            return;
        }

        try {
            writeFile(CONFIG_FILE, config);
            if (templates != null) writeFile(TEMPLATES_FILE, templates);
            SoundQrNotificationListener.notifyConfigChanged();

            try {
                JSONObject root = new JSONObject(config);
                JSONObject tts = root.optJSONObject("tts");
                if (tts != null && NeuralTts.VOICE.equals(tts.optString("voice", ""))) {
                    NeuralTts.get(getContext()).preload();
                }
            } catch (Exception ignored) {
                // A malformed config is reported by the listener later.
            }

            call.resolve();
        } catch (Exception error) {
            call.reject("Gagal menyimpan config native.", error);
        }
    }

    @PluginMethod
    public void readSpool(PluginCall call) {
        String content = SoundQrSpool.read(getContext());
        JSObject result = new JSObject();
        result.put("content", content);
        result.put("size", content.getBytes(StandardCharsets.UTF_8).length);
        call.resolve(result);
    }

    @PluginMethod
    public void clearSpool(PluginCall call) {
        SoundQrSpool.clear(getContext());
        call.resolve();
    }

    @PluginMethod
    public void speak(PluginCall call) {
        String text = call.getString("text", "");
        double speed = call.getDouble("speed", 1.0);
        double pitch = call.getDouble("pitch", 1.0);
        double volume = call.getDouble("volume", 0.85);
        int repeat = call.getInt("repeat", 1);
        Boolean chimeValue = call.getBoolean("chimeEnabled", true);
        boolean chime = chimeValue == null || chimeValue;
        String chimePath = call.getString("chimePath", null);
        double chimeVolume = call.getDouble("chimeVolume", 0.9);
        String voice = call.getString("voice", null);

        boolean spoken = SoundQrSpeech.get(getContext()).speak(
            text,
            speed,
            pitch,
            volume,
            repeat,
            chime,
            chimePath,
            chimeVolume,
            voice
        );

        JSObject result = new JSObject();
        result.put("voice", voice == null ? "" : voice);
        result.put("spoken", spoken);
        call.resolve(result);
    }

    @PluginMethod
    public void playChime(PluginCall call) {
        String path = call.getString("path", null);
        double volume = call.getDouble("volume", 0.9);
        SoundQrSpeech.get(getContext()).playChime(path, volume);
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        SoundQrSpeech.get(getContext()).stop();
        call.resolve();
    }

    @PluginMethod
    public void pickSoundFile(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("audio/*");
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        startActivityForResult(call, intent, "soundPicked");
    }

    @ActivityCallback
    private void soundPicked(PluginCall call, ActivityResult result) {
        if (call == null) return;

        if (
            result.getResultCode() != Activity.RESULT_OK ||
            result.getData() == null ||
            result.getData().getData() == null
        ) {
            call.reject("Batal memilih suara.");
            return;
        }

        Uri uri = result.getData().getData();
        ContentResolver resolver = getContext().getContentResolver();
        String name = "suara-custom";

        try (Cursor cursor = resolver.query(uri, null, null, null, null)) {
            if (cursor != null && cursor.moveToFirst()) {
                int index = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if (index >= 0) {
                    String value = cursor.getString(index);
                    if (value != null && !value.trim().isEmpty()) name = value;
                }
            }
        } catch (Exception ignored) {
            // The display name is informational only.
        }

        String extension = ".mp3";
        int dot = name.lastIndexOf('.');
        if (dot >= 0 && dot < name.length() - 1) {
            extension = name.substring(dot).toLowerCase(Locale.ROOT);
        }
        if (!extension.matches("\\.[a-z0-9]{1,8}")) extension = ".mp3";

        File temporary = new File(getContext().getFilesDir(), "soundqr-chime.tmp");
        File destination = new File(getContext().getFilesDir(), "soundqr-chime" + extension);
        long total = 0;

        try (
            InputStream input = resolver.openInputStream(uri);
            FileOutputStream output = new FileOutputStream(temporary)
        ) {
            if (input == null) throw new IllegalStateException("Berkas tidak bisa dibaca.");

            byte[] buffer = new byte[8192];
            int read;
            while ((read = input.read(buffer)) != -1) {
                total += read;
                if (total > 4 * 1024 * 1024) {
                    throw new IllegalStateException("Ukuran suara maksimal 4 MB.");
                }
                output.write(buffer, 0, read);
            }
        } catch (Exception error) {
            temporary.delete();
            call.reject(
                error.getMessage() == null ? "Gagal menyalin suara." : error.getMessage(),
                error
            );
            return;
        }

        clearChimeFiles();
        if (!temporary.renameTo(destination)) {
            temporary.delete();
            call.reject("Gagal menyimpan suara.");
            return;
        }

        JSObject response = new JSObject();
        response.put("path", destination.getAbsolutePath());
        response.put("name", name);
        call.resolve(response);
    }

    @PluginMethod
    public void clearSoundFile(PluginCall call) {
        clearChimeFiles();
        call.resolve();
    }

    @PluginMethod
    public void requestNotificationPermission(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            call.resolve();
            return;
        }

        Activity activity = getActivity();
        if (activity == null) {
            call.reject("Activity tidak tersedia.");
            return;
        }

        if (
            ActivityCompat.checkSelfPermission(activity, Manifest.permission.POST_NOTIFICATIONS) ==
            PackageManager.PERMISSION_GRANTED
        ) {
            call.resolve();
            return;
        }

        ActivityCompat.requestPermissions(
            activity,
            new String[] { Manifest.permission.POST_NOTIFICATIONS },
            9013
        );
        call.resolve();
    }

    @PluginMethod
    public void postTestNotification(PluginCall call) {
        Context context = getContext();

        if (
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ActivityCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) !=
            PackageManager.PERMISSION_GRANTED
        ) {
            call.reject("Izinkan notifikasi terlebih dahulu.");
            return;
        }

        String title = call.getString("title", "QRIS");
        String text = call.getString("text", "");
        String template = call.getString("template", "generic");

        try {
            NotificationManager manager = (NotificationManager) context.getSystemService(
                Context.NOTIFICATION_SERVICE
            );

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                NotificationChannel channel = new NotificationChannel(
                    "soundqr_test",
                    "Uji SoundQR",
                    NotificationManager.IMPORTANCE_HIGH
                );
                channel.setDescription("Notifikasi uji dari simulator SoundQR");
                manager.createNotificationChannel(channel);
            }

            Intent intent = new Intent(context, MainActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            PendingIntent pending = PendingIntent.getActivity(
                context,
                0,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );

            Bundle extras = new Bundle();
            extras.putBoolean("soundqr.test", true);
            extras.putString("soundqr.template", template == null ? "generic" : template);

            NotificationCompat.Builder builder = new NotificationCompat.Builder(context, "soundqr_test")
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(title == null ? "QRIS" : title)
                .setContentText(text == null ? "" : text)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(text == null ? "" : text))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setAutoCancel(true)
                .setContentIntent(pending)
                .addExtras(extras);

            int id = (int) (System.currentTimeMillis() % 100000);
            NotificationManagerCompat.from(context).notify(id, builder.build());

            JSObject result = new JSObject();
            result.put("id", id);
            call.resolve(result);
        } catch (Exception error) {
            call.reject("Gagal mengirim notifikasi uji.", error);
        }
    }

    @PluginMethod
    public void setBrightness(PluginCall call) {
        double value = call.getDouble("value", -1.0);

        if (getActivity() == null) {
            call.reject("Activity tidak tersedia.");
            return;
        }

        getActivity().runOnUiThread(() -> {
            try {
                Window window = getActivity().getWindow();
                WindowManager.LayoutParams params = window.getAttributes();
                params.screenBrightness = value < 0
                    ? WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE
                    : (float) Math.max(0.01, Math.min(1.0, value));
                window.setAttributes(params);
                call.resolve();
            } catch (Exception error) {
                call.reject("Gagal mengatur kecerahan.", error);
            }
        });
    }

    @PluginMethod
    public void getDeviceInfo(PluginCall call) {
        Context context = getContext();
        String version = "";

        try {
            PackageInfo info = context.getPackageManager().getPackageInfo(context.getPackageName(), 0);
            version = info.versionName == null ? "" : info.versionName;
        } catch (Exception ignored) {
            // Version is informational only.
        }

        JSObject result = new JSObject();
        result.put("model", Build.MODEL);
        result.put("manufacturer", Build.MANUFACTURER);
        result.put("android", Build.VERSION.RELEASE);
        result.put("appVersion", version);
        call.resolve(result);
    }

    private void clearChimeFiles() {
        File[] files = getContext().getFilesDir().listFiles();
        if (files == null) return;

        for (File file : files) {
            if (file.getName().startsWith("soundqr-chime") && !file.getName().endsWith(".tmp")) {
                file.delete();
            }
        }
    }

    private void writeFile(String name, String content) throws Exception {
        File directory = getContext().getFilesDir();
        File destination = new File(directory, name);
        File temporary = new File(directory, name + ".tmp");

        try (Writer writer = new OutputStreamWriter(new FileOutputStream(temporary), StandardCharsets.UTF_8)) {
            writer.write(content);
            writer.flush();
        }

        if (destination.exists()) destination.delete();
        if (!temporary.renameTo(destination)) {
            throw new IllegalStateException("Gagal mengganti " + name);
        }
    }
}
