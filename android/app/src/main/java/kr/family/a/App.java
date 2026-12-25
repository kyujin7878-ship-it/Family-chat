package kr.family.a;

import android.app.*;
import android.content.*;
import android.media.*;
import com.google.firebase.*;
import com.google.firebase.messaging.FirebaseMessaging;

public class App extends Application {
    static final String LIVE = "live";
    static boolean visible;

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("a", MODE_PRIVATE); }

    @Override public void onCreate() {
        super.onCreate();
        NotificationManager nm = getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel(LIVE, "통화 중", NotificationManager.IMPORTANCE_LOW));
        channel(this, false); channel(this, true);
        firebase(this);
    }

    /** 앱의 알림 설정(소리·진동·팝업·알림음)대로 알림 통로를 만든다. 안드로이드는 한 번 만든 통로를 못 고치므로 바뀌면 새로 만든다 */
    static synchronized String channel(Context c, boolean call) {
        SharedPreferences p = prefs(c); NotificationManager nm = c.getSystemService(NotificationManager.class); String kind = call ? "call" : "msg", id = p.getString("ch_" + kind, "");
        boolean sound = p.getBoolean("sound", true), vib = p.getBoolean("vib", true), popup = call || p.getBoolean("popup", true); android.net.Uri u = sound ? sound(c, call) : null;
        String sig = sound + "|" + vib + "|" + popup + "|" + u; if (sig.equals(p.getString("sig_" + kind, "")) && nm.getNotificationChannel(id) != null) return id;
        if (!id.isEmpty()) nm.deleteNotificationChannel(id); else for (String x : new String[]{"msg", "quiet", "call", "callquiet"}) if (x.startsWith(call ? "call" : "msg") || (!call && x.equals("quiet"))) nm.deleteNotificationChannel(x);
        id = kind + "_" + System.currentTimeMillis(); NotificationChannel n = new NotificationChannel(id, call ? "걸려 온 전화" : "새 메시지", popup ? NotificationManager.IMPORTANCE_HIGH : NotificationManager.IMPORTANCE_DEFAULT);
        n.setSound(u, u == null ? null : new AudioAttributes.Builder().setUsage(call ? AudioAttributes.USAGE_NOTIFICATION_RINGTONE : AudioAttributes.USAGE_NOTIFICATION).build());
        if (vib && call) n.setVibrationPattern(new long[]{0, 900, 600, 900, 600}); n.enableVibration(vib); if (call) n.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(n); p.edit().putString("ch_" + kind, id).putString("sig_" + kind, sig).apply(); return id;
    }
    /** 고른 소리. 고르지 않았으면 폰의 기본 알림음과 벨소리, "none" 이면 소리 없음 */
    static android.net.Uri sound(Context c, boolean call) { String v = prefs(c).getString(call ? "snd_call" : "snd_msg", ""); return v.equals("none") ? null : v.isEmpty() ? (call ? android.provider.Settings.System.DEFAULT_RINGTONE_URI : android.provider.Settings.System.DEFAULT_NOTIFICATION_URI) : android.net.Uri.parse(v); }

    /** 알림 연결 정보는 앱 화면(config.js)에서 받아 기억한다. 그래서 바뀌어도 APK 를 다시 깔 필요가 없다 */
    static void firebase(Context c) {
        try {
            String v = prefs(c).getString("fb", ""); if (v.isEmpty()) return; org.json.JSONObject o = new org.json.JSONObject(v);
            for (FirebaseApp a : FirebaseApp.getApps(c)) if (a.getName().equals(FirebaseApp.DEFAULT_APP_NAME)) { if (a.getOptions().getApplicationId().equals(o.getString("appId"))) { token(c); return; } a.delete(); }
            FirebaseApp.initializeApp(c.getApplicationContext(), new FirebaseOptions.Builder().setProjectId(o.getString("projectId")).setApplicationId(o.getString("appId")).setApiKey(o.getString("apiKey")).setGcmSenderId(o.getString("messagingSenderId")).build());
            token(c);
        } catch (Exception e) { android.util.Log.w("A", "firebase", e); }
    }
    private static void token(Context c) { FirebaseMessaging.getInstance().getToken().addOnSuccessListener(t -> { prefs(c).edit().putString("fcm", t).apply(); MainActivity.js("window.onFcmToken&&onFcmToken()"); }); }
}
