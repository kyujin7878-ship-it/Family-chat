package kr.family.a;

import android.app.*;
import android.content.*;
import android.media.*;
import com.google.firebase.*;
import com.google.firebase.messaging.FirebaseMessaging;

public class App extends Application {
    static final String MSG = "msg", QUIET = "quiet", CALL = "call", CALLQUIET = "callquiet", LIVE = "live";
    static boolean visible;

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("a", MODE_PRIVATE); }

    @Override public void onCreate() {
        super.onCreate();
        NotificationManager nm = getSystemService(NotificationManager.class);
        NotificationChannel m = new NotificationChannel(MSG, "새 메시지", NotificationManager.IMPORTANCE_HIGH); m.enableVibration(true);
        NotificationChannel q = new NotificationChannel(QUIET, "새 메시지 (소리 없음)", NotificationManager.IMPORTANCE_LOW);
        NotificationChannel c = new NotificationChannel(CALL, "걸려 온 전화", NotificationManager.IMPORTANCE_HIGH);
        c.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE), new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE).build());
        c.enableVibration(true); c.setVibrationPattern(new long[]{0, 900, 600, 900, 600}); c.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        NotificationChannel cq = new NotificationChannel(CALLQUIET, "걸려 온 전화 (소리 없음)", NotificationManager.IMPORTANCE_HIGH); cq.setSound(null, null); cq.enableVibration(false);
        NotificationChannel l = new NotificationChannel(LIVE, "통화 중", NotificationManager.IMPORTANCE_LOW);
        for (NotificationChannel x : new NotificationChannel[]{m, q, c, cq, l}) nm.createNotificationChannel(x);
        firebase(this);
    }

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
