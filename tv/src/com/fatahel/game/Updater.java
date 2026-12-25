package com.fatahel.game;

import android.content.SharedPreferences;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * التحديث التلقائي: يقرأ latest.json من مستودع اللعبة، وإذا فيه نسخة أحدث ينزل ملفاتها ويتأكد من كل ملف (المقاس وsha256).
 * النسخة الجديدة ما تنحسب إلا إذا نزلت كاملة. وإذا ما اشتغلت، نرجع للنسخة اللي قبلها وما ننزلها مرة ثانية.
 */
final class Updater {
    static final String BUILT_IN = "file:///android_asset/index.html";
    /** نتيجة آخر تشييك: نزلت نسخة، أو عندنا الأحدث، أو ما قدرنا ننزل، أو التحديث يبي تطبيق أحدث. */
    static final String NEW = "new", LATEST = "latest", OFFLINE = "offline", OLD_APP = "app";
    private static final int MAX_TOTAL = 20 << 20, MAX_FILES = 200, MAX_TRIES = 3;
    private final File root;
    private final SharedPreferences prefs;
    private final String base;
    private final int bundled, app;
    private volatile boolean reached;
    private volatile String result = LATEST;

    /** base: رابط مجلد التحديثات وينتهي بـ/. bundled: رقم نسخة اللعبة اللي داخل التطبيق. app: رقم نسخة التطبيق نفسه. */
    Updater(File root, SharedPreferences prefs, String base, int bundled, int app) {
        this.root = root;
        this.prefs = prefs;
        this.base = base;
        this.bundled = bundled;
        this.app = app;
    }

    private File dir(int v) { return new File(root, "v" + v); }

    private boolean usable(int v) { return v > bundled && new File(dir(v), "index.html").isFile(); }

    /** أحدث نسخة عندنا تشتغل. */
    int current() {
        int v = prefs.getInt("installed", 0);
        return usable(v) ? v : bundled;
    }

    static String page(File dir) { return "file://" + new File(dir, "index.html").getAbsolutePath(); }

    /** الصفحة اللي نفتحها. نعد المحاولات: نسخة علّقت التلفزيون ثلاث مرات قبل ما تشتغل نتركها. */
    String open() {
        int v = current();
        if (v == bundled) return BUILT_IN;
        int tries = prefs.getInt("tries", 0);
        if (tries >= MAX_TRIES) { reject(); return open(); }
        prefs.edit().putInt("tries", tries + 1).commit();
        return page(dir(v));
    }

    /** فيه نسخة نزلت غير الصفحة المفتوحة الحين؟ */
    boolean newerThan(String page) {
        int v = current();
        return v != bundled && !page(dir(v)).equals(page);
    }

    /** النسخة المفتوحة اشتغلت: نعتمدها ونمسح القديمة. */
    void worked() {
        int v = current();
        prefs.edit().putInt("tries", 0).putInt("good", v).commit();
        File[] old = root.listFiles();
        if (old != null) for (File f : old) if (!f.equals(dir(v))) wipe(f);
    }

    /** النسخة المفتوحة ما اشتغلت. ترجع true إذا فيه نسخة ثانية نفتحها. */
    boolean reject() {
        int v = current();
        if (v == bundled) return false;
        int good = prefs.getInt("good", 0);
        prefs.edit().putInt("rejected", v).putInt("installed", good < v ? good : 0).putInt("tries", 0).commit();
        wipe(dir(v));
        return true;
    }

    /** آخر تشييك وصل للمستودع؟ (false يعني ما فيه نت) */
    boolean reached() { return reached; }

    String result() { return result; }

    boolean check() { return check(false); }

    /** يشيّك وينزل. ترجع true إذا نزلت نسخة جديدة. تشتغل بعيد عن الشاشة لأنها تنتظر النت.
     *  force: طلبها اللاعب من الزر، فنجرب حتى النسخة اللي ما اشتغلت قبل. */
    synchronized boolean check(boolean force) {
        reached = base.isEmpty(); // بدون رابط: التحديث مقفول وما نعيد المحاولة
        result = LATEST;
        if (reached) return false;
        result = OFFLINE;
        File tmp = new File(root, "tmp");
        try {
            JSONObject m = new JSONObject(new String(get("latest.json", 256 << 10), "UTF-8"));
            reached = true;
            int v = m.getInt("version");
            boolean tooNew = m.optInt("minApp", 1) > app;
            if (v <= current() || tooNew || !force && v <= prefs.getInt("rejected", 0)) { result = v > current() && tooNew ? OLD_APP : LATEST; return false; }
            JSONArray files = m.getJSONArray("files");
            if (files.length() > MAX_FILES) return false;
            wipe(tmp);
            if (!tmp.mkdirs()) return false;
            int total = 0;
            boolean index = false;
            for (int i = 0; i < files.length(); i++) {
                JSONObject f = files.getJSONObject(i);
                String name = f.getString("name");
                int size = f.getInt("size");
                if (!name.matches("[A-Za-z0-9_-]+(\\.[A-Za-z0-9_-]+)+") || size < 0 || (total += size) > MAX_TOTAL) throw new IOException("bad entry");
                byte[] data = get("v" + v + "/" + name, size);
                if (data.length != size || !sha256(data).equalsIgnoreCase(f.getString("sha256"))) throw new IOException("bad file " + name);
                FileOutputStream out = new FileOutputStream(new File(tmp, name));
                try { out.write(data); out.getFD().sync(); } finally { out.close(); }
                index |= name.equals("index.html");
            }
            if (!index) throw new IOException("no index");
            wipe(dir(v));
            if (!tmp.renameTo(dir(v))) throw new IOException("rename");
            if (!prefs.edit().putInt("installed", v).putInt("tries", 0).commit()) return false;
            result = NEW;
            return true;
        } catch (Exception e) { // ما فيه نت أو الملف ناقص: نكمل على اللي عندنا
            wipe(tmp);
            return false;
        }
    }

    private byte[] get(String path, int max) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(base + path).openConnection();
        try {
            c.setConnectTimeout(10000);
            c.setReadTimeout(15000);
            c.setUseCaches(false);
            if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
            InputStream in = c.getInputStream();
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            for (int n; (n = in.read(b)) > 0; ) {
                out.write(b, 0, n);
                if (out.size() > max) throw new IOException("too big");
            }
            return out.toByteArray();
        } finally {
            c.disconnect();
        }
    }

    static String sha256(byte[] data) throws Exception {
        StringBuilder s = new StringBuilder();
        for (byte b : MessageDigest.getInstance("SHA-256").digest(data)) s.append(String.format("%02x", b & 255));
        return s.toString();
    }

    private static void wipe(File f) {
        File[] in = f.listFiles();
        if (in != null) for (File x : in) wipe(x);
        f.delete();
    }
}
