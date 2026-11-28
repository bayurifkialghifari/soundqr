package com.karuhundeveloper.soundqr;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

/** A notification preset from shared/notification-templates.json. */
public final class NotificationTemplate {

    public final String id;
    public final String label;
    public final List<String> packages;
    public final List<String> triggers;
    public final List<String> excludes;
    public final List<String> senderPatterns;
    public final String amountPattern;
    public final String kind;

    private NotificationTemplate(
        String id,
        String label,
        List<String> packages,
        List<String> triggers,
        List<String> excludes,
        List<String> senderPatterns,
        String amountPattern,
        String kind
    ) {
        this.id = id;
        this.label = label;
        this.packages = packages;
        this.triggers = triggers;
        this.excludes = excludes;
        this.senderPatterns = senderPatterns;
        this.amountPattern = amountPattern;
        this.kind = kind;
    }

    public static List<NotificationTemplate> parse(JSONArray array) {
        List<NotificationTemplate> result = new ArrayList<>();
        if (array == null) return result;

        for (int index = 0; index < array.length(); index += 1) {
            JSONObject item = array.optJSONObject(index);
            if (item == null) continue;

            String amountPattern = item.optString("amountPattern", "");
            result.add(
                new NotificationTemplate(
                    item.optString("id", ""),
                    item.optString("label", ""),
                    strings(item.optJSONArray("packages")),
                    strings(item.optJSONArray("triggers")),
                    strings(item.optJSONArray("excludes")),
                    strings(item.optJSONArray("senderPatterns")),
                    amountPattern.isEmpty() ? null : amountPattern,
                    item.optString("kind", "unknown")
                )
            );
        }
        return result;
    }

    public static NotificationTemplate findById(List<NotificationTemplate> templates, String id) {
        if (id == null || id.isEmpty()) return null;
        for (NotificationTemplate template : templates) {
            if (id.equals(template.id)) return template;
        }
        return null;
    }

    public static NotificationTemplate findForPackage(List<NotificationTemplate> templates, String packageName) {
        if (packageName == null) return null;
        for (NotificationTemplate template : templates) {
            if (template.packages.contains(packageName)) return template;
        }
        return null;
    }

    public static NotificationTemplate generic(List<NotificationTemplate> templates) {
        for (NotificationTemplate template : templates) {
            if ("generic".equals(template.id)) return template;
        }
        return templates.isEmpty() ? null : templates.get(0);
    }

    /** Mirrors mergeCustomRule() in app/lib/notif/templates.ts. */
    public NotificationTemplate withCustom(JSONObject custom) {
        if (custom == null) return this;

        List<String> customTriggers = strings(custom.optJSONArray("triggers"));
        List<String> customExcludes = strings(custom.optJSONArray("excludes"));
        List<String> customSenders = strings(custom.optJSONArray("senderPatterns"));
        String customAmount = custom.optString("amountPattern", "").trim();

        Set<String> mergedExcludes = new LinkedHashSet<>(excludes);
        mergedExcludes.addAll(customExcludes);

        return new NotificationTemplate(
            id,
            label,
            packages,
            customTriggers.isEmpty() ? triggers : customTriggers,
            new ArrayList<>(mergedExcludes),
            customSenders.isEmpty() ? senderPatterns : customSenders,
            customAmount.isEmpty() ? null : customAmount,
            kind
        );
    }

    private static List<String> strings(JSONArray array) {
        List<String> result = new ArrayList<>();
        if (array == null) return result;
        for (int index = 0; index < array.length(); index += 1) {
            String value = array.optString(index, "");
            if (!value.isEmpty()) result.add(value);
        }
        return result;
    }
}
