package de.wattpit.app;

import android.content.Context;
import android.content.SharedPreferences;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** Reader authorization is scoped to the paired plant. The central handset always remains eligible. */
final class RollerReaders {
    static final class Device {
        final String id;
        final String name;

        Device(String id, String name) {
            this.id = id;
            this.name = name;
        }
    }

    private final SharedPreferences preferences;
    private final String group;

    RollerReaders(Context context, String group) {
        preferences = context.getSharedPreferences("autarpie-roller-readers", Context.MODE_PRIVATE);
        this.group = group;
    }

    void seen(String id, String name) {
        if (!id.matches("[A-Za-z0-9_-]{16}") || group.isEmpty()) return;
        String key = group + ".device." + id;
        String label = name.trim().replaceAll("\\p{Cntrl}", "");
        if (label.isEmpty()) label = "Anzeigehandy";
        if (label.length() > 60) label = label.substring(0, 60);
        if (!label.equals(preferences.getString(key, ""))) preferences.edit().putString(key, label).apply();
    }

    List<Device> devices() {
        ArrayList<Device> devices = new ArrayList<>();
        String prefix = group + ".device.";
        for (String key : preferences.getAll().keySet()) {
            if (key.startsWith(prefix)) devices.add(new Device(key.substring(prefix.length()), preferences.getString(key, "Anzeigehandy")));
        }
        Collections.sort(devices, (one, other) -> {
            int byName = one.name.compareToIgnoreCase(other.name);
            return byName != 0 ? byName : one.id.compareTo(other.id);
        });
        return devices;
    }

    boolean all() { return preferences.getBoolean(group + ".all", true); }

    boolean selected(String id) { return preferences.getStringSet(group + ".allowed", Collections.emptySet()).contains(id); }

    String priority() { return preferences.getString(group + ".priority", ""); }

    boolean allows(String id) {
        if (!priority().isEmpty()) return priority().equals(id) && preferences.contains(group + ".device." + id);
        return preferences.contains(group + ".device." + id) && (all() || selected(id)); }

    boolean save(boolean all, java.util.Set<String> allowed) {
        return save(all, allowed, "");
    }

    boolean canSwitch(String id) {
        return !group.isEmpty() && preferences.contains(group+".device."+id)
            && preferences.getStringSet(group+".switch", Collections.emptySet()).contains(id);
    }
    boolean save(boolean all, java.util.Set<String> allowed, String priority) {
        return save(all, allowed, priority, preferences.getStringSet(group+".switch", Collections.emptySet()));
    }
    boolean save(boolean all, java.util.Set<String> allowed, String priority, java.util.Set<String> operators) {
        if (!priority.isEmpty() && !preferences.contains(group + ".device." + priority)) return false;
        return preferences.edit().putStringSet(group+".switch",operators).putString(group + ".priority", priority).putBoolean(group + ".all", all).putStringSet(group + ".allowed", allowed).commit();
    }
}
