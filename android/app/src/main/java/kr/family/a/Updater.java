package kr.family.a;

import android.app.*;
import android.content.*;
import android.content.pm.*;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import java.io.*;
import java.net.*;

/** 새 앱을 스스로 받아 설치한다. 같은 열쇠로 서명된 우리 앱이 아니면 안드로이드가 설치를 거절한다 */
public class Updater extends BroadcastReceiver {
    private static volatile boolean busy;
    private static void tell(String s, int n) { MainActivity.js("window.onInstall&&onInstall('" + s + "'," + n + ")"); }

    static void start(Activity a) {
        if (busy) return;
        if (!a.getPackageManager().canRequestPackageInstalls()) { // 처음 한 번만 허용하면 된다
            tell("perm", 0); try { a.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + a.getPackageName()))); } catch (ActivityNotFoundException e) { tell("fail", 0); } return;
        }
        busy = true; Context c = a.getApplicationContext();
        new Thread(() -> { File f = new File(c.getCacheDir(), "new.apk"); try { get(c, f); install(c, f, false); } catch (Exception e) { android.util.Log.w("update", e); busy = false; tell("fail", 0); } finally { f.delete(); } }).start();
    }
    private static void get(Context c, File f) throws IOException {
        HttpURLConnection u = (HttpURLConnection) new URL(BuildConfig.APK + "?t=" + System.currentTimeMillis()).openConnection(); u.setConnectTimeout(20000); u.setReadTimeout(30000); if (u.getResponseCode() != 200) throw new IOException("http " + u.getResponseCode());
        long all = u.getContentLengthLong(), n = 0; int last = -1; try (InputStream i = u.getInputStream(); OutputStream o = new FileOutputStream(f)) { byte[] b = new byte[65536]; for (int r; (r = i.read(b)) > 0; ) { o.write(b, 0, r); n += r; if (n > 200000000L) throw new IOException("big"); int p = all > 0 ? (int) (n * 100 / all) : 0; if (p / 5 != last / 5 || last < 0) tell("down", last = p); } } finally { u.disconnect(); }
        if (all > 0 && n != all) throw new IOException("cut");
    }
    /** same: 가상 폰 시험에서 같은 버전을 다시 설치해 볼 때만 */
    static void install(Context c, File f, boolean same) throws IOException {
        PackageInfo p = c.getPackageManager().getPackageArchiveInfo(f.getPath(), 0); if (p == null || !c.getPackageName().equals(p.packageName) || !same && p.versionCode <= BuildConfig.VERSION_CODE) throw new IOException("not newer");
        PackageInstaller in = c.getPackageManager().getPackageInstaller(); PackageInstaller.SessionParams q = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL); q.setAppPackageName(c.getPackageName()); q.setSize(f.length());
        if (Build.VERSION.SDK_INT >= 31) q.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED); // 되는 폰은 묻지 않고, 아니면 폰이 한 번 묻는다
        int id = in.createSession(q); try (PackageInstaller.Session s = in.openSession(id)) {
            try (InputStream i = new FileInputStream(f); OutputStream o = s.openWrite("a", 0, f.length())) { byte[] b = new byte[65536]; for (int r; (r = i.read(b)) > 0; ) o.write(b, 0, r); s.fsync(o); }
            tell("install", 100); s.commit(PendingIntent.getBroadcast(c, id, new Intent(c, Updater.class).setAction("installed"), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0)).getIntentSender());
        } catch (IOException | RuntimeException e) { in.abandonSession(id); throw e; }
    }
    @Override public void onReceive(Context c, Intent i) {
        if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(i.getAction())) { // 바뀌면서 앱이 닫히므로 다시 여는 알림을 띄운다
            if (NotificationManagerCompat.from(c).areNotificationsEnabled()) NotificationManagerCompat.from(c).notify("update", 1, new NotificationCompat.Builder(c, App.channel(c, false)).setSmallIcon(R.drawable.badge).setColor(0xFFC43D75).setContentTitle("업데이트가 끝났어요").setContentText("눌러서 도헌이톡을 다시 여세요.").setAutoCancel(true).setContentIntent(PushService.open(c, "", 9)).build());
            android.util.Log.i("update", "replaced"); return;
        }
        if ("test".equals(i.getAction())) { File f = new File(c.getCacheDir(), "t.apk"); try { install(c, f, true); } catch (Exception e) { android.util.Log.w("update", e); } return; } // 가상 폰 시험용. 밖에서는 부를 수 없다
        if (!"installed".equals(i.getAction())) return;
        int s = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE); android.util.Log.i("update", "status " + s + " " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
        if (s == PackageInstaller.STATUS_PENDING_USER_ACTION) { Intent n = i.getParcelableExtra(Intent.EXTRA_INTENT); tell("ask", 0); busy = false; if (n != null) try { c.startActivity(n.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (RuntimeException e) { tell("fail", 0); } return; }
        busy = false; if (s != PackageInstaller.STATUS_SUCCESS) tell(s == PackageInstaller.STATUS_FAILURE_ABORTED ? "cancel" : "fail", s);
    }
}
