package kr.family.a;

import android.*;
import android.annotation.SuppressLint;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.media.*;
import android.net.Uri;
import android.os.*;
import android.provider.*;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import androidx.core.app.NotificationManagerCompat;
import java.io.*;
import java.util.*;

public class MainActivity extends Activity {
    private static MainActivity me; private WebView web; private ValueCallback<Uri[]> pick; private PermissionRequest mic; private boolean inCall; private Ringtone tune;
    private final Map<Integer, Object[]> saves = new HashMap<>(), opened = new HashMap<>(); private int saveId;
    private List<Uri> shared = new ArrayList<>(); private InputStream reading; // 다른 앱에서 공유받은 사진과 동영상
    private List<Uri> recent = new ArrayList<>(); private final java.util.concurrent.ExecutorService thumbs = java.util.concurrent.Executors.newFixedThreadPool(3);

    static void js(String s) { new Handler(Looper.getMainLooper()).post(() -> { if (me != null) me.web.evaluateJavascript(s, null); }); }

    private static boolean ours(Uri u) { Uri h = Uri.parse(BuildConfig.HOME); return "https".equals(u.getScheme()) && h.getHost().equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith(h.getPath()); }
    private void outside(Uri u) { String s = String.valueOf(u.getScheme()); if (s.equals("https") || s.equals("http") || s.equals("tel") || s.equals("mailto")) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException e) { /* 열 앱 없음 */ } }

    private static String hash(Intent i) { // 알림에서 온 이동이나 초대 링크만 받는다
        String h = i == null ? null : i.getStringExtra("hash"); Uri u = i == null ? null : i.getData();
        if (h == null && u != null && "amessenger".equals(u.getScheme()) && u.getLastPathSegment() != null) h = "join-" + u.getLastPathSegment();
        return h != null && h.matches("[A-Za-z0-9_.\\-]{1,160}") ? h : "";
    }

    private boolean takeShare(Intent i) {
        if (i == null || (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return false; String a = i.getAction(); List<Uri> l = new ArrayList<>();
        try {
            if (Intent.ACTION_SEND.equals(a)) { Uri u = i.getParcelableExtra(Intent.EXTRA_STREAM); if (u != null) l.add(u); }
            else if (Intent.ACTION_SEND_MULTIPLE.equals(a)) { List<Uri> m = i.getParcelableArrayListExtra(Intent.EXTRA_STREAM); if (m != null) for (Uri u : m) if (u != null) l.add(u); }
        } catch (RuntimeException e) { return false; } // 엉뚱한 값을 넣어 보낸 앱
        l.removeIf(u -> !"content".equals(u.getScheme()) || String.valueOf(u.getAuthority()).startsWith(getPackageName())); if (l.isEmpty()) return false; // 앱 안의 파일을 가리키는 주소는 받지 않는다
        synchronized (this) { shared = new ArrayList<>(l.subList(0, Math.min(l.size(), 100))); } android.util.Log.i("share", "got " + l.size()); return true;
    }

    @SuppressLint("SetJavaScriptEnabled") @Override protected void onCreate(Bundle b) {
        super.onCreate(b); me = this; web = new WebView(this); setContentView(web); bars();
        WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(false); s.setAllowContentAccess(true); s.setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "AndroidA");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) { if (ours(r.getUrl())) return false; if (r.isForMainFrame()) outside(r.getUrl()); return true; }
            @Override public void onReceivedError(WebView w, WebResourceRequest r, WebResourceError e) { if (r.isForMainFrame()) waiting("인터넷에 연결되면 다시 열려요."); }
            @Override public void onReceivedHttpError(WebView w, WebResourceRequest r, WebResourceResponse e) { if (r.isForMainFrame()) waiting("앱을 준비하고 있어요. 잠시 뒤 다시 열려요."); }
            @Override public boolean onRenderProcessGone(WebView w, RenderProcessGoneDetail d) { recreate(); return true; }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest r) { // 마이크와 카메라는 하나씩 묻는다
                String[] a = r.getResources(); String need = a.length != 1 ? null : a[0].equals(PermissionRequest.RESOURCE_AUDIO_CAPTURE) ? Manifest.permission.RECORD_AUDIO : a[0].equals(PermissionRequest.RESOURCE_VIDEO_CAPTURE) ? Manifest.permission.CAMERA : null;
                if (need == null || !ours(Uri.parse(BuildConfig.HOME)) || !Uri.parse(BuildConfig.HOME).getHost().equals(r.getOrigin().getHost())) { r.deny(); return; }
                if (checkSelfPermission(need) == PackageManager.PERMISSION_GRANTED) r.grant(a); else { if (mic != null) mic.deny(); mic = r; requestPermissions(new String[]{need}, 2); }
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest r) { if (mic == r) mic = null; }
            @Override public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> c, FileChooserParams p) {
                if (pick != null) pick.onReceiveValue(null); pick = c;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true); String[] t = p.getAcceptTypes();
                if (t == null || t.length == 0 || !"*/*".equals(t[0])) i.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"image/*", "video/*"}); // 파일 보내기에서만 모든 파일
                try { startActivityForResult(i, 3); } catch (ActivityNotFoundException e) { pick = null; return false; } return true;
            }
        });
        if (b == null) takeShare(getIntent());
        String h = hash(getIntent()); web.loadUrl(BuildConfig.HOME + (h.isEmpty() ? "" : "#" + h)); if (h.startsWith("answer-")) { overLock(true); Ring.stop(this, null); }
    }
    private void overLock(boolean on) { if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(on); setTurnScreenOn(on); } } // 잠긴 폰에서 받은 전화는 통화하는 동안만 잠금 위에 보인다
    private void waiting(String t) { // 화면을 못 불러오면 안내를 보이고 스스로 다시 시도
        web.loadDataWithBaseURL(null, "<meta name=viewport content='width=device-width'><style>:root{color-scheme:light dark}body{font:17px sans-serif;text-align:center;padding-top:40vh;color:#7d95a5;background:light-dark(#f3faff,#13283a)}</style>" + t, "text/html", "utf-8", null);
        web.postDelayed(() -> { if (me == this) web.loadUrl(BuildConfig.HOME); }, 6000);
    }
    private void bars() { boolean dark = false; /* 늘 밝은 핑크 */ int c = dark ? 0xFF451D2E : 0xFFFFE3ED; Window w = getWindow(); w.setStatusBarColor(c); w.setNavigationBarColor(c); w.getDecorView().setSystemUiVisibility(dark ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR); web.setBackgroundColor(c); }
    @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); bars(); }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); if (takeShare(i)) { js("window.onShare&&onShare()"); return; } String h = hash(i); if (h.isEmpty()) return; if (h.startsWith("answer-")) { overLock(true); Ring.stop(this, null); } js("location.hash='" + h + "'"); }
    @Override protected void onResume() { super.onResume(); App.visible = true; web.onResume(); js("window.onNative&&onNative()"); NotificationManagerCompat.from(this).cancel("update", 1); }
    @Override protected void onPause() { App.visible = false; super.onPause(); }
    @Override protected void onDestroy() { if (me == this) me = null; if (tune != null) tune.stop(); endCall(); thumbs.shutdownNow(); web.destroy(); super.onDestroy(); }
    @Override public void onBackPressed() { web.evaluateJavascript("(()=>{const x=document.querySelector('.sheetbg,.view');if(x){x.remove();return 1}return location.hash.length>1?2:0})()", v -> { if ("0".equals(v)) moveTaskToBack(true); else if ("2".equals(v)) { if (web.canGoBack()) web.goBack(); else js("location.hash=''"); } }); }

    @Override protected void onActivityResult(int q, int r, Intent d) {
        if (q == 4 || q == 5) { if (r != RESULT_OK || d == null) return; boolean call = q == 5; Uri u = d.getParcelableExtra(RingtoneManager.EXTRA_RINGTONE_PICKED_URI), def = call ? Settings.System.DEFAULT_RINGTONE_URI : Settings.System.DEFAULT_NOTIFICATION_URI;
            App.setSound(this, call, u == null ? "none" : u.equals(def) ? "phone" : u.toString()); js("window.onNative&&onNative()"); return; }
        if (q != 3 || pick == null) return; Uri[] o = null;
        if (r == RESULT_OK && d != null) { if (d.getClipData() != null) { o = new Uri[d.getClipData().getItemCount()]; for (int i = 0; i < o.length; i++) o[i] = d.getClipData().getItemAt(i).getUri(); } else if (d.getData() != null) o = new Uri[]{d.getData()}; }
        pick.onReceiveValue(o); pick = null;
    }
    @Override public void onRequestPermissionsResult(int q, String[] p, int[] g) {
        boolean ok = g.length > 0 && g[0] == PackageManager.PERMISSION_GRANTED;
        if (q == 2 && mic != null) { if (ok) mic.grant(mic.getResources()); else mic.deny(); mic = null; }
        if (q == 6) { boolean any = false; for (int x : g) any |= x == PackageManager.PERMISSION_GRANTED; js("window.onRecent&&onRecent()"); // 두 번 거절하면 폰이 더는 묻지 않으므로 설정을 연다
            if (!any && g.length > 0 && !shouldShowRequestPermissionRationale(p[0])) try { startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); } catch (ActivityNotFoundException e) { /* 없음 */ } }
        if (q == 1) { if (!ok && Build.VERSION.SDK_INT >= 33 && !shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS)) startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName())); js("window.onNative&&onNative()"); }
    }
    private void route(boolean loud) { // 기본은 귀에 대는 수화기, 블루투스나 이어폰이 있으면 그쪽
        AudioManager a = getSystemService(AudioManager.class); a.setMode(AudioManager.MODE_IN_COMMUNICATION);
        if (Build.VERSION.SDK_INT >= 31) { AudioDeviceInfo best = null; int rank = 0; for (AudioDeviceInfo x : a.getAvailableCommunicationDevices()) { int t = x.getType(), n = t == AudioDeviceInfo.TYPE_BUILTIN_SPEAKER ? (loud ? 9 : 1) : t == AudioDeviceInfo.TYPE_BUILTIN_EARPIECE ? 2 : t == AudioDeviceInfo.TYPE_BLUETOOTH_SCO || t == AudioDeviceInfo.TYPE_BLE_HEADSET ? 5 : 4; if (n > rank) { rank = n; best = x; } } if (best != null) a.setCommunicationDevice(best); }
        else a.setSpeakerphoneOn(loud);
    }
    @Override protected void onStop() { super.onStop(); if (!inCall) overLock(false); }
    private void endCall() { overLock(false); if (!inCall) return; inCall = false; stopService(new Intent(this, CallService.class)); AudioManager a = getSystemService(AudioManager.class); if (Build.VERSION.SDK_INT >= 31) a.clearCommunicationDevice(); else a.setSpeakerphoneOn(false); a.setMode(AudioManager.MODE_NORMAL); setVolumeControlStream(AudioManager.USE_DEFAULT_STREAM_TYPE); }

    /** 웹 화면에서 부르는 폰 기능. 우리 주소의 화면만 이 창에 열린다 */
    class Bridge {
        @JavascriptInterface public int version() { return BuildConfig.VERSION_CODE; }
        @JavascriptInterface public void pushKey(String k) { if (k != null && k.matches("[A-Za-z0-9_-]{87}=?")) runOnUiThread(() -> App.register(getApplicationContext(), k.substring(0, 87))); }
        @JavascriptInterface public boolean setBg(String b) { File f = new File(getFilesDir(), "ring.jpg"); if (b == null || b.isEmpty()) return f.delete(); if (b.length() > 6000000) return false; try (OutputStream o = new FileOutputStream(f)) { o.write(Base64.decode(b, Base64.DEFAULT)); return true; } catch (IOException | IllegalArgumentException e) { return false; } }
        @JavascriptInterface public String lastPush() { long t = App.prefs(MainActivity.this).getLong("lastpush", 0); return t == 0 ? "" : String.valueOf(t); }
        @JavascriptInterface public boolean batteryOk() { return getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(getPackageName()); }
        @SuppressLint("BatteryLife") @JavascriptInterface public void askBattery() { runOnUiThread(() -> { try { startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName()))); } catch (ActivityNotFoundException e) { startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)); } }); }
        @JavascriptInterface public String token() { return App.prefs(MainActivity.this).getString("sub", ""); }
        @JavascriptInterface public void setKey(String k) { App.prefs(MainActivity.this).edit().putString("key", k).apply(); }
        @JavascriptInterface public boolean notifyOn() { return NotificationManagerCompat.from(MainActivity.this).areNotificationsEnabled(); }
        @JavascriptInterface public void askNotify() { runOnUiThread(() -> { if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1); else startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName())); }); }
        @JavascriptInterface public boolean needFullScreen() { return Build.VERSION.SDK_INT >= 34 && !getSystemService(NotificationManager.class).canUseFullScreenIntent(); } // 잠긴 폰의 큰 전화 화면
        @JavascriptInterface public void askFullScreen() { runOnUiThread(() -> { try { startActivity(new Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, Uri.parse("package:" + getPackageName()))); } catch (ActivityNotFoundException e) { /* 14 미만 */ } }); }
        @JavascriptInterface public boolean overOk() { return Settings.canDrawOverlays(MainActivity.this); } // 폰을 쓰는 중의 큰 전화 화면
        @JavascriptInterface public void askOver() { runOnUiThread(() -> { try { startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName()))); } catch (ActivityNotFoundException e) { js("toast('이 폰에서는 켤 수 없어요.')"); } }); }
        @JavascriptInterface public void callStart(String t) { runOnUiThread(() -> { inCall = true; setVolumeControlStream(AudioManager.STREAM_VOICE_CALL); try { startForegroundService(new Intent(MainActivity.this, CallService.class).putExtra("title", t)); } catch (RuntimeException e) { /* 화면이 꺼진 직후 */ } route(false); }); }
        @JavascriptInterface public void callEnd() { runOnUiThread(MainActivity.this::endCall); }
        @JavascriptInterface public void speaker(boolean on) { runOnUiThread(() -> route(on)); }
        @JavascriptInterface public void stopRing() { runOnUiThread(() -> Ring.stop(MainActivity.this, null)); }
        @JavascriptInterface public void share(String u) { runOnUiThread(() -> startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, u), "가족 초대"))); }
        // 알림 설정: 소리, 진동, 팝업, 알림 내용. 앱이 꺼져 있을 때도 이대로 알린다
        @JavascriptInterface public void setNotice(String j) { try { org.json.JSONObject o = new org.json.JSONObject(j); App.prefs(MainActivity.this).edit().putBoolean("sound", o.optBoolean("sound", true)).putBoolean("vib", o.optBoolean("vib", true)).putBoolean("popup", o.optBoolean("popup", true)).putString("show", o.optString("show", "all")).putInt("color", color(o.optString("color"))).commit(); App.channel(MainActivity.this, false); App.channel(MainActivity.this, true); } catch (org.json.JSONException e) { /* 잘못된 값은 무시 */ } }
        private int color(String s) { try { return Color.parseColor(s); } catch (RuntimeException e) { return 0xFFC43D75; } }
        @JavascriptInterface public String soundName(String kind) {
            boolean call = "call".equals(kind); String v = App.soundId(MainActivity.this, call); if (v.equals("phone")) return "휴대폰 기본"; if (v.equals("none")) return "소리 없음"; if (v.startsWith("app:")) return (call ? new String[]{"별빛 오르골", "봄소풍", "달빛 피아노", "도헌이톡 오르골", "도헌이톡 전화 왔어요"} : new String[]{"도헌이톡", "딩동댕 도헌이톡", "도헌이 왔어요", "문자 왔어요", "또롱", "물방울", "반짝", "딩동", "콩콩"})[Math.max(0, Math.min(call ? 4 : 8, v.charAt(4) - '1'))];
            try { Ringtone r = RingtoneManager.getRingtone(MainActivity.this, Uri.parse(v)); return r == null ? "휴대폰 기본" : r.getTitle(MainActivity.this); } catch (RuntimeException e) { return "직접 고른 소리"; }
        }
        @JavascriptInterface public String soundId(String kind) { return App.soundId(MainActivity.this, "call".equals(kind)); }
        @JavascriptInterface public void setSound(String kind, String v) { if (v != null && v.matches("app:[1-9]|phone|none")) App.setSound(MainActivity.this, "call".equals(kind), v); }
        @JavascriptInterface public void pickSound(String kind) { runOnUiThread(() -> { boolean call = "call".equals(kind); Uri def = call ? Settings.System.DEFAULT_RINGTONE_URI : Settings.System.DEFAULT_NOTIFICATION_URI;
            Intent i = new Intent(RingtoneManager.ACTION_RINGTONE_PICKER).putExtra(RingtoneManager.EXTRA_RINGTONE_TYPE, call ? RingtoneManager.TYPE_RINGTONE : RingtoneManager.TYPE_NOTIFICATION).putExtra(RingtoneManager.EXTRA_RINGTONE_TITLE, call ? "전화 벨소리" : "알림음").putExtra(RingtoneManager.EXTRA_RINGTONE_SHOW_DEFAULT, true).putExtra(RingtoneManager.EXTRA_RINGTONE_SHOW_SILENT, true).putExtra(RingtoneManager.EXTRA_RINGTONE_DEFAULT_URI, def).putExtra(RingtoneManager.EXTRA_RINGTONE_EXISTING_URI, App.sound(MainActivity.this, call));
            try { startActivityForResult(i, call ? 5 : 4); } catch (ActivityNotFoundException e) { js("toast('이 폰에서는 소리를 고를 수 없어요.')"); } }); }
        @JavascriptInterface public void playSound(String kind) { runOnUiThread(() -> {
            if (tune != null) tune.stop(); tune = null; boolean call = "call".equals(kind); Uri u = App.sound(MainActivity.this, call); if (u == null) return;
            try { tune = RingtoneManager.getRingtone(MainActivity.this, u); if (tune == null) return; tune.setAudioAttributes(new AudioAttributes.Builder().setUsage(call ? AudioAttributes.USAGE_NOTIFICATION_RINGTONE : AudioAttributes.USAGE_NOTIFICATION).build()); if (Build.VERSION.SDK_INT >= 28) tune.setLooping(call); tune.play(); } catch (RuntimeException e) { tune = null; /* 지워진 소리 파일 */ }
        }); }
        @JavascriptInterface public void stopSound() { runOnUiThread(() -> { if (tune != null) tune.stop(); tune = null; }); }
        @JavascriptInterface public void install() { runOnUiThread(() -> Updater.start(MainActivity.this)); } // 새 앱을 받아 바로 설치
        @JavascriptInterface public void openApk() { runOnUiThread(() -> outside(Uri.parse(BuildConfig.APK))); }
        // 최근 사진: 폰의 새 사진과 동영상을 작은 그림으로 보여 주고, 고른 것만 공유받은 파일처럼 읽어 간다
        @JavascriptInterface public String recentOk() { // yes 모두, some 고른 것만, no 아직
            int v = Build.VERSION.SDK_INT; if (v < 33) return has(Manifest.permission.READ_EXTERNAL_STORAGE) ? "yes" : "no"; if (has(Manifest.permission.READ_MEDIA_IMAGES)) return "yes"; return v >= 34 && has(Manifest.permission.READ_MEDIA_VISUAL_USER_SELECTED) ? "some" : "no";
        }
        private boolean has(String p) { return checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }
        @JavascriptInterface public void askRecent() { runOnUiThread(() -> { int v = Build.VERSION.SDK_INT; requestPermissions(v >= 34 ? new String[]{Manifest.permission.READ_MEDIA_IMAGES, Manifest.permission.READ_MEDIA_VIDEO, Manifest.permission.READ_MEDIA_VISUAL_USER_SELECTED} : v == 33 ? new String[]{Manifest.permission.READ_MEDIA_IMAGES, Manifest.permission.READ_MEDIA_VIDEO} : new String[]{Manifest.permission.READ_EXTERNAL_STORAGE}, 6); }); }
        @JavascriptInterface public String recent(int max) {
            org.json.JSONArray a = new org.json.JSONArray(); if (recentOk().equals("no")) return "[]"; List<Uri> l = new ArrayList<>(); Uri all = MediaStore.Files.getContentUri("external");
            try (android.database.Cursor c = getContentResolver().query(all, new String[]{"_id", "media_type", "duration"}, "media_type IN (1,3) AND _size>0", null, "date_added DESC, _id DESC")) {
                while (c != null && c.moveToNext() && l.size() < Math.min(max, 200)) { boolean v = c.getInt(1) == 3; l.add(ContentUris.withAppendedId(v ? MediaStore.Video.Media.EXTERNAL_CONTENT_URI : MediaStore.Images.Media.EXTERNAL_CONTENT_URI, c.getLong(0))); a.put(new org.json.JSONObject().put("v", v ? 1 : 0).put("d", c.getLong(2))); }
            } catch (Exception e) { android.util.Log.w("recent", e); }
            synchronized (MainActivity.this) { recent = l; } android.util.Log.i("recent", "list " + l.size()); return a.toString();
        }
        @JavascriptInterface public void recentThumb(int n, int turn) { // 준비되면 onThumb 으로 알려 준다
            Uri u; synchronized (MainActivity.this) { if (n < 0 || n >= recent.size()) return; u = recent.get(n); }
            thumbs.execute(() -> { String s = ""; try { android.graphics.Bitmap b = thumb(u); ByteArrayOutputStream o = new ByteArrayOutputStream(); b.compress(android.graphics.Bitmap.CompressFormat.JPEG, 84, o); s = Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP); } catch (Exception | OutOfMemoryError e) { android.util.Log.w("recent", String.valueOf(e)); } android.util.Log.i("recent", "thumb " + s.length()); js("window.onThumb&&onThumb(" + n + "," + turn + ",'" + s + "')"); });
        }
        @SuppressWarnings("deprecation") private android.graphics.Bitmap thumb(Uri u) throws IOException {
            if (Build.VERSION.SDK_INT >= 29) return getContentResolver().loadThumbnail(u, new android.util.Size(320, 320), null); long id = ContentUris.parseId(u);
            android.graphics.Bitmap b = u.toString().contains("video") ? MediaStore.Video.Thumbnails.getThumbnail(getContentResolver(), id, 1, null) : MediaStore.Images.Thumbnails.getThumbnail(getContentResolver(), id, 1, null); if (b == null) throw new IOException("thumb"); return b;
        }
        @JavascriptInterface public int recentPick(String ids) { // "0,3,5" 고른 순서대로
            if (ids == null || !ids.matches("\\d{1,3}(,\\d{1,3}){0,99}")) return 0; List<Uri> l = new ArrayList<>(); synchronized (MainActivity.this) { for (String s : ids.split(",")) { int n = Integer.parseInt(s); if (n < recent.size()) l.add(recent.get(n)); } shared = l; } return l.size();
        }
        // 공유받은 파일 목록과 내용. 웹 화면이 조금씩 읽어 간다
        @JavascriptInterface public String shareList() {
            List<Uri> l; synchronized (MainActivity.this) { l = shared; } org.json.JSONArray a = new org.json.JSONArray();
            for (int n = 0; n < l.size(); n++) try {
                Uri u = l.get(n); String type = getContentResolver().getType(u); if (type == null || !type.matches("(image|video)/[\\w.+-]+")) continue; long size = -1; String name = "";
                try (android.database.Cursor c = getContentResolver().query(u, new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE}, null, null, null)) { if (c != null && c.moveToFirst()) { name = String.valueOf(c.getString(0)); if (!c.isNull(1)) size = c.getLong(1); } } catch (RuntimeException e) { /* 이름이나 크기를 안 알려 주는 앱 */ }
                a.put(new org.json.JSONObject().put("i", n).put("type", type).put("name", name).put("size", size));
            } catch (Exception e) { android.util.Log.w("share", e); }
            return a.toString();
        }
        @JavascriptInterface public synchronized boolean shareOpen(int n) {
            Uri u; synchronized (MainActivity.this) { if (n < 0 || n >= shared.size()) return false; u = shared.get(n); }
            try { if (reading != null) reading.close(); reading = getContentResolver().openInputStream(u); return reading != null; } catch (Exception e) { reading = null; return false; }
        }
        @JavascriptInterface public synchronized String shareRead() { // 빈 글자면 끝, null 이면 실패
            if (reading == null) return null; byte[] b = new byte[786432]; int n = 0;
            try { while (n < b.length) { int r = reading.read(b, n, b.length - n); if (r < 0) break; n += r; } if (n == 0) { reading.close(); reading = null; return ""; } android.util.Log.i("recent", "read " + n); return Base64.encodeToString(b, 0, n, Base64.NO_WRAP); } catch (IOException | RuntimeException e) { reading = null; return null; }
        }
        @JavascriptInterface public void shareDone() { synchronized (MainActivity.this) { shared = new ArrayList<>(); } }
        @JavascriptInterface public int saveOpen(String name, String type) { // 갤러리의 도헌이톡 앨범으로
            if (type == null || !type.matches("[\\w.+-]+/[\\w.+-]+")) return -1; if (!type.matches("(image|video)/.*")) return saveDoc(name, type); boolean v = type.startsWith("video"); ContentValues c = new ContentValues(); c.put(MediaStore.MediaColumns.DISPLAY_NAME, name.replaceAll("[/\\\\]", "_")); c.put(MediaStore.MediaColumns.MIME_TYPE, type);
            if (Build.VERSION.SDK_INT >= 29) { c.put(MediaStore.MediaColumns.RELATIVE_PATH, (v ? Environment.DIRECTORY_MOVIES : Environment.DIRECTORY_PICTURES) + "/도헌이톡"); c.put(MediaStore.MediaColumns.IS_PENDING, 1); }
            try { Uri u = getContentResolver().insert(v ? MediaStore.Video.Media.EXTERNAL_CONTENT_URI : MediaStore.Images.Media.EXTERNAL_CONTENT_URI, c); if (u == null) return -1; saves.put(++saveId, new Object[]{u, getContentResolver().openOutputStream(u)}); return saveId; } catch (Exception e) { return -1; }
        }
        private int saveDoc(String name, String type) { // 받은 파일은 다운로드의 도헌이톡 폴더로
            try {
                String n = name.replaceAll("[/\\\\]", "_"); Uri u; OutputStream o;
                if (Build.VERSION.SDK_INT >= 29) { ContentValues c = new ContentValues(); c.put(MediaStore.MediaColumns.DISPLAY_NAME, n); c.put(MediaStore.MediaColumns.MIME_TYPE, type); c.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/도헌이톡"); c.put(MediaStore.MediaColumns.IS_PENDING, 1); u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, c); if (u == null) return -1; o = getContentResolver().openOutputStream(u); }
                else return -1; // 안드로이드 9 이하
                saves.put(++saveId, new Object[]{u, o}); opened.put(saveId, new Object[]{u, type}); return saveId;
            } catch (Exception e) { android.util.Log.w("save", e); return -1; }
        }
        @JavascriptInterface public int saveOpenDoc(String name, String type) { return type != null && type.matches("[\\w.+-]+/[\\w.+-]+") ? saveDoc(name, type) : -1; }
        @JavascriptInterface public void openSaved(int id) { Object[] s = opened.get(id); if (s != null) runOnUiThread(() -> { try { startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType((Uri) s[0], (String) s[1]).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)); } catch (RuntimeException e) { js("toast('이 파일을 열 수 있는 앱이 없어요.')"); } }); }
        @JavascriptInterface public void saveWrite(int id, String b) { Object[] s = saves.get(id); if (s != null) try { ((OutputStream) s[1]).write(Base64.decode(b, Base64.DEFAULT)); } catch (IOException e) { saves.remove(id); } }
        @JavascriptInterface public boolean saveClose(int id) { Object[] s = saves.remove(id); if (s == null) return false; try { ((OutputStream) s[1]).close(); if (Build.VERSION.SDK_INT >= 29) { ContentValues c = new ContentValues(); c.put(MediaStore.MediaColumns.IS_PENDING, 0); getContentResolver().update((Uri) s[0], c, null, null); } return true; } catch (IOException e) { return false; } }
    }
}
