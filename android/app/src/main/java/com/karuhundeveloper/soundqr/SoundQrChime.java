package com.karuhundeveloper.soundqr;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioTrack;
import android.media.MediaPlayer;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import java.io.File;

/**
 * Plays a short cash-register chime before the spoken amount. The built-in
 * chime is synthesized locally so the APK stays offline and small. A custom
 * audio file picked by the user is played through MediaPlayer.
 */
public final class SoundQrChime {

    private static final String TAG = "SoundQR";
    private static final int SAMPLE_RATE = 22050;
    private static final double DURATION_SEC = 0.55;
    private static final Handler HANDLER = new Handler(Looper.getMainLooper());

    private static MediaPlayer player;
    private static AudioTrack track;
    private static Runnable finishRunnable;

    private SoundQrChime() {}

    public static synchronized void play(Context context, String path, double volume, Runnable onDone) {
        stop();
        float level = (float) Math.max(0, Math.min(1, volume));

        if (path != null && !path.trim().isEmpty()) {
            File file = new File(path);
            if (file.exists() && playFile(file, level, onDone)) return;
            Log.w(TAG, "Custom chime missing, using built-in: " + path);
        }

        playBuiltin(level, onDone);
    }

    public static synchronized void stop() {
        if (finishRunnable != null) {
            HANDLER.removeCallbacks(finishRunnable);
            finishRunnable = null;
        }

        if (player != null) {
            try {
                player.stop();
            } catch (Exception ignored) {
                // Player may not have started yet.
            }
            try {
                player.release();
            } catch (Exception ignored) {
                // Already released.
            }
            player = null;
        }

        if (track != null) {
            try {
                track.pause();
                track.flush();
            } catch (Exception ignored) {
                // Track may already be stopped.
            }
            try {
                track.release();
            } catch (Exception ignored) {
                // Already released.
            }
            track = null;
        }
    }

    private static boolean playFile(File file, float volume, Runnable onDone) {
        try {
            MediaPlayer media = new MediaPlayer();
            media.setAudioAttributes(
                new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build()
            );
            media.setDataSource(file.getAbsolutePath());
            media.setVolume(volume, volume);
            media.setOnCompletionListener(completed -> {
                synchronized (SoundQrChime.class) {
                    if (player == completed) {
                        try {
                            completed.release();
                        } catch (Exception ignored) {
                            // Already released.
                        }
                        player = null;
                    }
                }
                if (onDone != null) onDone.run();
            });
            media.setOnErrorListener((failed, what, extra) -> {
                Log.w(TAG, "Custom chime failed: " + what + "/" + extra);
                synchronized (SoundQrChime.class) {
                    if (player == failed) {
                        try {
                            failed.release();
                        } catch (Exception ignored) {
                            // Already released.
                        }
                        player = null;
                    }
                }
                if (onDone != null) onDone.run();
                return true;
            });
            media.prepare();
            media.start();
            player = media;
            return true;
        } catch (Exception error) {
            Log.w(TAG, "Cannot play custom chime", error);
            return false;
        }
    }

    private static void playBuiltin(float volume, Runnable onDone) {
        try {
            short[] samples = buildSamples(volume);
            AudioTrack audio = new AudioTrack.Builder()
                .setAudioAttributes(
                    new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build()
                )
                .setAudioFormat(
                    new AudioFormat.Builder()
                        .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                        .setSampleRate(SAMPLE_RATE)
                        .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                        .build()
                )
                .setBufferSizeInBytes(samples.length * 2)
                .setTransferMode(AudioTrack.MODE_STATIC)
                .build();

            audio.write(samples, 0, samples.length);
            audio.play();
            track = audio;

            long durationMs = (long) ((samples.length * 1000L) / SAMPLE_RATE) + 40;
            finishRunnable = () -> {
                synchronized (SoundQrChime.class) {
                    if (track != null) {
                        try {
                            track.stop();
                        } catch (Exception ignored) {
                            // Already stopped.
                        }
                        try {
                            track.release();
                        } catch (Exception ignored) {
                            // Already released.
                        }
                        track = null;
                    }
                    finishRunnable = null;
                }
                if (onDone != null) onDone.run();
            };
            HANDLER.postDelayed(finishRunnable, durationMs);
        } catch (Exception error) {
            Log.w(TAG, "Cannot play built-in chime", error);
            if (onDone != null) onDone.run();
        }
    }

    private static short[] buildSamples(float volume) {
        int count = (int) (SAMPLE_RATE * DURATION_SEC);
        short[] samples = new short[count];

        for (int index = 0; index < count; index += 1) {
            double time = index / (double) SAMPLE_RATE;
            double value = 0;

            // Two quick bell tones: G6 then C7, like a small cash register.
            if (time < 0.22) value += bell(time, 1567.98, 0.22) * 0.55;
            if (time >= 0.13) value += bell(time - 0.13, 2093.00, 0.42) * 0.65;

            double clamped = Math.max(-1, Math.min(1, value * volume));
            samples[index] = (short) (clamped * Short.MAX_VALUE);
        }

        return samples;
    }

    private static double bell(double time, double frequency, double duration) {
        if (time < 0 || time > duration) return 0;

        double attack = Math.min(1, time / 0.006);
        double decay = Math.exp(-4.5 * time / duration);
        double envelope = attack * decay;
        double tone = Math.sin(2 * Math.PI * frequency * time);
        double overtone = 0.35 * Math.sin(2 * Math.PI * frequency * 2 * time);
        return envelope * (tone + overtone);
    }
}
