package kr.family.a;

import android.content.*;

public class ActionReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) { Ring.stop(c, null); MainActivity.js("window.Call_decline&&Call_decline()"); }
}
