package com.karuhundeveloper.soundqr;

import java.util.ArrayList;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONObject;

/** Snapshot written by SoundQrNative.syncConfig(). */
public final class SoundQrConfig {

    public static final class Source {

        public final String packageName;
        public final String label;
        public final boolean enabled;
        public final String templateId;
        public final JSONObject custom;

        Source(String packageName, String label, boolean enabled, String templateId, JSONObject custom) {
            this.packageName = packageName;
            this.label = label;
            this.enabled = enabled;
            this.templateId = templateId;
            this.custom = custom;
        }
    }

    public static final class Tts {

        public String voice = null;
        public double speed = 1;
        public double pitch = 1;
        public double volume = 0.85;
        public String template = "{amount} telah diterima";
        public boolean withRupiah = true;
        public int repeat = 1;
        public boolean chimeEnabled = true;
        public String chimePath = null;
        public double chimeVolume = 0.9;
    }

    public final List<Source> sources = new ArrayList<>();
    public Tts tts = new Tts();
    public String sensitivity = "normal";
    public int dedupeWindowSec = 90;
    public boolean reviewLowConfidence = true;
    public boolean captureEnabled = false;
    public Long captureUntil = null;

    public static SoundQrConfig empty() {
        return new SoundQrConfig();
    }

    public static SoundQrConfig parse(String json) {
        SoundQrConfig config = new SoundQrConfig();
        if (json == null || json.trim().isEmpty()) return config;

        try {
            JSONObject root = new JSONObject(json);

            JSONArray sources = root.optJSONArray("sources");
            if (sources != null) {
                for (int index = 0; index < sources.length(); index += 1) {
                    JSONObject item = sources.optJSONObject(index);
                    if (item == null) continue;
                    String packageName = item.optString("package", "");
                    if (packageName.isEmpty()) continue;

                    String templateId = item.has("templateId") && !item.isNull("templateId")
                        ? item.optString("templateId", null)
                        : null;

                    config.sources.add(
                        new Source(
                            packageName,
                            item.optString("label", packageName),
                            item.optBoolean("enabled", false),
                            templateId,
                            item.optJSONObject("custom")
                        )
                    );
                }
            }

            JSONObject tts = root.optJSONObject("tts");
            if (tts != null) {
                String voice = tts.optString("voice", "");
                config.tts.voice = voice.isEmpty() ? null : voice;
                config.tts.speed = tts.optDouble("speed", 1);
                config.tts.pitch = tts.optDouble("pitch", 1);
                config.tts.volume = tts.optDouble("volume", 0.85);
                config.tts.template = tts.optString("template", "{amount} telah diterima");
                config.tts.withRupiah = tts.optBoolean("withRupiah", true);
                config.tts.repeat = Math.max(1, tts.optInt("repeat", 1));

                JSONObject chime = tts.optJSONObject("chime");
                if (chime != null) {
                    config.tts.chimeEnabled = chime.optBoolean("enabled", true);
                    config.tts.chimeVolume = chime.optDouble("volume", 0.9);
                    String path = chime.optString("path", "");
                    config.tts.chimePath = path.isEmpty() ? null : path;
                }
            }

            config.sensitivity = root.optString("sensitivity", "normal");
            // 0 disables the anti-repost window; negative values are clamped.
            config.dedupeWindowSec = Math.max(0, root.optInt("dedupeWindowSec", 90));
            config.reviewLowConfidence = root.optBoolean("reviewLowConfidence", true);
            config.captureEnabled = root.optBoolean("captureEnabled", false);
            if (root.has("captureUntil") && !root.isNull("captureUntil")) {
                config.captureUntil = root.optLong("captureUntil", 0L);
            }
        } catch (Exception ignored) {
            // A broken config must not stop the listener; keep safe defaults.
        }

        return config;
    }

    public Source sourceFor(String packageName) {
        for (Source source : sources) {
            if (source.packageName.equals(packageName)) return source;
        }
        return null;
    }

    public boolean captureActive() {
        return captureEnabled && captureUntil != null && captureUntil > System.currentTimeMillis();
    }
}
