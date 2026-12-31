package kr.family.a;

import android.app.*;
import android.content.*;
import android.net.Uri;
import androidx.core.app.*;
import androidx.core.app.Person;
import java.util.*;
import org.json.JSONObject;
import org.unifiedpush.android.connector.FailedReason;
import org.unifiedpush.android.connector.data.*;

public class PushService extends org.unifiedpush.android.connector.PushService {
    @Override public void onNewEndpoint(PushEndpoint e, String instance) {
        try { PublicKeySet k = e.getPubKeySet(); if (k == null) return; String v = new JSONObject().put("native", 1).put("endpoint", e.getUrl()).put("keys", new JSONObject().put("p256dh", k.getPubKey()).put("auth", k.getAuth())).toString();
            App.prefs(this).edit().putString("sub", v).apply(); MainActivity.js("window.onFcmToken&&onFcmToken()"); } catch (org.json.JSONException x) { /* 없음 */ }
    }
    @Override public void onRegistrationFailed(FailedReason r, String instance) { android.util.Log.w("A", "push failed " + r); App.prefs(this).edit().remove("reg").apply(); }
    @Override public void onUnregistered(String instance) { App.prefs(this).edit().remove("sub").remove("reg").apply(); }

    static PendingIntent open(Context c, String hash, int id) {
        Intent i = new Intent(c, MainActivity.class).putExtra("hash", hash).setData(Uri.parse("a:" + hash)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(c, id, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    @Override public void onMessage(PushMessage msg, String instance) {
        App.prefs(this).edit().putLong("lastpush", System.currentTimeMillis()).apply(); android.util.Log.i("A", "push " + msg.getDecrypted());
        if (!msg.getDecrypted()) return; Map<String, String> d = new HashMap<>();
        try { JSONObject j = new JSONObject(new String(msg.getContent(), java.nio.charset.StandardCharsets.UTF_8)); for (Iterator<String> i = j.keys(); i.hasNext(); ) { String k = i.next(); if (!j.isNull(k)) d.put(k, j.getString(k)); } } catch (org.json.JSONException e) { return; }
        long sent = System.currentTimeMillis(); try { sent = Long.parseLong(d.getOrDefault("t", "")); } catch (NumberFormatException e) { /* 지금 시각 */ }
        String type = d.getOrDefault("type", ""), chat = d.getOrDefault("chat", "");
        String show = App.prefs(this).getString("show", "all"); NotificationManagerCompat nm = NotificationManagerCompat.from(this);
        if (!nm.areNotificationsEnabled()) return;
        try {
            if (type.equals("unring")) { Ring.stop(this, chat); return; }
            if (type.equals("call")) { if (!App.visible && System.currentTimeMillis() - sent < 50000) Ring.start(this, chat, d.get("title"), "family".equals(chat) ? "전체전화 · 눌러서 받기" : d.get("body"), "1".equals(d.get("vid"))); return; }
            if (type.equals("update")) {
                nm.notify("update", 1, new NotificationCompat.Builder(this, App.channel(this, false)).setSmallIcon(R.drawable.badge).setColor(App.prefs(this).getInt("color", 0xFFC43D75)).setContentTitle(d.get("title")).setContentText(d.get("body")).setStyle(new NotificationCompat.BigTextStyle().bigText(d.get("body"))).setContentIntent(open(this, "", 1)).setAutoCancel(true).build()); return;
            }
            if (App.visible) return;
            String name = show.equals("none") ? "도헌이톡" : d.getOrDefault("name", "가족"), text = "새 메시지", key = App.prefs(this).getString("key", "");
            if (show.equals("all") && d.get("c") != null && !key.isEmpty()) try {
                JSONObject o = new JSONObject(Crypt.open(key, chat, d.get("c"), d.get("id") + "|" + chat + "|" + d.get("author"))); String b = o.optString("b"), k = o.optString("k");
                text = !b.isEmpty() ? b : k.equals("image") ? "사진" : k.equals("video") ? "동영상" : text;
            } catch (Exception e) { /* 풀 수 없으면 '새 메시지'로만 */ }
            Person who = new Person.Builder().setName(name).setKey(show.equals("none") ? "a" : d.get("author")).build(); int id = chat.hashCode();
            // 같은 방의 메시지는 알림 하나에 차곡차곡 쌓는다
            NotificationCompat.MessagingStyle st = null;
            for (android.service.notification.StatusBarNotification n : getSystemService(NotificationManager.class).getActiveNotifications()) if ("msg".equals(n.getTag()) && n.getId() == id) st = NotificationCompat.MessagingStyle.extractMessagingStyleFromNotification(n.getNotification());
            if (st == null) st = new NotificationCompat.MessagingStyle(new Person.Builder().setName("나").build());
            if (chat.equals("family") && !show.equals("none")) st.setConversationTitle("헌이네톡방").setGroupConversation(true);
            st.addMessage(text, sent, who);
            nm.notify("msg", id, new NotificationCompat.Builder(this, App.channel(this, false)).setSmallIcon(R.drawable.badge).setColor(App.prefs(this).getInt("color", 0xFFC43D75)).setStyle(st).setCategory(NotificationCompat.CATEGORY_MESSAGE).setPriority(NotificationCompat.PRIORITY_HIGH).setContentIntent(open(this, chat, id)).setAutoCancel(true).build());
        } catch (SecurityException e) { /* 알림 권한이 꺼짐 */ }
    }
}
