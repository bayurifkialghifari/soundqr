package com.karuhundeveloper.soundqr;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioTrack;
import android.os.Handler;
import android.os.HandlerThread;
import android.util.Log;
import com.k2fsa.sherpa.onnx.GeneratedAudio;
import com.k2fsa.sherpa.onnx.OfflineTts;
import com.k2fsa.sherpa.onnx.OfflineTtsConfig;
import java.io.File;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

/**
 * On-device neural voice (sherpa-onnx + Piper VITS). The model is downloaded
 * once by {@link VoiceModel}; generation and playback run on a worker thread so
 * the notification listener never blocks.
 */
public final class NeuralTts {

    /** Sentinel stored in {@code tts.voice}; never a real Android voice name. */
    public static final String VOICE = "neural";

    private static final String TAG = "SoundQR";
    private static NeuralTts instance;

    private final Context appContext;
    private final HandlerThread worker;
    private final Handler handler;
    private OfflineTts engine;
    private boolean failed = false;
    private AudioTrack track;
    private int token = 0;

    private NeuralTts(Context context) {
        appContext = context.getApplicationContext();
        worker = new HandlerThread("soundqr-neural-tts");
        worker.start();
        handler = new Handler(worker.getLooper());
    }

    public static synchronized NeuralTts get(Context context) {
        if (instance == null) {
            instance = new NeuralTts(context);
        }
        return instance;
    }

    public boolean isReady() {
        return VoiceModel.isReady(appContext);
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

        final int myToken;
        synchronized (this) {
            myToken = ++token;
        }

        handler.post(() -> {
            if (chime) {
                CountDownLatch done = new CountDownLatch(1);
                SoundQrChime.play(appContext, chimePath, chimeVolume, done::countDown);
                try {
                    done.await(4, TimeUnit.SECONDS);
                } catch (InterruptedException error) {
                    Thread.currentThread().interrupt();
                }
            }

            if (isCancelled(myToken)) return;

            GeneratedAudio audio = generate(clean, speed);
            if (audio == null || audio.samples.length == 0) return;

            play(audio, pitch, volume, repeat, myToken);
        });
    }

    public void stop() {
        synchronized (this) {
            token += 1;
        }
        handler.post(this::stopTrack);
    }

    /** Loads the model ahead of the first announcement. */
    public void preload() {
        if (!isReady()) return;
        handler.post(this::ensureEngine);
    }

    /** Frees the engine after the model files are deleted. */
    public void reset() {
        synchronized (this) {
            token += 1;
        }
        // Free on the worker so it can never race an in-flight generate() call.
        handler.post(() -> {
            stopTrack();
            if (engine != null) {
                engine.free();
                engine = null;
            }
            failed = false;
        });
    }

    private GeneratedAudio generate(String text, double speed) {
        OfflineTts tts = ensureEngine();
        if (tts == null) return null;

        try {
            float rate = (float) Math.max(0.5, Math.min(1.6, speed));
            return tts.generate(text, 0, rate);
        } catch (Exception error) {
            Log.w(TAG, "Neural generation failed", error);
            return null;
        }
    }

    private synchronized OfflineTts ensureEngine() {
        if (engine != null) return engine;
        if (failed) return null;
        if (!VoiceModel.isReady(appContext)) {
            failed = true;
            return null;
        }

        try {
            File root = VoiceModel.dir(appContext);
            OfflineTtsConfig config = new OfflineTtsConfig();
            config.model.numThreads = 2;
            config.model.debug = false;
            config.model.provider = "cpu";
            config.model.vits.model = new File(root, "id_ID-news_tts-medium.onnx").getAbsolutePath();
            config.model.vits.tokens = new File(root, "tokens.txt").getAbsolutePath();
            config.model.vits.dataDir = new File(root, "espeak-ng-data").getAbsolutePath();
            config.model.vits.noiseScale = 0.667f;
            config.model.vits.noiseScaleW = 0.8f;
            config.model.vits.lengthScale = 1.0f;

            OfflineTts created = new OfflineTts(config);
            if (!created.isAllocated()) {
                failed = true;
                return null;
            }

            engine = created;
            return engine;
        } catch (Throwable error) {
            failed = true;
            Log.w(TAG, "Cannot load neural voice", error);
            return null;
        }
    }

    private void play(GeneratedAudio audio, double pitch, double volume, int repeat, int myToken) {
        float[] samples = audio.samples;
        if (samples.length == 0) return;
        if (Math.abs(pitch - 1) > 0.02) {
            samples = resample(samples, (float) Math.max(0.5, Math.min(2.0, pitch)));
        }

        int rate = audio.sampleRate > 0 ? audio.sampleRate : 22050;
        int total = Math.max(1, Math.min(5, repeat));
        float level = (float) Math.max(0, Math.min(1, volume));

        // Join repeats with a short gap so one track can be drained cleanly.
        int gap = total > 1 ? Math.round(rate * 0.22f) : 0;
        int frames = samples.length * total + gap * (total - 1);

        // PCM 16-bit is accepted by every device. Some tablets reject the
        // float track that older builds used, which made the neural voice
        // completely silent there.
        short[] pcm = new short[frames];
        int cursor = 0;
        for (int round = 0; round < total; round += 1) {
            for (int index = 0; index < samples.length; index += 1) {
                float sample = Math.max(-1f, Math.min(1f, samples[index]));
                pcm[cursor + index] = (short) (sample * Short.MAX_VALUE);
            }
            cursor += samples.length + gap;
        }

        stopTrack();

        int minBuffer = AudioTrack.getMinBufferSize(
            rate,
            AudioFormat.CHANNEL_OUT_MONO,
            AudioFormat.ENCODING_PCM_16BIT
        );
        if (minBuffer <= 0) minBuffer = rate * 2;
        int bufferBytes = Math.max(minBuffer, rate * 2);

        AudioTrack player = new AudioTrack.Builder()
            .setAudioAttributes(
                new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                    .build()
            )
            .setAudioFormat(
                new AudioFormat.Builder()
                    .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                    .setSampleRate(rate)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                    .build()
            )
            .setTransferMode(AudioTrack.MODE_STREAM)
            .setBufferSizeInBytes(bufferBytes)
            .build();

        synchronized (this) {
            if (myToken != token) {
                player.release();
                return;
            }
            track = player;
        }

        try {
            player.setVolume(level);

            // Fill the buffer before play() so the first syllable is not dropped.
            int prefill = Math.min(pcm.length, Math.max(rate / 2, minBuffer / 2));
            int written = player.write(pcm, 0, prefill, AudioTrack.WRITE_BLOCKING);
            if (written < 0) return;

            player.play();
            int offset = written;
            while (offset < pcm.length) {
                if (isCancelled(myToken)) return;
                int count = Math.min(rate, pcm.length - offset);
                int countWritten = player.write(pcm, offset, count, AudioTrack.WRITE_BLOCKING);
                if (countWritten <= 0) break;
                offset += countWritten;
            }

            // Wait until the buffered tail is really played before releasing.
            while (Integer.toUnsignedLong(player.getPlaybackHeadPosition()) < offset) {
                if (isCancelled(myToken)) return;
                Thread.sleep(20);
            }
        } catch (InterruptedException error) {
            Thread.currentThread().interrupt();
        } catch (Exception error) {
            Log.w(TAG, "Neural playback failed", error);
        } finally {
            synchronized (this) {
                if (track == player) track = null;
            }
            try {
                player.stop();
            } catch (Exception ignored) {
                // Already stopped.
            }
            player.release();
        }
    }

    private boolean isCancelled(int myToken) {
        synchronized (this) {
            return myToken != token;
        }
    }

    private void stopTrack() {
        AudioTrack current;
        synchronized (this) {
            current = track;
            track = null;
        }
        if (current == null) return;
        try {
            current.pause();
            current.flush();
            current.stop();
        } catch (Exception ignored) {
            // Already stopped.
        }
        current.release();
    }

    /** Linear resampling used only for the pitch slider; 1.0 keeps the original. */
    private static float[] resample(float[] input, float pitch) {
        int length = Math.max(1, Math.round(input.length / pitch));
        float[] output = new float[length];
        for (int index = 0; index < length; index += 1) {
            float position = index * pitch;
            int low = (int) position;
            int high = Math.min(input.length - 1, low + 1);
            float fraction = position - low;
            output[index] = input[low] + (input[high] - input[low]) * fraction;
        }
        return output;
    }
}
