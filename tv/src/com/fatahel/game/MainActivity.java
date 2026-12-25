package com.fatahel.game;

import android.app.Activity;
import android.graphics.Color;
import android.media.AudioManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;
import java.io.File;

/** اللعبة ملء الشاشة. ضغطات الريموت تروح للعبة كأسهم وOK ورجوع، وما فيه سهم ماوس. */
public class MainActivity extends Activity {
    /** الصفحة شغالة إذا الأزرار مرتبطة والشاشة انرسمت. */
    static final String HEALTHY = "!!(window.tvKey&&window.tvBack&&document.querySelector('#app *')&&window.CSS&&CSS.supports('inset','0'))";
    private static final long CHECK_EVERY = 30 * 60 * 1000L, RETRY = 60 * 1000L;
    /** بعد هالوقت بدون أي ضغطة نخلي التلفزيون يشغّل شاشة التوقف، عشان الصورة ما تنطبع على الشاشة. */
    static final long IDLE = 10 * 60 * 1000L;
    private WebView web;
    private Updater updater;
    private String page;
    private boolean ready, checking;
    /** اللاعب ضغط زر التحديث وينتظر الجواب. */
    private boolean asked;
    private long checked = -CHECK_EVERY;
    private int retries;
    private final Handler timer = new Handler(Looper.getMainLooper());
    private final Runnable sleep = new Runnable() {
        @Override
        public void run() { getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); }
    };
    private final Runnable again = new Runnable() {
        @Override
        public void run() { if (ready) update(); }
    };

    /** الشي الوحيد اللي تقدر الصفحة تطلبه من التطبيق: window.FatahelApp.update(). */
    final class Bridge {
        @JavascriptInterface
        public void update() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() { force(); }
            });
        }
    }

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        try {
            web = new WebView(this);
        } catch (RuntimeException e) {
            tooOld();
            return;
        }
        web.setBackgroundColor(Color.rgb(122, 15, 43));
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        if (Build.VERSION.SDK_INT >= 26) try { // أندرويد يلوّن الشاشة كلها إذا عليها التركيز، والإطار الأصفر يكفي
            View.class.getMethod("setDefaultFocusHighlightEnabled", boolean.class).invoke(web, false);
        } catch (Exception ignored) { }
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true); // النسخ اللي تنزل بالتحديث محفوظة في مجلد التطبيق
        s.setBlockNetworkLoads(true); // الصفحة نفسها ما تتصل بالنت، بس Updater
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setUserAgentString(s.getUserAgentString() + " FatahelTV/1.0");
        web.addJavascriptInterface(new Bridge(), "FatahelApp"); // الصفحات كلها من ملفات التطبيق، ما نفتح مواقع
        web.setWebViewClient(new WebViewClient() {
            @Override
            @SuppressWarnings("deprecation")
            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                return true; // اللعبة صفحة وحدة، ما تفتح أي رابط
            }

            @Override
            public void onPageFinished(WebView v, final String url) {
                v.evaluateJavascript(HEALTHY, new ValueCallback<String>() {
                    @Override
                    public void onReceiveValue(String ok) {
                        if (!url.equals(page) || ready) return;
                        if ("true".equals(ok)) { ready = true; updater.worked(); update(); }
                        else if (updater.reject()) load(); // التحديث ما اشتغل: نرجع للي قبله
                        else tooOld();
                    }
                });
            }
        });
        setContentView(web);
        web.requestFocus();
        updater = new Updater(new File(getFilesDir(), "game"), getSharedPreferences("update", MODE_PRIVATE), getString(R.string.update_url), getResources().getInteger(R.integer.game_version), getResources().getInteger(R.integer.app_version));
        load();
    }

    private void load() {
        ready = false;
        asked = false;
        page = updater.open();
        web.loadUrl(page);
    }

    /** نشيّك على نسخة جديدة كل ما انفتحت اللعبة، وكل نص ساعة إذا رجعتوا لها. */
    void update() {
        if (checking || SystemClock.elapsedRealtime() - checked < CHECK_EVERY) { apply(); return; }
        check(false);
    }

    /** زر «حدّثوا اللعبة»: نشيّك الحين بدون انتظار، ونرد على اللاعب بالنتيجة. */
    void force() {
        if (!ready || isFinishing()) return;
        asked = true;
        if (!checking) check(true); // إذا فيه تشييك ماشي، نعيده للاعب أول ما يخلص
    }

    private void check(final boolean force) {
        checking = true;
        checked = SystemClock.elapsedRealtime();
        new Thread(new Runnable() {
            @Override
            public void run() {
                final boolean online = updater.check(force) || updater.reached();
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        checking = false;
                        if (asked && !force && ready && !isFinishing()) { check(true); return; }
                        if (!online) later();
                        if (asked) answer(); else apply();
                    }
                });
            }
        }, "update").start();
    }

    /** نرد على زر التحديث. الجديدة تشتغل على طول، إلا إذا سكّر النافذة وبدأ يلعب. */
    private void answer() {
        asked = false;
        if (!ready || isFinishing()) return;
        final boolean fresh = updater.newerThan(page);
        web.evaluateJavascript("tvUpdate('" + (fresh ? Updater.NEW : updater.result()) + "')", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String ok) {
                if (fresh && "true".equals(ok) && ready && !isFinishing()) load();
            }
        });
    }

    /** التلفزيون توه مشتغل والنت ما شبك للحين: نجرب بعد دقيقة، ثلاث مرات بس. */
    private void later() {
        if (!ready || ++retries > 3) return;
        checked -= CHECK_EVERY - RETRY / 2;
        timer.postDelayed(again, RETRY);
    }

    /** نشغّل النسخة اللي نزلت إذا اللعبة على الشاشة الرئيسية. وسط اللعب ننتظر المرة الجاية. */
    private void apply() {
        if (!ready || checking || isFinishing() || !updater.newerThan(page)) return;
        web.evaluateJavascript("tvIdle()", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String idle) {
                if ("true".equals(idle) && ready && !isFinishing()) load();
            }
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web == null) return;
        web.onResume();
        onUserInteraction();
        retries = 0;
        if (ready) update();
    }

    /** أي ضغطة ترجّع الشاشة شغالة عشر دقايق ثانية. */
    @Override
    public void onUserInteraction() {
        if (web == null) return;
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        timer.removeCallbacks(sleep);
        timer.postDelayed(sleep, IDLE);
    }

    private void tooOld() {
        ready = false;
        TextView t = new TextView(this);
        t.setText(R.string.old_webview);
        t.setTextSize(26);
        t.setTextColor(Color.WHITE);
        t.setGravity(Gravity.CENTER);
        t.setBackgroundColor(Color.rgb(122, 15, 43));
        t.setPadding(80, 80, 80, 80);
        setContentView(t);
    }

    static String keyName(int code) {
        switch (code) {
            case KeyEvent.KEYCODE_DPAD_LEFT: return "ArrowLeft";
            case KeyEvent.KEYCODE_DPAD_RIGHT: return "ArrowRight";
            case KeyEvent.KEYCODE_DPAD_UP: return "ArrowUp";
            case KeyEvent.KEYCODE_DPAD_DOWN: return "ArrowDown";
            case KeyEvent.KEYCODE_DPAD_CENTER:
            case KeyEvent.KEYCODE_ENTER:
            case KeyEvent.KEYCODE_NUMPAD_ENTER:
            case KeyEvent.KEYCODE_BUTTON_A: return "Enter";
            case KeyEvent.KEYCODE_MENU: return "ContextMenu";
            case KeyEvent.KEYCODE_MEDIA_PLAY:
            case KeyEvent.KEYCODE_MEDIA_PAUSE:
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE: return "MediaPlayPause";
            default: return null;
        }
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        int code = e.getKeyCode();
        if (e.getAction() == KeyEvent.ACTION_DOWN) onUserInteraction();
        if (code == KeyEvent.KEYCODE_BACK || code == KeyEvent.KEYCODE_BUTTON_B || code == KeyEvent.KEYCODE_ESCAPE) {
            if (e.getAction() == KeyEvent.ACTION_UP && !e.isCanceled()) back();
            return true;
        }
        String key = keyName(code);
        if (key == null || !ready) return super.dispatchKeyEvent(e);
        if (e.getAction() == KeyEvent.ACTION_DOWN) web.evaluateJavascript("tvKey('" + key + "'," + (e.getRepeatCount() > 0) + ")", null);
        return true;
    }

    /** رجوع: اللعبة ترجع خطوة، ومن الشاشة الرئيسية نطلع. */
    private void back() {
        if (!ready) { finish(); return; }
        web.evaluateJavascript("tvBack()", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String stayed) {
                if (!"true".equals(stayed)) finish();
            }
        });
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    protected void onPause() {
        if (web != null) {
            if (ready) web.evaluateJavascript("tvPause()", null);
            timer.removeCallbacksAndMessages(null);
            web.onPause();
        }
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        if (web != null) { ready = false; web.destroy(); }
        super.onDestroy();
    }
}
