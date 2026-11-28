package com.k2fsa.sherpa.onnx;

/**
 * Minimal Java mirror of sherpa-onnx's Kotlin VITS config. The native bridge
 * reads these fields by name, so keep the field names and package identical to
 * the upstream kotlin-api classes.
 */
public class OfflineTtsVitsModelConfig {
    public String model = "";
    public String lexicon = "";
    public String tokens = "";
    public String dataDir = "";
    public String dictDir = "";
    public float noiseScale = 0.667f;
    public float noiseScaleW = 0.8f;
    public float lengthScale = 1.0f;
}
