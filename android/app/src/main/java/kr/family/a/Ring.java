package kr.family.a;

import android.app.*;
import android.content.*;
import android.net.Uri;
import androidx.core.app.*;
import androidx.core.app.Person;

/** 앱이 꺼져 있어도 전체 화면으로 울리는 전화 */
final class Ring {
    static Activity screen; static String chat;

    static PendingIntent answer(Context c, String chat) { return PushService.open(c, "answer-" + chat, 77); }

    static void start(Context c, String ch, String title, String body) {
        chat = ch;
        Intent full = new Intent(c, RingActivity.class).putExtra("chat", ch).putExtra("title", title).putExtra("body", body).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        int f = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE; PendingIntent fp = PendingIntent.getActivity(c, 78, full, f);
        PendingIntent no = PendingIntent.getBroadcast(c, 79, new Intent(c, ActionReceiver.class).putExtra("chat", ch).setData(Uri.parse("no:" + ch)), f);
        String name = title == null ? "가족" : title.replace("님의 음성통화", ""); if ("family".equals(ch)) { name += " - 전체전화"; body = "눌러서 받기"; }
        Notification n = new NotificationCompat.Builder(c, App.channel(c, true)).setSmallIcon(R.drawable.badge).setColor(App.prefs(c).getInt("color", 0xFFC43D75)).setContentTitle(title).setContentText(body)
            .setStyle(NotificationCompat.CallStyle.forIncomingCall(new Person.Builder().setName(name).setImportant(true).build(), no, answer(c, ch)))
            .setCategory(NotificationCompat.CATEGORY_CALL).setPriority(NotificationCompat.PRIORITY_MAX).setOngoing(true).setTimeoutAfter(45000).setContentIntent(fp).setFullScreenIntent(fp, true).build();
        n.flags |= Notification.FLAG_INSISTENT; // 받을 때까지 계속 울림
        try { NotificationManagerCompat.from(c).notify("call", 77, n); } catch (SecurityException e) { /* 권한 꺼짐 */ }
    }

    static void stop(Context c, String ch) {
        if (ch != null && !ch.equals(chat)) return;
        NotificationManagerCompat.from(c).cancel("call", 77); chat = null; if (screen != null) { screen.finish(); screen = null; }
    }
}
