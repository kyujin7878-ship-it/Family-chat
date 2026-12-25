package kr.family.a;

import android.app.*;
import android.content.*;
import android.content.pm.ServiceInfo;
import android.os.*;
import androidx.core.app.*;

/** 통화 중에 다른 앱을 보거나 화면을 꺼도 끊기지 않게 한다 */
public class CallService extends Service {
    private PowerManager.WakeLock lock;
    @Override public IBinder onBind(Intent i) { return null; }
    @Override public int onStartCommand(Intent i, int f, int id) {
        Notification n = new NotificationCompat.Builder(this, App.LIVE).setSmallIcon(R.drawable.badge).setColor(0xFFC43D75).setContentTitle("음성통화 중").setContentText(i == null ? "" : i.getStringExtra("title")).setOngoing(true).setUsesChronometer(true).setContentIntent(PushService.open(this, "", 80)).build();
        try { ServiceCompat.startForeground(this, 80, n, Build.VERSION.SDK_INT >= 30 ? ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE : 0); } catch (Exception e) { stopSelf(); return START_NOT_STICKY; }
        if (lock == null) { lock = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "a:call"); lock.acquire(6 * 3600000L); }
        return START_NOT_STICKY;
    }
    @Override public void onTaskRemoved(Intent i) { stopSelf(); }
    @Override public void onDestroy() { if (lock != null && lock.isHeld()) lock.release(); super.onDestroy(); }
}
