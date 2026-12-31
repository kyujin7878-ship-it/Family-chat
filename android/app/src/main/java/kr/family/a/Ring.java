package kr.family.a;

import android.app.*;
import android.content.*;
import android.media.*;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import androidx.core.app.*;
import androidx.core.app.Person;

/** 걸려 온 전화. 잠긴 폰에서는 폰이 큰 화면을 띄우고, 쓰고 있는 폰에서는 '다른 앱 위에 표시'를 허용했으면 우리가 바로 띄운다. 허용하지 않은 폰은 위쪽 작은 창 */
final class Ring {
    static Activity screen; static String chat; private static String name = ""; private static boolean vid; private static Ringtone tune; private static Vibrator vib;
    private static final Handler H = new Handler(Looper.getMainLooper()); private static Runnable end;

    static PendingIntent answer(Context c, String chat) { return PushService.open(c, "answer-" + chat, 77); }
    private static Intent full(Context c) { return new Intent(c, RingActivity.class).putExtra("chat", chat).putExtra("name", name).putExtra("vid", vid).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); }
    private static PendingIntent open(Context c) { return PendingIntent.getActivity(c, 78, full(c), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE); }

    static String say() { return vid ? "영상통화가 왔어요" : "전화가 왔어요"; }

    static void start(Context x, String ch, String title, String body, boolean video) {
        Context c = x.getApplicationContext(); if (chat != null) stop(c, null); chat = ch; vid = video; name = title == null ? "가족" : title.replaceAll("님의 (음성|영상)통화$", "");
        PendingIntent no = PendingIntent.getBroadcast(c, 79, new Intent(c, ActionReceiver.class).putExtra("chat", ch).setData(Uri.parse("no:" + ch)), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        String who = "family".equals(ch) ? name + " - 전체전화" : name;
        Notification n = new NotificationCompat.Builder(c, App.channel(c, true)).setSmallIcon(R.drawable.badge).setColor(App.prefs(c).getInt("color", 0xFFC43D75)).setContentTitle(who).setContentText(say())
            .setStyle(NotificationCompat.CallStyle.forIncomingCall(new Person.Builder().setName(who).setImportant(true).build(), no, answer(c, ch)).setIsVideo(vid))
            .setCategory(NotificationCompat.CATEGORY_CALL).setPriority(NotificationCompat.PRIORITY_MAX).setOngoing(true).setTimeoutAfter(45000).setContentIntent(open(c)).setFullScreenIntent(open(c), true).build();
        n.flags |= Notification.FLAG_INSISTENT; // 받을 때까지 계속 울림
        try { NotificationManagerCompat.from(c).notify("call", 77, n); } catch (SecurityException e) { /* 권한 꺼짐 */ }
        if (Settings.canDrawOverlays(c)) try { c.startActivity(full(c)); } catch (RuntimeException e) { android.util.Log.w("A", "ring", e); }
        H.postDelayed(end = () -> stop(c, null), 45000);
    }

    /** 큰 화면이 이미 떴다. 위에 겹치는 작은 창은 조용한 알림으로 바꾸고 벨은 우리가 이어서 울린다 */
    static void quiet(Context x) {
        if (chat == null || tune != null || vib != null) return; Context c = x.getApplicationContext(); SharedPreferences p = App.prefs(c); int mode = c.getSystemService(AudioManager.class).getRingerMode(), dnd = c.getSystemService(NotificationManager.class).getCurrentInterruptionFilter();
        boolean ok = dnd == NotificationManager.INTERRUPTION_FILTER_ALL || dnd == NotificationManager.INTERRUPTION_FILTER_UNKNOWN; AudioAttributes a = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE).build();
        NotificationManagerCompat m = NotificationManagerCompat.from(c); m.cancel("call", 77);
        try { m.notify("call", 77, new NotificationCompat.Builder(c, App.LIVE).setSmallIcon(R.drawable.badge).setContentTitle(name).setContentText(say() + ". 눌러서 받기").setOngoing(true).setContentIntent(open(c)).build()); } catch (SecurityException e) { /* 권한 꺼짐 */ }
        if (ok && p.getBoolean("sound", true) && mode == AudioManager.RINGER_MODE_NORMAL) try { Uri u = App.sound(c, true); tune = u == null ? null : RingtoneManager.getRingtone(c, u); if (tune != null) { tune.setAudioAttributes(a); if (Build.VERSION.SDK_INT >= 28) tune.setLooping(true); tune.play(); } } catch (RuntimeException e) { tune = null; }
        if (ok && p.getBoolean("vib", true) && mode != AudioManager.RINGER_MODE_SILENT) { vib = c.getSystemService(Vibrator.class); if (vib != null) try { vib.vibrate(VibrationEffect.createWaveform(new long[]{0, 900, 600}, 0), a); } catch (RuntimeException e) { vib = null; } }
    }
    static void hush() { if (tune != null) tune.stop(); if (vib != null) vib.cancel(); }

    static void stop(Context c, String ch) {
        if (ch != null && !ch.equals(chat)) return; if (end != null) H.removeCallbacks(end); end = null;
        hush(); tune = null; vib = null; NotificationManagerCompat.from(c).cancel("call", 77); chat = null; if (screen != null) { Activity s = screen; screen = null; H.post(s::finish); }
    }
}
