package com.k2fsa.sherpa.onnx;

import android.content.res.AssetManager;

/**
 * Java port of sherpa-onnx's OfflineTts Kotlin wrapper. The JNI symbols live in
 * libsherpa-onnx-jni.so and expect this exact package and class layout.
 */
public class OfflineTts {

    static {
        System.loadLibrary("sherpa-onnx-jni");
    }

    private long ptr;

    public OfflineTts(OfflineTtsConfig config) {
        ptr = newFromFile(config);
    }

    public OfflineTts(AssetManager assets, OfflineTtsConfig config) {
        ptr = newFromAsset(assets, config);
    }

    public boolean isAllocated() {
        return ptr != 0L;
    }

    public int sampleRate() {
        return getSampleRate(ptr);
    }

    public int numSpeakers() {
        return getNumSpeakers(ptr);
    }

    public GeneratedAudio generate(String text, int sid, float speed) {
        Object[] result = generateImpl(ptr, text, sid, speed);
        return new GeneratedAudio((float[]) result[0], (Integer) result[1]);
    }

    public void free() {
        if (ptr != 0L) {
            delete(ptr);
            ptr = 0L;
        }
    }

    @Override
    protected void finalize() throws Throwable {
        free();
        super.finalize();
    }

    private native long newFromAsset(AssetManager assets, OfflineTtsConfig config);

    private native long newFromFile(OfflineTtsConfig config);

    private native void delete(long ptr);

    private native int getSampleRate(long ptr);

    private native int getNumSpeakers(long ptr);

    private native Object[] generateImpl(long ptr, String text, int sid, float speed);
}
