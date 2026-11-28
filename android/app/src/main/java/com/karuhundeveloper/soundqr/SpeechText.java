package com.karuhundeveloper.soundqr;

import java.util.ArrayList;
import java.util.List;

/** Indonesian number spelling and speech-template filling, mirrored from app/lib/tts/terbilang.ts. */
public final class SpeechText {

    private static final String[] SATUAN = {
        "",
        "satu",
        "dua",
        "tiga",
        "empat",
        "lima",
        "enam",
        "tujuh",
        "delapan",
        "sembilan",
        "sepuluh",
        "sebelas",
    };

    private static final String[] SKALA = { "", "ribu", "juta", "miliar", "triliun" };

    private SpeechText() {}

    private static String duaDigit(int n) {
        if (n <= 11) return SATUAN[n];
        if (n < 20) return SATUAN[n - 10] + " belas";

        int puluh = n / 10;
        int sisa = n % 10;
        String depan = SATUAN[puluh] + " puluh";
        return sisa > 0 ? depan + " " + SATUAN[sisa] : depan;
    }

    private static String tigaDigit(int n) {
        int ratus = n / 100;
        int sisa = n % 100;
        List<String> parts = new ArrayList<>();

        if (ratus == 1) parts.add("seratus");
        else if (ratus > 1) parts.add(SATUAN[ratus] + " ratus");

        if (sisa > 0) parts.add(duaDigit(sisa));
        return join(parts, " ");
    }

    public static String terbilang(long value) {
        if (value == 0) return "nol";

        boolean negative = value < 0;
        long absolute = Math.abs(value);

        if (absolute > 999_999_999_999_999L) {
            return Long.toString(absolute);
        }

        List<Integer> groups = new ArrayList<>();
        long rest = absolute;
        while (rest > 0) {
            groups.add((int) (rest % 1000));
            rest /= 1000;
        }

        List<String> parts = new ArrayList<>();
        for (int index = groups.size() - 1; index >= 0; index -= 1) {
            int group = groups.get(index);
            if (group == 0) continue;

            if (index == 1 && group == 1) {
                parts.add("seribu");
                continue;
            }

            String scale = index < SKALA.length ? SKALA[index] : "";
            parts.add((tigaDigit(group) + " " + scale).trim());
        }

        String result = join(parts, " ").replaceAll("\\s+", " ").trim();
        return negative ? "minus " + result : result;
    }

    public static String spokenAmount(long amount, boolean withRupiah) {
        String words = terbilang(amount);
        return withRupiah ? words + " rupiah" : words;
    }

    public static String build(
        String template,
        long amount,
        String source,
        String sender,
        boolean withRupiah
    ) {
        String safeTemplate = template == null || template.isEmpty() ? "{amount} telah diterima" : template;
        String result = safeTemplate
            .replace("{amount}", spokenAmount(amount, withRupiah))
            .replace("{amount_only}", terbilang(amount))
            .replace("{source}", source == null ? "" : source.trim())
            .replace("{sender}", sender == null ? "" : sender.trim());

        return result
            .replaceAll("\\s+", " ")
            .replaceAll("\\s+([,.!?])", "$1")
            .trim();
    }

    private static String join(List<String> values, String separator) {
        StringBuilder builder = new StringBuilder();
        for (int index = 0; index < values.size(); index += 1) {
            if (index > 0) builder.append(separator);
            builder.append(values.get(index));
        }
        return builder.toString();
    }
}
