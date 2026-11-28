package com.karuhundeveloper.soundqr;

import android.content.Context;
import android.os.StatFs;
import android.util.Log;
import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.atomic.AtomicBoolean;
import org.apache.commons.compress.archivers.tar.TarArchiveEntry;
import org.apache.commons.compress.archivers.tar.TarArchiveInputStream;
import org.apache.commons.compress.compressors.bzip2.BZip2CompressorInputStream;

/**
 * Downloads the offline neural voice once and keeps it in app storage. The
 * announcement itself never touches the network: after this download the phone
 * can be in airplane mode.
 */
public final class VoiceModel {

    private static final String TAG = "SoundQR";
    private static final String ID = "id_ID-news_tts-medium";
    private static final String ARCHIVE = "vits-piper-" + ID + "-int8.tar.bz2";
    private static final String URL =
        "https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/" + ARCHIVE;
    private static final long ARCHIVE_BYTES = 21_046_435L;
    private static final long MIN_FREE_BYTES = 90L * 1024 * 1024;

    private static final AtomicBoolean downloading = new AtomicBoolean(false);
    private static volatile int progress = 0;

    private VoiceModel() {}

    public interface Listener {
        void onProgress(int percent);

        void onDone(boolean ok, String error);
    }

    public static File dir(Context context) {
        return new File(new File(context.getNoBackupFilesDir(), "tts"), ID);
    }

    public static boolean isReady(Context context) {
        File root = dir(context);
        return new File(root, ID + ".onnx").isFile() &&
            new File(root, "tokens.txt").isFile() &&
            new File(root, "espeak-ng-data/phontab").isFile();
    }

    public static boolean isDownloading() {
        return downloading.get();
    }

    public static int progress() {
        return progress;
    }

    public static void delete(Context context) {
        deleteTree(dir(context));
        progress = 0;
    }

    public static void download(Context context, Listener listener) {
        if (isReady(context)) {
            progress = 100;
            listener.onDone(true, null);
            return;
        }
        if (!downloading.compareAndSet(false, true)) {
            listener.onDone(false, "Unduhan suara masih berjalan.");
            return;
        }

        Context appContext = context.getApplicationContext();
        new Thread(() -> {
            File archive = new File(appContext.getCacheDir(), ARCHIVE);
            try {
                StatFs stat = new StatFs(appContext.getFilesDir().getAbsolutePath());
                if (stat.getAvailableBytes() < MIN_FREE_BYTES) {
                    throw new IllegalStateException("Ruang penyimpanan tidak cukup.");
                }

                progress = 0;
                fetch(URL, archive, listener);
                extract(archive, dir(appContext));

                if (!isReady(appContext)) {
                    deleteTree(dir(appContext));
                    throw new IllegalStateException("Berkas suara tidak lengkap.");
                }

                progress = 100;
                listener.onProgress(100);
                listener.onDone(true, null);
            } catch (Exception error) {
                Log.w(TAG, "Voice download failed", error);
                deleteTree(dir(appContext));
                String message = error.getMessage();
                listener.onDone(false, message == null ? "Unduhan gagal." : message);
            } finally {
                //noinspection ResultOfMethodCallIgnored
                archive.delete();
                downloading.set(false);
            }
        }, "soundqr-voice-download").start();
    }

    private static void fetch(String source, File target, Listener listener) throws Exception {
        HttpURLConnection connection = (HttpURLConnection) new URL(source).openConnection();
        connection.setConnectTimeout(20_000);
        connection.setReadTimeout(60_000);
        connection.setInstanceFollowRedirects(true);
        connection.setRequestProperty("User-Agent", "SoundQR-Android");

        try {
            int status = connection.getResponseCode();
            if (status < 200 || status >= 300) {
                throw new IllegalStateException("Server suara membalas " + status + ".");
            }

            long total = connection.getContentLengthLong();
            if (total <= 0) total = ARCHIVE_BYTES;

            try (
                InputStream input = new BufferedInputStream(connection.getInputStream());
                OutputStream output = new BufferedOutputStream(new FileOutputStream(target))
            ) {
                byte[] buffer = new byte[64 * 1024];
                long read = 0;
                int lastPercent = -1;
                long lastReport = 0;
                int count;
                while ((count = input.read(buffer)) != -1) {
                    output.write(buffer, 0, count);
                    read += count;
                    int percent = (int) Math.min(99, read * 100 / total);
                    long now = System.currentTimeMillis();
                    if (percent != lastPercent && now - lastReport > 250) {
                        lastPercent = percent;
                        lastReport = now;
                        progress = percent;
                        listener.onProgress(percent);
                    }
                }
            }
        } finally {
            connection.disconnect();
        }
    }

    private static void extract(File archive, File destination) throws Exception {
        deleteTree(destination);
        if (!destination.mkdirs() && !destination.isDirectory()) {
            throw new IllegalStateException("Tidak bisa membuat folder suara.");
        }

        String root = destination.getCanonicalPath() + File.separator;
        try (
            InputStream raw = new BufferedInputStream(new java.io.FileInputStream(archive));
            BZip2CompressorInputStream bzip = new BZip2CompressorInputStream(raw);
            TarArchiveInputStream tar = new TarArchiveInputStream(bzip)
        ) {
            TarArchiveEntry entry;
            while ((entry = tar.getNextTarEntry()) != null) {
                String name = entry.getName();
                int slash = name.indexOf('/');
                if (slash < 0 || slash == name.length() - 1) continue;
                String relative = name.substring(slash + 1);
                File target = new File(destination, relative);
                if (!target.getCanonicalPath().startsWith(root)) {
                    throw new IllegalStateException("Arsip suara tidak aman.");
                }

                if (entry.isDirectory()) {
                    //noinspection ResultOfMethodCallIgnored
                    target.mkdirs();
                    continue;
                }

                File parent = target.getParentFile();
                if (parent != null) {
                    //noinspection ResultOfMethodCallIgnored
                    parent.mkdirs();
                }
                try (OutputStream output = new BufferedOutputStream(new FileOutputStream(target))) {
                    byte[] buffer = new byte[64 * 1024];
                    int count;
                    while ((count = tar.read(buffer)) != -1) {
                        output.write(buffer, 0, count);
                    }
                }
            }
        }
    }

    private static void deleteTree(File file) {
        if (file == null || !file.exists()) return;
        File[] children = file.listFiles();
        if (children != null) {
            for (File child : children) deleteTree(child);
        }
        //noinspection ResultOfMethodCallIgnored
        file.delete();
    }
}
