package com.karuhundeveloper.soundqr;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Port of app/lib/notif/parser.ts and amount.ts for the background listener. */
public final class NotificationParser {

    public static final int MATCH_THRESHOLD = 50;

    private static final Pattern CURRENCY_PATTERN = Pattern.compile(
        "(?:rp\\.?|idr)\\s*([0-9][0-9.,\\s]*)",
        Pattern.CASE_INSENSITIVE
    );
    private static final Pattern LABEL_PATTERN = Pattern.compile(
        "(?:sebesar|nominal|jumlah|total)\\s*:?\\s*(?:rp\\.?|idr)?\\s*([0-9][0-9.,]*)",
        Pattern.CASE_INSENSITIVE
    );
    private static final Pattern SUFFIX_PATTERN = Pattern.compile(
        "([0-9]+(?:[.,][0-9]+)?)\\s*(rb|ribu|jt|juta|k)\\b",
        Pattern.CASE_INSENSITIVE
    );
    private static final Pattern PLAIN_PATTERN = Pattern.compile(
        "\\b([0-9]{1,3}(?:[.,][0-9]{3})+|[0-9]{4,})(?:[.,][0-9]{2})?\\b"
    );
    private static final Pattern POSITIVE_CONTEXT = Pattern.compile(
        "(masuk|diterima|menerima|bertambah|pembayaran|qris|transfer masuk|received|paid|berhasil)"
    );
    private static final Pattern NEGATIVE_CONTEXT = Pattern.compile(
        "(saldo|sisa|tagihan|keluar|kirim|top up|topup|biaya|admin|otp|kode verifikasi|pin|password)"
    );
    private static final Pattern OUTGOING_PATTERN = Pattern.compile(
        "(kamu (berhasil )?(mengirim|transfer)|berhasil dikirim|transfer ke|pembayaran ke|telah keluar|keluar sebesar|dana keluar)"
    );
    private static final Pattern OTP_PATTERN = Pattern.compile(
        "(otp|kode verifikasi|kode rahasia|password|pin kamu)"
    );
    private static final Pattern SENDER_STOP_WORDS = Pattern.compile(
        "\\s+(?:telah|berhasil|pada|dengan|sebesar|senilai|melalui|untuk|ke|di)\\b.*$",
        Pattern.CASE_INSENSITIVE
    );
    private static final Pattern SENDER_FALLBACK = Pattern.compile(
        "\\bdari\\s+([A-Za-z][A-Za-z .'-]{1,40})",
        Pattern.CASE_INSENSITIVE
    );
    private static final Pattern CURRENCY_HINT = Pattern.compile("(rp\\.?|idr)", Pattern.CASE_INSENSITIVE);
    private static final Pattern QRIS_HINT = Pattern.compile("\\bqris\\b");
    private static final Pattern INCOMING_HINT = Pattern.compile(
        "\\b(masuk|diterima|menerima|bertambah|received)\\b"
    );

    public static final class Result {

        public final boolean matched;
        public final Long amount;
        public final String sender;
        public final int confidence;
        public final String kind;
        public final String direction;
        public final String text;
        public final String templateLabel;

        Result(
            boolean matched,
            Long amount,
            String sender,
            int confidence,
            String kind,
            String direction,
            String text,
            String templateLabel
        ) {
            this.matched = matched;
            this.amount = amount;
            this.sender = sender;
            this.confidence = confidence;
            this.kind = kind;
            this.direction = direction;
            this.text = text;
            this.templateLabel = templateLabel;
        }
    }

    private static final class Candidate {

        final long value;
        final String raw;
        final int index;
        final int score;

        Candidate(long value, String raw, int index, int score) {
            this.value = value;
            this.raw = raw;
            this.index = index;
            this.score = score;
        }
    }

    private NotificationParser() {}

    public static Result parse(
        String title,
        String text,
        String bigText,
        String subText,
        SoundQrConfig.Source source,
        SoundQrConfig config,
        List<NotificationTemplate> templates,
        String sensitivity
    ) {
        NotificationTemplate template = null;

        if (source != null) {
            template = NotificationTemplate.findById(templates, source.templateId);
        }
        if (template == null && source != null) {
            template = NotificationTemplate.findForPackage(templates, source.packageName);
        }
        if (template == null) {
            template = NotificationTemplate.generic(templates);
        }
        if (template == null) {
            template = NotificationTemplate.generic(new ArrayList<>());
        }
        if (template != null && source != null && source.custom != null) {
            template = template.withCustom(source.custom);
        }

        String combined = normalizeText(joinNonEmpty(title, text, bigText, subText));
        String lower = normalizeForMatch(combined);
        String templateKind = template == null ? "unknown" : template.kind;

        if (combined.isEmpty()) {
            return fail(templateKind, combined, "unknown");
        }
        if (looksLikeOtp(lower)) {
            return fail(templateKind, combined, "unknown");
        }
        if (isOutgoing(lower)) {
            return fail(templateKind, combined, "out");
        }

        if (template != null) {
            for (String word : template.excludes) {
                if (!word.isEmpty() && lower.contains(word.toLowerCase(Locale.ROOT))) {
                    return fail(templateKind, combined, "out");
                }
            }
        }

        String trigger = null;
        if (template != null) {
            for (String word : template.triggers) {
                if (!word.isEmpty() && lower.contains(word.toLowerCase(Locale.ROOT))) {
                    trigger = word;
                    break;
                }
            }
        }

        Long customAmount = extractWithCustomPattern(template == null ? null : template.amountPattern, combined);
        Candidate candidate = pickAmount(combined);
        Long amount = customAmount != null ? customAmount : candidate == null ? null : candidate.value;

        if (amount == null) {
            return fail(templateKind, combined, "unknown");
        }

        String sender = template == null ? null : extractSender(template, combined);
        boolean hasCurrency = CURRENCY_HINT.matcher(combined).find();
        boolean hasQris = QRIS_HINT.matcher(lower).find();
        boolean hasIncoming = INCOMING_HINT.matcher(lower).find();

        int confidence = 35;
        if (trigger != null) confidence += 25;
        else confidence -= 20;
        if (hasCurrency) confidence += 10;
        if (hasQris) confidence += 10;
        if (sender != null) confidence += 10;
        if (hasIncoming) confidence += 5;
        confidence = Math.max(0, Math.min(100, confidence));

        boolean matched = confidence >= MATCH_THRESHOLD;
        String kind = hasQris ? "qris" : (templateKind == null || templateKind.isEmpty() ? "unknown" : templateKind);

        return new Result(matched, amount, sender, confidence, kind, "in", combined, template == null ? "" : template.label);
    }

    public static String shouldAnnounce(Result parsed, String sensitivity, boolean reviewLowConfidence) {
        if (!parsed.matched || parsed.amount == null) {
            return reviewLowConfidence ? "review" : "ignore";
        }

        int threshold = "strict".equals(sensitivity) ? 75 : 60;
        return parsed.confidence >= threshold ? "announce" : "review";
    }

    public static String normalizeText(String value) {
        if (value == null) return "";
        return value
            .replace('\u00a0', ' ')
            .replaceAll("[\\u200b-\\u200d\\ufeff]", "")
            .replaceAll("\\s+", " ")
            .trim();
    }

    public static String normalizeForMatch(String value) {
        return normalizeText(value).toLowerCase(Locale.ROOT);
    }

    private static Result fail(String kind, String text, String direction) {
        return new Result(false, null, null, 0, kind, direction, text, "");
    }

    private static String joinNonEmpty(String... values) {
        StringBuilder builder = new StringBuilder();
        for (String value : values) {
            if (value == null || value.trim().isEmpty()) continue;
            if (builder.length() > 0) builder.append(' ');
            builder.append(value.trim());
        }
        return builder.toString();
    }

    private static boolean looksLikeOtp(String lower) {
        return OTP_PATTERN.matcher(lower).find();
    }

    private static boolean isOutgoing(String lower) {
        return OUTGOING_PATTERN.matcher(lower).find();
    }

    private static Long extractWithCustomPattern(String pattern, String text) {
        if (pattern == null || pattern.isEmpty()) return null;
        try {
            Matcher matcher = Pattern.compile(pattern, Pattern.CASE_INSENSITIVE).matcher(text);
            if (!matcher.find()) return null;
            String raw = matcher.groupCount() > 0 && matcher.group(1) != null ? matcher.group(1) : matcher.group();
            return normalizeNumber(raw, null);
        } catch (Exception ignored) {
            return null;
        }
    }

    private static String extractSender(NotificationTemplate template, String text) {
        for (String pattern : template.senderPatterns) {
            try {
                Matcher matcher = Pattern.compile(pattern, Pattern.CASE_INSENSITIVE).matcher(text);
                if (matcher.find() && matcher.groupCount() > 0 && matcher.group(1) != null) {
                    String sender = cleanSender(matcher.group(1));
                    if (sender != null) return sender;
                }
            } catch (Exception ignored) {
                // Ignore a broken custom pattern; the rest of the template still works.
            }
        }

        Matcher fallback = SENDER_FALLBACK.matcher(text);
        return fallback.find() ? cleanSender(fallback.group(1)) : null;
    }

    private static String cleanSender(String raw) {
        String value = raw.split("\n", -1)[0];
        value = value.split("[.,!?]", 2)[0];
        value = SENDER_STOP_WORDS.matcher(value).replaceFirst("").trim();
        value = value.replaceAll("\\s+", " ");
        if (value.length() < 2) return null;
        return value.length() > 40 ? value.substring(0, 40) : value;
    }

    private static Long normalizeNumber(String raw, String unit) {
        String cleaned = raw.replaceAll("\\s", "").replaceAll("[^\\d.,]", "");
        if (cleaned.isEmpty()) return null;

        String lowerUnit = unit == null ? "" : unit.toLowerCase(Locale.ROOT);
        double multiplier = 1;
        if ("rb".equals(lowerUnit) || "ribu".equals(lowerUnit) || "k".equals(lowerUnit)) multiplier = 1_000;
        else if ("jt".equals(lowerUnit) || "juta".equals(lowerUnit)) multiplier = 1_000_000;

        int lastDot = cleaned.lastIndexOf('.');
        int lastComma = cleaned.lastIndexOf(',');
        String normalized = cleaned;

        if (lastDot >= 0 && lastComma >= 0) {
            if (lastDot > lastComma) {
                normalized = cleaned.replace(",", "");
            } else {
                normalized = cleaned.replace(".", "").replaceFirst(",", ".");
            }
        } else if (lastDot >= 0 || lastComma >= 0) {
            String separator = lastDot >= 0 ? "." : ",";
            String[] parts = cleaned.split(Pattern.quote(separator), -1);
            String fraction = parts.length == 0 ? "" : parts[parts.length - 1];

            if (parts.length > 2) {
                normalized = cleaned.replace(separator, "");
            } else if (fraction.length() == 3 && multiplier == 1) {
                normalized = cleaned.replace(separator, "");
            } else if (".".equals(separator)) {
                normalized = cleaned;
            } else {
                normalized = cleaned.replace(",", ".");
            }
        }

        try {
            double parsed = Double.parseDouble(normalized);
            if (!Double.isFinite(parsed)) return null;
            double result = parsed * multiplier;
            if (result < 1 || result > 999_999_999_999D) return null;
            return Math.round(result);
        } catch (NumberFormatException ignored) {
            return null;
        }
    }

    private static List<Candidate> extractAmountCandidates(String text) {
        List<Candidate> candidates = new ArrayList<>();
        Set<String> seen = new HashSet<>();

        Matcher currency = CURRENCY_PATTERN.matcher(text);
        while (currency.find()) {
            String raw = currency.group(1) == null ? "" : currency.group(1).trim();
            Long value = normalizeNumber(raw, null);
            if (value == null) continue;
            push(candidates, seen, value, currency.group(), currency.start(), 4 + contextScore(text, currency.start(), currency.group()));
        }

        Matcher label = LABEL_PATTERN.matcher(text);
        while (label.find()) {
            String raw = label.group(1) == null ? "" : label.group(1).trim();
            Long value = normalizeNumber(raw, null);
            if (value == null) continue;
            push(candidates, seen, value, label.group(), label.start(), 3 + contextScore(text, label.start(), label.group()));
        }

        Matcher suffix = SUFFIX_PATTERN.matcher(text);
        while (suffix.find()) {
            Long value = normalizeNumber(suffix.group(1), suffix.group(2));
            if (value == null) continue;
            push(candidates, seen, value, suffix.group(), suffix.start(), 2 + contextScore(text, suffix.start(), suffix.group()));
        }

        Matcher plain = PLAIN_PATTERN.matcher(text);
        while (plain.find()) {
            String raw = plain.group();
            Long value = normalizeNumber(raw, null);
            if (value == null) continue;
            int hasThousands = raw.matches(".*[.,].*") ? 1 : 0;
            push(candidates, seen, value, raw, plain.start(), hasThousands + contextScore(text, plain.start(), raw));
        }

        return candidates;
    }

    private static void push(
        List<Candidate> candidates,
        Set<String> seen,
        long value,
        String raw,
        int index,
        int score
    ) {
        String key = index + ":" + value;
        if (!seen.add(key)) return;
        candidates.add(new Candidate(value, raw, index, score));
    }

    private static int contextScore(String text, int index, String raw) {
        String before = normalizeForMatch(text.substring(Math.max(0, index - 45), index));
        int afterStart = Math.min(text.length(), index + raw.length());
        int afterEnd = Math.min(text.length(), afterStart + 45);
        String after = normalizeForMatch(text.substring(afterStart, afterEnd));
        String context = before + " " + after;

        int score = 0;
        if (POSITIVE_CONTEXT.matcher(context).find()) score += 3;
        if (NEGATIVE_CONTEXT.matcher(context).find()) score -= 5;
        if (raw.replaceAll("[.,\\s]", "").matches("^0\\d{5,}$")) score -= 4;
        return score;
    }

    private static Candidate pickAmount(String text) {
        List<Candidate> candidates = extractAmountCandidates(text);
        if (candidates.isEmpty()) return null;

        Candidate best = candidates.get(0);
        for (Candidate current : candidates) {
            if (current.score > best.score) best = current;
            else if (current.score == best.score && current.value > best.value) best = current;
        }
        return best;
    }
}
