package com.karuhundeveloper.soundqr;

import android.content.Context;
import android.media.AudioAttributes;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.util.Log;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/** Single TextToSpeech engine shared by the bridge plugin and the notification listener. */
public final class SoundQrSpeech {

    private static final String TAG = "SoundQR";
    private static SoundQrSpeech instance;

    private static final Locale INDONESIAN = new Locale("id", "ID");

    private final Context appContext;
    private TextToSpeech tts;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private volatile boolean ready = false;
    private volatile boolean failed = false;
    /** The engine accepted Indonesian; false when the data pack is missing. */
    private volatile boolean languageSupported = false;
    /** The engine accepted at least the device default language as a fallback. */
    private volatile boolean fallbackUsable = false;
    private long lastInitAttempt = 0;

    private String pendingText;
    private double pendingSpeed = 1;
    private double pendingPitch = 1;
    private double pendingVolume = 0.85;
    private int pendingRepeat = 1;
    private boolean pendingChime = false;
    private String pendingChimePath = null;
    private double pendingChimeVolume = 0.9;
    private String pendingVoice = null;
    private String voiceName = null;

    public interface VoiceCallback {
        void onVoices(List<Voice> voices);
    }

    public static synchronized SoundQrSpeech get(Context context) {
        if (instance == null) {
            instance = new SoundQrSpeech(context.getApplicationContext());
        }
        return instance;
    }

    private SoundQrSpeech(Context context) {
        appContext = context;
        initEngine();
    }

    /**
     * Create the engine, or recreate it after the system released it. A long
     * idle period or an OEM cleanup can shut the engine down silently, which
     * used to leave every announcement mute until the app restarted.
     */
    private synchronized void initEngine() {
        long now = System.currentTimeMillis();
        if (ready && !failed) return;
        if (now - lastInitAttempt < 5000) return;
        lastInitAttempt = now;

        failed = false;
        ready = false;
        languageSupported = false;
        fallbackUsable = false;

        TextToSpeech previous = tts;
        if (previous != null) {
            try {
                previous.shutdown();
            } catch (Exception ignored) {
                // Engine may already be gone.
            }
        }

        // The init callback can fire before the final field assignment, so keep
        // the engine in a local holder the callback can read safely.
        TextToSpeech[] holder = new TextToSpeech[1];
        holder[0] = new TextToSpeech(appContext, status -> {
            TextToSpeech engine = holder[0];
            if (status != TextToSpeech.SUCCESS || engine == null) {
                failed = true;
                Log.w(TAG, "TextToSpeech unavailable");
                return;
            }

            int language = engine.setLanguage(INDONESIAN);
            languageSupported = isLanguageUsable(language);
            if (languageSupported) {
                fallbackUsable = true;
            } else {
                // Some tablets ship without the Indonesian data pack. Keeping
                // the device default avoids a completely silent announcement.
                fallbackUsable = isLanguageUsable(engine.setLanguage(Locale.getDefault()));
            }

            engine.setAudioAttributes(
                new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                    .build()
            );

            ready = true;
            applyVoice();
            flushPending();
        });
        tts = holder[0];
    }

    public void speak(String text, double speed, double pitch, double volume, int repeat) {
        speak(text, speed, pitch, volume, repeat, false, null, 0.9, null);
    }

    public boolean isEngineReady() {
        return ready && !failed;
    }

    public boolean hasIndonesian() {
        return languageSupported;
    }

    private boolean deviceUsable() {
        return ready && !failed && (languageSupported || fallbackUsable);
    }

    private static boolean isLanguageUsable(int result) {
        return result != TextToSpeech.LANG_MISSING_DATA && result != TextToSpeech.LANG_NOT_SUPPORTED;
    }

    /** Voices that work offline, newest locale match first. */
    public void voices(VoiceCallback callback) {
        collectVoices(callback, 0);
    }

    private void collectVoices(VoiceCallback callback, int attempt) {
        mainHandler.postDelayed(() -> {
            if (!ready && !failed && attempt < 8) {
                collectVoices(callback, attempt + 1);
                return;
            }

            List<Voice> result = new ArrayList<>();
            if (ready && !failed) {
                try {
                    Set<Voice> all = tts.getVoices();
                    if (all != null) {
                        for (Voice voice : all) {
                            if (voice == null) continue;
                            if (voice.isNetworkConnectionRequired()) continue;
                            Locale locale = voice.getLocale();
                            if (locale == null) continue;
                            // Android reports Indonesian as the legacy code "in".
                            String language = locale.getLanguage();
                            if (!"id".equals(language) && !"in".equals(language)) continue;
                            result.add(voice);
                        }
                    }
                } catch (Exception error) {
                    Log.w(TAG, "Cannot read TTS voices", error);
                }
            }

            result.sort(
                Comparator.comparing((Voice voice) -> voice.getLocale().getCountry()).thenComparing(
                    Voice::getName
                )
            );
            callback.onVoices(result);
        }, attempt == 0 ? 0 : 200);
    }

    public void setVoice(String name) {
        String clean = name == null ? "" : name.trim();
        voiceName = clean.isEmpty() ? null : clean;
        mainHandler.post(this::applyVoice);
    }

    private void applyVoice() {
        if (!ready || failed) return;

        try {
            if (voiceName == null) {
                applyIndonesianOrFallback();
                return;
            }
            Set<Voice> all = tts.getVoices();
            if (all == null) return;

            for (Voice voice : all) {
                if (voice != null && voiceName.equals(voice.getName())) {
                    tts.setVoice(voice);
                    languageSupported = true;
                    fallbackUsable = true;
                    return;
                }
            }

            Log.w(TAG, "Voice unavailable, keeping default: " + voiceName);
        } catch (Exception error) {
            Log.w(TAG, "Cannot apply voice", error);
        }
    }

    private void applyIndonesianOrFallback() {
        int result = tts.setLanguage(INDONESIAN);
        languageSupported = isLanguageUsable(result);
        if (languageSupported) {
            fallbackUsable = true;
            return;
        }

        result = tts.setLanguage(Locale.getDefault());
        fallbackUsable = isLanguageUsable(result);
        if (!fallbackUsable) {
            Log.w(TAG, "No usable TTS language on this device");
        }
    }

    /**
     * @return true when something will actually be played. false means this
     * device has neither a usable device voice nor the neural model.
     */
    public boolean speak(
        String text,
        double speed,
        double pitch,
        double volume,
        int repeat,
        boolean chime,
        String chimePath,
        double chimeVolume,
        String voice
    ) {
        return startSpeech(text, speed, pitch, volume, repeat, chime, chimePath, chimeVolume, voice);
    }

    private boolean startSpeech(
        String text,
        double speed,
        double pitch,
        double volume,
        int repeat,
        boolean chime,
        String chimePath,
        double chimeVolume,
        String voice
    ) {
        String clean = text == null ? "" : text.trim();
        if (clean.isEmpty()) return false;

        // Rebuild a released engine before deciding the device has no voice.
        if (failed) initEngine();

        NeuralTts neural = NeuralTts.get(appContext);
        // Use the neural voice when it was picked, or when the device engine has
        // no Indonesian voice. The second case is common on tablets that ship
        // without the Google TTS data pack. While the engine is still starting,
        // keep the request queued so a working device voice stays first choice.
        boolean deviceLacksIndonesian = failed || (ready && !languageSupported);
        if (NeuralTts.VOICE.equals(voice) || (deviceLacksIndonesian && neural.isReady())) {
            if (neural.isReady()) {
                neural.speak(clean, speed, pitch, volume, repeat, chime, chimePath, chimeVolume);
                return true;
            }
            Log.w(TAG, "Neural voice not downloaded, using device voice");
        }

        synchronized (this) {
            if (!ready) {
                if (failed) return false;
                pendingText = clean;
                pendingSpeed = speed;
                pendingPitch = pitch;
                pendingVolume = volume;
                pendingRepeat = repeat;
                pendingChime = chime;
                pendingChimePath = chimePath;
                pendingChimeVolume = chimeVolume;
                pendingVoice = voice;
                return true;
            }
        }

        setVoice(voice);
        doSpeak(clean, speed, pitch, volume, repeat, chime, chimePath, chimeVolume);
        // A named voice comes from the Indonesian list, so it is usable even
        // when the language check has not run on this thread yet.
        return deviceUsable() || voiceName != null;
    }

    public void playChime(String path, double volume) {
        SoundQrChime.play(appContext, path, volume, null);
    }

    public void stop() {
        SoundQrChime.stop();
        NeuralTts.get(appContext).stop();
        mainHandler.post(() -> {
            try {
                if (tts != null) tts.stop();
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
        String voice = pendingVoice;
        pendingText = null;
        pendingVoice = null;
        startSpeech(text, speed, pitch, volume, repeat, chime, chimePath, chimeVolume, voice);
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
                    int result = tts.speak(
                        text,
                        index == 0 ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD,
                        params,
                        "soundqr-" + stamp + "-" + index
                    );
                    if (result == TextToSpeech.ERROR) {
                        // The engine died between the check and the call; build
                        // a new one so the next announcement still plays.
                        failed = true;
                        initEngine();
                        return;
                    }
                }
            } catch (Exception error) {
                Log.w(TAG, "Failed to speak", error);
            }
        });
    }
}
