package kr.family.a;

import android.app.*;
import android.content.*;
import android.media.*;
import org.unifiedpush.android.connector.UnifiedPush;

public class App extends Application {
    static final String LIVE = "live";
    static boolean visible;

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("a", MODE_PRIVATE); }

    @Override public void onCreate() {
        super.onCreate();
        NotificationManager nm = getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel(LIVE, "통화 중", NotificationManager.IMPORTANCE_LOW));
        channel(this, false); channel(this, true);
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
    /** 고른 소리의 이름표. "app:1" 처럼 앱에 든 소리, "phone" 폰의 기본, "none" 없음, 그 밖에는 폰에서 고른 소리의 주소. 고르지 않았으면 메시지는 도헌이톡, 전화는 도헌이톡 오르골 */
    static String soundId(Context c, boolean call) { String v = prefs(c).getString(call ? "snd_call" : "snd_msg", ""); return v.isEmpty() ? (call ? "app:4" : "app:1") : v; }
    static android.net.Uri sound(Context c, boolean call) {
        String v = soundId(c, call); if (v.equals("none")) return null; if (v.matches(call ? "app:[1-5]" : "app:[1-9]")) return android.net.Uri.parse("android.resource://" + c.getPackageName() + (call ? "/raw/ring" : "/raw/doheon") + v.charAt(4));
        return v.equals("phone") ? (call ? android.provider.Settings.System.DEFAULT_RINGTONE_URI : android.provider.Settings.System.DEFAULT_NOTIFICATION_URI) : android.net.Uri.parse(v);
    }
    static void setSound(Context c, boolean call, String v) { prefs(c).edit().putString(call ? "snd_call" : "snd_msg", v).commit(); channel(c, call); }

    /** 폰의 구글 서비스에 직접 등록해 푸시를 받는다. 서버의 공개 열쇠(VAPID)만 있으면 되고 구글 계정 설정이 필요 없다 */
    static void register(Context c, String vapid) {
        SharedPreferences p = prefs(c); boolean fresh = vapid.equals(p.getString("vapid", "")) && !p.getString("sub", "").isEmpty() && System.currentTimeMillis() - p.getLong("reg", 0) < 86400000L; if (fresh) return;
        try { UnifiedPush.saveDistributor(c, c.getPackageName()); UnifiedPush.register(c, "default", null, vapid); p.edit().putString("vapid", vapid).putLong("reg", System.currentTimeMillis()).apply(); } catch (Exception e) { android.util.Log.w("A", "push", e); }
    }
}
