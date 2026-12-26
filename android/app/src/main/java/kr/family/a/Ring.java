package kr.family.a;

import android.app.*;
import android.content.*;
import android.net.Uri;
import androidx.core.app.*;
import androidx.core.app.Person;

/** 앱이 꺼져 있을 때 울리는 전화. 큰 화면 없이 위쪽 작은 창으로만 뜬다 */
final class Ring {
    static String chat;

    static PendingIntent answer(Context c, String chat) { return PushService.open(c, "answer-" + chat, 77); }

    static void start(Context c, String ch, String title, String body) {
        chat = ch;
        int f = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE, now = android.os.Build.VERSION.SDK_INT; PendingIntent in = PushService.open(c, ch, 78);
        PendingIntent no = PendingIntent.getBroadcast(c, 79, new Intent(c, ActionReceiver.class).putExtra("chat", ch).setData(Uri.parse("no:" + ch)), f);
        String name = title == null ? "가족" : title.replace("님의 음성통화", ""); if ("family".equals(ch)) { name += " - 전체전화"; body = "눌러서 받기"; }
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, App.channel(c, true)).setSmallIcon(R.drawable.badge).setColor(App.prefs(c).getInt("color", 0xFFC43D75)).setContentTitle(title).setContentText(body)
            .setCategory(NotificationCompat.CATEGORY_CALL).setPriority(NotificationCompat.PRIORITY_MAX).setOngoing(true).setTimeoutAfter(45000).setContentIntent(in);
        // 전화 모양 알림은 큰 화면이 꼭 따라온다. 큰 화면 권한이 꺼진 폰(14 이상)에서만 쓰면 폰이 큰 화면 대신 작은 창을 계속 띄워 준다. 나머지는 단추 달린 보통 알림
        if (now >= 34 && !c.getSystemService(NotificationManager.class).canUseFullScreenIntent()) b.setStyle(NotificationCompat.CallStyle.forIncomingCall(new Person.Builder().setName(name).setImportant(true).build(), no, answer(c, ch))).setFullScreenIntent(in, true);
        else b.setContentTitle(name).addAction(R.drawable.phone, "거절", no).addAction(R.drawable.phone, "받기", answer(c, ch));
        Notification n = b.build();
        n.flags |= Notification.FLAG_INSISTENT; // 받을 때까지 계속 울림
        try { NotificationManagerCompat.from(c).notify("call", 77, n); } catch (SecurityException e) { /* 권한 꺼짐 */ }
    }

    static void stop(Context c, String ch) {
        if (ch != null && !ch.equals(chat)) return;
        NotificationManagerCompat.from(c).cancel("call", 77); chat = null;
    }
}
