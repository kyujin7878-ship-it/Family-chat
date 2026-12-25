package kr.family.a;

import android.app.Activity;
import android.content.Intent;
import android.graphics.*;
import android.graphics.drawable.*;
import android.os.*;
import android.view.*;
import android.widget.*;

public class RingActivity extends Activity {
    private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }
    private final Runnable end = this::finish;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b); Ring.screen = this; getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        String chat = getIntent().getStringExtra("chat"), title = String.valueOf(getIntent().getStringExtra("title")), name = title.replace("님의 음성통화", "");
        LinearLayout v = new LinearLayout(this); v.setOrientation(LinearLayout.VERTICAL); v.setGravity(Gravity.CENTER_HORIZONTAL); v.setPadding(dp(24), dp(96), dp(24), dp(72));
        Bitmap photo = photo(); v.setBackground(new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, photo == null ? new int[]{0xFFD4668F, 0xFF93345F, 0xFF35122A} : new int[]{0xD92A0D1F, 0x8C2A0D1F, 0x262A0D1F, 0x592A0D1F, 0xBF2A0D1F}));
        boolean all4 = "family".equals(chat); v.addView(text(all4 ? name + " - 전체전화" : name, all4 ? 28 : 32, true)); v.addView(text("음성통화", 17, false));
        TextView face = text(name.isEmpty() ? "" : name.substring(0, 1), 54, true); GradientDrawable g = new GradientDrawable(); g.setColor(0xFFC9678C); g.setCornerRadius(dp(50)); g.setStroke(dp(1), 0x66FFFFFF); face.setBackground(g);
        LinearLayout mid = new LinearLayout(this); mid.setGravity(photo == null ? Gravity.CENTER : Gravity.CENTER_HORIZONTAL | Gravity.TOP); if (photo != null) mid.setPadding(0, dp(18), 0, 0); mid.addView(face, new LinearLayout.LayoutParams(dp(132), dp(132))); v.addView(mid, new LinearLayout.LayoutParams(-1, 0, 1));
        LinearLayout row = new LinearLayout(this); row.addView(button("거절", 0xFFC8323C, 135, x -> { sendBroadcast(new Intent(this, ActionReceiver.class).putExtra("chat", chat)); finish(); }), new LinearLayout.LayoutParams(0, -2, 1));
        row.addView(button("받기", 0xFF3F9D6D, 0, x -> { startActivity(new Intent(this, MainActivity.class).putExtra("hash", "answer-" + chat).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); Ring.stop(this, null); finish(); }), new LinearLayout.LayoutParams(0, -2, 1));
        v.addView(row, new LinearLayout.LayoutParams(-1, -2)); if (photo == null) setContentView(v); else { FrameLayout all = new FrameLayout(this); ImageView p = new ImageView(this); p.setScaleType(ImageView.ScaleType.CENTER_CROP); p.setImageBitmap(photo); all.addView(p, new FrameLayout.LayoutParams(-1, -1)); all.addView(v, new FrameLayout.LayoutParams(-1, -1)); setContentView(all); }
        v.postDelayed(end, 46000);
    }
    /** 앱에서 쓰는 가족 배경 사진. 로그인하지 않은 폰에는 없다 */
    private Bitmap photo() {
        try { String f = new java.io.File(getFilesDir(), "ring.jpg").getPath(); BitmapFactory.Options o = new BitmapFactory.Options(); o.inJustDecodeBounds = true; BitmapFactory.decodeFile(f, o); if (o.outWidth <= 0) return null;
            int n = 1; while (o.outHeight / n > 2600 || o.outWidth / n > 2600) n *= 2; o = new BitmapFactory.Options(); o.inSampleSize = n; return BitmapFactory.decodeFile(f, o); } catch (RuntimeException | OutOfMemoryError e) { return null; }
    }
    private TextView text(String s, int sp, boolean bold) { TextView t = new TextView(this); t.setText(s); t.setTextSize(sp); t.setTextColor(Color.WHITE); t.setGravity(Gravity.CENTER); if (bold) t.setTypeface(Typeface.DEFAULT_BOLD); t.setPadding(0, dp(4), 0, dp(4)); return t; }
    private View button(String s, int color, int turn, View.OnClickListener on) {
        LinearLayout l = new LinearLayout(this); l.setOrientation(LinearLayout.VERTICAL); l.setGravity(Gravity.CENTER); ImageButton b = new ImageButton(this); b.setContentDescription(s); b.setImageResource(R.drawable.phone); b.setRotation(turn);
        GradientDrawable g = new GradientDrawable(); g.setShape(GradientDrawable.OVAL); g.setColor(color); b.setBackground(g); b.setOnClickListener(on); l.addView(b, new LinearLayout.LayoutParams(dp(76), dp(76))); l.addView(text(s, 16, false)); return l;
    }
    @Override protected void onDestroy() { if (Ring.screen == this) Ring.screen = null; super.onDestroy(); }
}
