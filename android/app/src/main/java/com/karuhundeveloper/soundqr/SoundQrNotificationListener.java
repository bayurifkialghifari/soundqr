package com.karuhundeveloper.soundqr;

import android.app.Notification;
import android.content.Context;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import android.util.Log;
import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Reads payment notifications, parses them with the shared templates, speaks the
 * amount, and appends a NativeEvent line to the spool. The WebView imports the
 * spool later; native never writes SQLite.
 */
public class SoundQrNotificationListener extends NotificationListenerService {

    private static final String TAG = "SoundQR";
    private static final String CONFIG_FILE = "soundqr-config.json";
    private static final String TEMPLATES_FILE = "soundqr-templates.json";
    private static final String ASSET_TEMPLATES = "notification-templates.json";
    private static final long CATCH_UP_WINDOW_MS = 5 * 60 * 1000L;

    private static volatile boolean connected = false;
    private static volatile long configVersion = 0;

    private SoundQrConfig config = SoundQrConfig.empty();
    private List<NotificationTemplate> templates = new ArrayList<>();
    private long loadedVersion = -1;
    private long loadedConfigStamp = -1;
    private long loadedTemplatesStamp = -1;
    private boolean assetsLoaded = false;

    private final Map<String, Long> seen = new HashMap<>();

    public static boolean isConnected() {
        return connected;
    }

    public static void notifyConfigChanged() {
        configVersion += 1;
    }

    /** Ask the system to bind the listener again after an OEM kill. */
    public static void rebind(Context context) {
        ListenerGuard.requestRebind(context);
    }

    @Override
    public void onListenerConnected() {
        super.onListenerConnected();
        connected = true;
        currentConfig();
        Log.i(TAG, "Notification listener connected");
        // Keep the watchdog job alive even if the app has not been opened since
        // the last update.
        ListenerGuard.schedule(this);
        catchUp();
    }

    /**
     * Notifications that arrived while the listener was dead are still active.
     * Record them silently so history does not lose a payment, without playing
     * an old announcement at full volume.
     */
    private void catchUp() {
        try {
            StatusBarNotification[] active = getActiveNotifications();
            if (active == null) return;

            long threshold = System.currentTimeMillis() - CATCH_UP_WINDOW_MS;
            for (StatusBarNotification sbn : active) {
                if (sbn == null || sbn.getNotification() == null) continue;
                if (sbn.getPostTime() < threshold) continue;
                handle(sbn, true);
            }
        } catch (Exception error) {
            Log.w(TAG, "Catch-up failed", error);
        }
    }

    @Override
    public void onListenerDisconnected() {
        connected = false;
        super.onListenerDisconnected();
        Log.i(TAG, "Notification listener disconnected");
        // The system drops the binding when the app is swiped away or the
        // process is trimmed; ask for it back immediately.
        ListenerGuard.requestRebind(this);
    }

    @Override
    public void onDestroy() {
        connected = false;
        super.onDestroy();
    }

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        if (sbn == null || sbn.getNotification() == null) return;

        Log.i(TAG, "Notification posted: " + sbn.getPackageName());

        try {
            handle(sbn, false);
        } catch (Exception error) {
            Log.w(TAG, "Failed to process notification", error);
        }
    }

    private void handle(StatusBarNotification sbn, boolean catchUp) {
        SoundQrConfig snapshot = currentConfig();
        String packageName = sbn.getPackageName();
        Bundle extras = sbn.getNotification().extras;
        SoundQrConfig.Source source = snapshot.sourceFor(packageName);

        // The simulator posts a notification from this package so the whole
        // listener -> spool -> history path can be tested without a real payment.
        boolean selfTest = packageName.equals(getPackageName())
            && extras != null
            && extras.getBoolean("soundqr.test", false);
        if (selfTest) {
            String templateId = extras.getString("soundqr.template", "generic");
            source = new SoundQrConfig.Source(packageName, "Uji SoundQR", true, templateId, null);
        }

        // Only monitored packages are allowed to reach the parser.
        if (source == null || !source.enabled) {
            Log.i(TAG, "Skipped package: " + packageName + " source=" + (source != null));
            return;
        }
        String title = text(extras, Notification.EXTRA_TITLE);
        String body = text(extras, Notification.EXTRA_TEXT);
        String bigText = text(extras, Notification.EXTRA_BIG_TEXT);
        String subText = text(extras, Notification.EXTRA_SUB_TEXT);

        if (body.isEmpty() && bigText.isEmpty()) {
            CharSequence[] lines = extras == null ? null : extras.getCharSequenceArray(Notification.EXTRA_TEXT_LINES);
            if (lines != null && lines.length > 0) {
                StringBuilder builder = new StringBuilder();
                for (CharSequence line : lines) {
                    if (line == null) continue;
                    if (builder.length() > 0) builder.append(' ');
                    builder.append(line);
                }
                body = builder.toString();
            }
        }

        if (title.isEmpty() && body.isEmpty() && bigText.isEmpty() && subText.isEmpty()) return;

        NotificationParser.Result parsed = NotificationParser.parse(
            title,
            body,
            bigText,
            subText,
            source,
            snapshot,
            templates,
            snapshot.sensitivity
        );

        boolean capture = snapshot.captureActive();
        long capturedAt = System.currentTimeMillis();
        long postedAt = sbn.getPostTime() > 0 ? sbn.getPostTime() : capturedAt;
        String sourceLabel = source.label == null || source.label.isEmpty()
            ? (parsed.templateLabel == null || parsed.templateLabel.isEmpty() ? packageName : parsed.templateLabel)
            : source.label;

        if (parsed.amount == null) {
            if (capture) {
                appendEvent(
                    packageName,
                    sourceLabel,
                    0,
                    null,
                    parsed.kind,
                    parsed.confidence,
                    "ignored",
                    title,
                    parsed.text,
                    sbn.getKey(),
                    postedAt,
                    capturedAt,
                    null,
                    null
                );
            }
            return;
        }

        String decision = NotificationParser.shouldAnnounce(parsed, snapshot.sensitivity, snapshot.reviewLowConfidence);
        if ("ignore".equals(decision) && !capture) return;

        // Identify one notification, not one amount. A merchant can receive the
        // same nominal several times in a row; each call carries its own key and
        // post time, so each one is a real payment. Only a re-delivery of the
        // very same notification is treated as a duplicate.
        String identity = identityHash(
            packageName,
            parsed.amount,
            parsed.text,
            sbn.getKey(),
            postedAt
        );
        boolean duplicate = isDuplicate(identity, snapshot.dedupeWindowSec);
        if (duplicate) Log.i(TAG, "Duplicate notification, recorded without sound");

        String status = "announce".equals(decision) ? "announced" : "review";
        if ("ignore".equals(decision)) status = "ignored";

        String ttsText = SpeechText.build(
            snapshot.tts.template,
            parsed.amount,
            sourceLabel,
            parsed.sender,
            snapshot.tts.withRupiah
        );

        Long spokenAt = null;
        if ("announced".equals(status) && !catchUp && !duplicate) {
            SoundQrSpeech.get(this).speak(
                ttsText,
                snapshot.tts.speed,
                snapshot.tts.pitch,
                snapshot.tts.volume,
                snapshot.tts.repeat,
                snapshot.tts.chimeEnabled,
                snapshot.tts.chimePath,
                snapshot.tts.chimeVolume,
                snapshot.tts.voice
            );
            spokenAt = capturedAt;
        }

        appendEvent(
            packageName,
            sourceLabel,
            parsed.amount,
            parsed.sender,
            parsed.kind,
            parsed.confidence,
            status,
            title,
            parsed.text,
            sbn.getKey(),
            postedAt,
            capturedAt,
            spokenAt,
            ttsText
        );
    }

    private void appendEvent(
        String packageName,
        String sourceLabel,
        long amount,
        String sender,
        String kind,
        int confidence,
        String status,
        String rawTitle,
        String rawText,
        String notificationKey,
        long postedAt,
        long capturedAt,
        Long spokenAt,
        String ttsText
    ) {
        try {
            JSONObject event = new JSONObject();
            event.put("id", UUID.randomUUID().toString());
            event.put("package", packageName);
            event.put("source_label", sourceLabel);
            event.put("amount", amount);
            event.put("sender", sender == null ? JSONObject.NULL : sender);
            event.put("kind", kind == null ? "unknown" : kind);
            event.put("confidence", confidence);
            event.put("status", status);
            event.put("raw_title", rawTitle == null ? "" : rawTitle);
            event.put("raw_text", rawText == null ? "" : rawText);
            event.put("notification_key", notificationKey == null ? JSONObject.NULL : notificationKey);
            event.put("posted_at", postedAt);
            event.put("captured_at", capturedAt);
            event.put("spoken_at", spokenAt == null ? JSONObject.NULL : spokenAt);
            event.put("tts_text", ttsText == null ? JSONObject.NULL : ttsText);
            event.put("dedupe_hash", identityHash(packageName, amount, rawText, notificationKey, postedAt));

            SoundQrSpool.append(this, event);
        } catch (Exception error) {
            Log.w(TAG, "Failed to build spool event", error);
        }
    }

    private boolean isDuplicate(String hash, int windowSec) {
        // 0 disables the anti-repost window: every delivery is processed.
        if (windowSec <= 0) return false;

        long now = System.currentTimeMillis();
        long windowMs = Math.max(5, windowSec) * 1000L;

        synchronized (seen) {
            Iterator<Map.Entry<String, Long>> iterator = seen.entrySet().iterator();
            while (iterator.hasNext()) {
                Map.Entry<String, Long> entry = iterator.next();
                if (now - entry.getValue() > windowMs * 2) iterator.remove();
            }

            Long previous = seen.get(hash);
            if (previous != null && now - previous < windowMs) return true;

            seen.put(hash, now);
            return false;
        }
    }

    /**
     * FNV-1a 32-bit over UTF-16 chars, matching eventHash() in
     * app/lib/notif/hash.ts. The key and post time make every notification
     * unique, so repeated payments with the same nominal are all recorded.
     */
    private static String identityHash(
        String packageName,
        long amount,
        String text,
        String notificationKey,
        long postedAt
    ) {
        String value = packageName + "|" + amount + "|" + NotificationParser.normalizeForMatch(text)
            + "|" + (notificationKey == null ? "" : notificationKey)
            + "|" + (postedAt / 1000L);
        int hash = 0x811c9dc5;
        for (int index = 0; index < value.length(); index += 1) {
            hash ^= value.charAt(index);
            hash *= 0x01000193;
        }
        String hex = Integer.toUnsignedString(hash, 16);
        while (hex.length() < 8) hex = "0" + hex;
        return hex;
    }

    private static String text(Bundle extras, String key) {
        if (extras == null) return "";
        CharSequence value = extras.getCharSequence(key);
        return value == null ? "" : value.toString();
    }

    private synchronized SoundQrConfig currentConfig() {
        File configFile = new File(getFilesDir(), CONFIG_FILE);
        long configStamp = configFile.exists() ? configFile.lastModified() : 0L;
        File templatesFile = new File(getFilesDir(), TEMPLATES_FILE);
        long templatesStamp = templatesFile.exists() ? templatesFile.lastModified() : 0L;

        if (configVersion != loadedVersion || configStamp != loadedConfigStamp) {
            String raw = readFile(configFile);
            config = SoundQrConfig.parse(raw);
            loadedConfigStamp = configStamp;
            loadedVersion = configVersion;
        }

        if (templatesStamp != loadedTemplatesStamp || (!assetsLoaded && templates.isEmpty())) {
            String raw = readFile(templatesFile);
            if (raw == null || raw.trim().isEmpty()) {
                raw = readAsset();
                assetsLoaded = true;
            }
            templates = parseTemplates(raw);
            loadedTemplatesStamp = templatesStamp;
        }

        return config;
    }

    private static List<NotificationTemplate> parseTemplates(String raw) {
        if (raw == null || raw.trim().isEmpty()) return new ArrayList<>();
        try {
            JSONObject root = new JSONObject(raw);
            JSONArray array = root.optJSONArray("templates");
            return NotificationTemplate.parse(array);
        } catch (Exception error) {
            Log.w(TAG, "Failed to parse templates", error);
            return new ArrayList<>();
        }
    }

    private String readAsset() {
        try (InputStream input = getAssets().open(ASSET_TEMPLATES)) {
            return readStream(input);
        } catch (Exception error) {
            Log.w(TAG, "Failed to read bundled templates", error);
            return "";
        }
    }

    private static String readFile(File file) {
        if (!file.exists()) return "";
        try (InputStream input = new FileInputStream(file)) {
            return readStream(input);
        } catch (Exception error) {
            Log.w(TAG, "Failed to read " + file.getName(), error);
            return "";
        }
    }

    private static String readStream(InputStream input) throws Exception {
        StringBuilder builder = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(input, StandardCharsets.UTF_8))) {
            String line;
            while ((line = reader.readLine()) != null) {
                if (builder.length() > 0) builder.append('\n');
                builder.append(line);
            }
        }
        return builder.toString();
    }
}
