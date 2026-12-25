package kr.family.a;

import android.content.*;

public class ActionReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        if ("reg".equals(i.getAction())) { App.register(c.getApplicationContext(), String.valueOf(i.getStringExtra("vapid"))); return; } // 가상 폰 시험용. 밖에서는 부를 수 없다
        Ring.stop(c, null); MainActivity.js("window.Call_decline&&Call_decline()"); }
}
