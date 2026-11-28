package com.karuhundeveloper.soundqr;

import android.content.Context;
import android.media.AudioAttributes;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.util.Log;
import java.util.Locale;

/** Single TextToSpeech engine shared by the bridge plugin and the notification listener. */
public final class SoundQrSpeech {

    private static final String TAG = "SoundQR";
    private static SoundQrSpeech instance;

    private final Context appContext;
    private final TextToSpeech tts;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private volatile boolean ready = false;
    private volatile boolean failed = false;

    private String pendingText;
    private double pendingSpeed = 1;
    private double pendingPitch = 1;
    private double pendingVolume = 0.85;
    private int pendingRepeat = 1;
    private boolean pendingChime = false;
    private String pendingChimePath = null;
    private double pendingChimeVolume = 0.9;

    public static synchronized SoundQrSpeech get(Context context) {
        if (instance == null) {
            instance = new SoundQrSpeech(context.getApplicationContext());
        }
        return instance;
    }

    private SoundQrSpeech(Context context) {
        appContext = context;
        // The init callback can fire before the final field assignment, so keep
        // the engine in a local holder the callback can read safely.
        TextToSpeech[] holder = new TextToSpeech[1];
        holder[0] = new TextToSpeech(context, status -> {
            TextToSpeech engine = holder[0];
            if (status != TextToSpeech.SUCCESS || engine == null) {
                failed = true;
                Log.w(TAG, "TextToSpeech unavailable");
                return;
            }

            int language = engine.setLanguage(new Locale("id", "ID"));
            if (language == TextToSpeech.LANG_MISSING_DATA || language == TextToSpeech.LANG_NOT_SUPPORTED) {
                engine.setLanguage(Locale.getDefault());
            }

            engine.setAudioAttributes(
                new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                    .build()
            );

            ready = true;
            flushPending();
        });
        tts = holder[0];
    }

    public void speak(String text, double speed, double pitch, double volume, int repeat) {
        speak(text, speed, pitch, volume, repeat, false, null, 0.9);
    }

    public void speak(
        String text,
        double speed,
        double pitch,
        double volume,
        int repeat,
        boolean chime,
        String chimePath,
        double chimeVolume
    ) {
        String clean = text == null ? "" : text.trim();
        if (clean.isEmpty()) return;

        synchronized (this) {
            if (!ready) {
                if (failed) return;
                pendingText = clean;
                pendingSpeed = speed;
                pendingPitch = pitch;
                pendingVolume = volume;
                pendingRepeat = repeat;
                pendingChime = chime;
                pendingChimePath = chimePath;
                pendingChimeVolume = chimeVolume;
                return;
            }
        }

        doSpeak(clean, speed, pitch, volume, repeat, chime, chimePath, chimeVolume);
    }

    public void playChime(String path, double volume) {
        SoundQrChime.play(appContext, path, volume, null);
    }

    public void stop() {
        SoundQrChime.stop();
        mainHandler.post(() -> {
            try {
                tts.stop();
            } catch (Exception ignored) {
                // Engine may already be shutting down.
            }
        });
    }

    private synchronized void flushPending() {
        if (pendingText == null) return;
        String text = pendingText;
        double speed = pendingSpeed;
        double pitch = pendingPitch;
        double volume = pendingVolume;
        int repeat = pendingRepeat;
        boolean chime = pendingChime;
        String chimePath = pendingChimePath;
        double chimeVolume = pendingChimeVolume;
        pendingText = null;
        doSpeak(text, speed, pitch, volume, repeat, chime, chimePath, chimeVolume);
    }

    private void doSpeak(
        String text,
        double speed,
        double pitch,
        double volume,
        int repeat,
        boolean chime,
        String chimePath,
        double chimeVolume
    ) {
        if (chime) {
            SoundQrChime.play(appContext, chimePath, chimeVolume, () ->
                doSpeakNow(text, speed, pitch, volume, repeat)
            );
            return;
        }

        doSpeakNow(text, speed, pitch, volume, repeat);
    }

    private void doSpeakNow(String text, double speed, double pitch, double volume, int repeat) {
        mainHandler.post(() -> {
            if (!ready || failed) return;

            try {
                tts.stop();
                tts.setSpeechRate((float) Math.max(0.3, Math.min(2.0, speed)));
                tts.setPitch((float) Math.max(0.3, Math.min(2.0, pitch)));

                Bundle params = new Bundle();
                params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, (float) Math.max(0, Math.min(1, volume)));

                int total = Math.max(1, Math.min(5, repeat));
                long stamp = System.currentTimeMillis();
                for (int index = 0; index < total; index += 1) {
                    tts.speak(
                        text,
                        index == 0 ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD,
                        params,
                        "soundqr-" + stamp + "-" + index
                    );
                }
            } catch (Exception error) {
                Log.w(TAG, "Failed to speak", error);
            }
        });
    }
}
