package kr.family.a;

import android.app.*;
import android.content.Intent;
import android.graphics.*;
import android.graphics.drawable.*;
import android.os.*;
import android.view.*;
import android.view.animation.*;
import android.widget.*;

/** 전화가 오면 화면 전체에 뜨는 화면. 잠긴 폰에서도 뜬다 */
public class RingActivity extends Activity {
    private int dp(float v) { return Math.round(v * getResources().getDisplayMetrics().density); }
    private String chat;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b); Ring.screen = this; getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); draw();
    }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); draw(); }
    @Override protected void onResume() {
        super.onResume(); if (Ring.chat == null) { finish(); return; } // 여는 사이에 상대가 끊었다
        if (!getSystemService(KeyguardManager.class).isKeyguardLocked()) Ring.quiet(this); // 큰 화면이 떴으니 위쪽 작은 창은 접는다
    }
    private void draw() {
        chat = getIntent().getStringExtra("chat"); String name = String.valueOf(getIntent().getStringExtra("name")); boolean all4 = "family".equals(chat), vid = getIntent().getBooleanExtra("vid", false);
        LinearLayout v = new LinearLayout(this); v.setOrientation(LinearLayout.VERTICAL); v.setGravity(Gravity.CENTER_HORIZONTAL); v.setPadding(dp(24), dp(84), dp(24), dp(64));
        View shade = new View(this); Bitmap photo = photo(); shade.setBackground(new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, photo == null ? new int[]{0xFFD4668F, 0xFF93345F, 0xFF35122A} : new int[]{0xD92A0D1F, 0x992A0D1F, 0x262A0D1F, 0x332A0D1F, 0xCC2A0D1F}));
        TextView face = text(name.isEmpty() ? "" : name.substring(0, 1), 46, true); face.setPadding(0, 0, 0, 0); GradientDrawable g = new GradientDrawable(); g.setColor(0xFFC9678C); g.setCornerRadius(dp(42)); g.setStroke(dp(2), 0xB3FFFFFF); face.setBackground(g);
        v.addView(face, new LinearLayout.LayoutParams(dp(112), dp(112))); TextView n = text(all4 ? name + " - 전체전화" : name, all4 ? 32 : 40, true); n.setPadding(0, dp(18), 0, 0); v.addView(n); v.addView(text(vid ? "영상통화가 왔어요" : "전화가 왔어요", 19, false));
        v.addView(new View(this), new LinearLayout.LayoutParams(1, 0, 1));
        LinearLayout row = new LinearLayout(this); row.setClipChildren(false); v.setClipChildren(false); v.setClipToPadding(false);
        row.addView(button("거절", R.drawable.phone, 0xFFF0557A, 135, false, x -> { sendBroadcast(new Intent(this, ActionReceiver.class).putExtra("chat", chat)); finish(); }), new LinearLayout.LayoutParams(0, -2, 1));
        row.addView(button("받기", vid ? R.drawable.video : R.drawable.phone, 0xFF31B567, 0, true, x -> { startActivity(new Intent(this, MainActivity.class).putExtra("hash", "answer-" + chat).setData(android.net.Uri.parse("a:answer-" + chat)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); Ring.stop(this, null); finish(); }), new LinearLayout.LayoutParams(0, -2, 1));
        v.addView(row, new LinearLayout.LayoutParams(-1, -2));
        FrameLayout all = new FrameLayout(this); if (photo != null) { ImageView p = new ImageView(this); p.setScaleType(ImageView.ScaleType.CENTER_CROP); p.setImageBitmap(photo); all.addView(p, new FrameLayout.LayoutParams(-1, -1)); }
        all.addView(shade, new FrameLayout.LayoutParams(-1, -1)); all.addView(new Twinkle(this), new FrameLayout.LayoutParams(-1, -1)); all.addView(v, new FrameLayout.LayoutParams(-1, -1)); setContentView(all);
    }
    /** 앱에서 쓰는 가족 배경 사진. 로그인하지 않은 폰에는 없다 */
    private Bitmap photo() {
        try { String f = new java.io.File(getFilesDir(), "ring.jpg").getPath(); BitmapFactory.Options o = new BitmapFactory.Options(); o.inJustDecodeBounds = true; BitmapFactory.decodeFile(f, o); if (o.outWidth <= 0) return null;
            int n = 1; while (o.outHeight / n > 3600 || o.outWidth / n > 3600) n *= 2; o = new BitmapFactory.Options(); o.inSampleSize = n; o.inPreferredConfig = Bitmap.Config.RGB_565; return BitmapFactory.decodeFile(f, o); } catch (RuntimeException | OutOfMemoryError e) { return null; }
    }
    private TextView text(String s, int dps, boolean bold) { TextView t = new TextView(this); t.setText(s); t.setTextSize(android.util.TypedValue.COMPLEX_UNIT_DIP, dps); t.setTextColor(Color.WHITE); t.setGravity(Gravity.CENTER); t.setShadowLayer(dp(3), 0, dp(1), 0xAA000000); if (bold) t.setTypeface(Typeface.DEFAULT_BOLD); t.setPadding(0, dp(4), 0, dp(4)); return t; }
    private View button(String s, int pic, int color, int turn, boolean pulse, View.OnClickListener on) {
        LinearLayout l = new LinearLayout(this); l.setOrientation(LinearLayout.VERTICAL); l.setGravity(Gravity.CENTER); l.setClipChildren(false); ImageButton b = new ImageButton(this); b.setContentDescription(s); b.setImageResource(pic); b.setRotation(turn);
        GradientDrawable g = new GradientDrawable(); g.setShape(GradientDrawable.OVAL); g.setColor(color); g.setStroke(dp(2), 0x80FFFFFF); b.setBackground(g); b.setOnClickListener(on); l.addView(b, new LinearLayout.LayoutParams(dp(86), dp(86))); TextView t = text(s, 20, true); t.setPadding(0, dp(12), 0, 0); l.addView(t);
        if (pulse) { ScaleAnimation a = new ScaleAnimation(1f, 1.1f, 1f, 1.1f, Animation.RELATIVE_TO_SELF, .5f, Animation.RELATIVE_TO_SELF, .5f); a.setDuration(620); a.setRepeatCount(Animation.INFINITE); a.setRepeatMode(Animation.REVERSE); b.startAnimation(a); } return l;
    }
    @Override public boolean onKeyDown(int k, KeyEvent e) { if (k == KeyEvent.KEYCODE_VOLUME_DOWN || k == KeyEvent.KEYCODE_VOLUME_UP) { Ring.hush(); return true; } return super.onKeyDown(k, e); } // 음량 단추를 누르면 소리만 멈춘다
    @Override public void onBackPressed() { moveTaskToBack(true); }
    @Override protected void onDestroy() { if (Ring.screen == this) Ring.screen = null; super.onDestroy(); }
}
