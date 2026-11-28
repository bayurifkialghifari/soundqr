package com.karuhundeveloper.soundqr;

import android.content.Context;
import android.util.Log;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.OutputStreamWriter;
import java.io.Writer;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

/** Append-only JSONL spool shared by the listener and the WebView bridge. */
public final class SoundQrSpool {

    private static final String TAG = "SoundQR";
    private static final String FILE_NAME = "soundqr-spool.jsonl";
    private static final long MAX_BYTES = 1024 * 1024;

    /** Shared by the service and plugin so read/clear cannot race an append. */
    public static final Object LOCK = new Object();

    private SoundQrSpool() {}

    public static void append(Context context, JSONObject event) {
        synchronized (LOCK) {
            File file = file(context);
            try {
                if (file.length() > MAX_BYTES) {
                    File rotated = new File(context.getFilesDir(), FILE_NAME + ".1");
                    if (rotated.exists()) rotated.delete();
                    file.renameTo(rotated);
                }

                try (Writer writer = new OutputStreamWriter(new FileOutputStream(file, true), StandardCharsets.UTF_8)) {
                    writer.write(event.toString());
                    writer.write('\n');
                    writer.flush();
                }
            } catch (Exception error) {
                Log.w(TAG, "Failed to append spool", error);
            }
        }
    }

    public static String read(Context context) {
        synchronized (LOCK) {
            File file = file(context);
            if (!file.exists()) return "";

            try (FileInputStream input = new FileInputStream(file)) {
                byte[] buffer = new byte[(int) file.length()];
                int read = input.read(buffer);
                if (read <= 0) return "";
                return new String(buffer, 0, read, StandardCharsets.UTF_8);
            } catch (Exception error) {
                Log.w(TAG, "Failed to read spool", error);
                return "";
            }
        }
    }

    public static long size(Context context) {
        synchronized (LOCK) {
            File file = file(context);
            return file.exists() ? file.length() : 0L;
        }
    }

    public static void clear(Context context) {
        synchronized (LOCK) {
            File file = file(context);
            if (file.exists()) file.delete();
        }
    }

    private static File file(Context context) {
        return new File(context.getFilesDir(), FILE_NAME);
    }
}
