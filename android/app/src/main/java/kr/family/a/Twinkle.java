package kr.family.a;

import android.content.Context;
import android.graphics.*;
import android.view.View;

/** 전화 화면 뒤에서 은은하게 반짝이는 별빛과 테두리 빛. 앱 안의 전화 화면과 같은 모양 */
final class Twinkle extends View {
    private static final int N = 26; private final float[][] s = new float[N][]; private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG), glow = new Paint(Paint.ANTI_ALIAS_FLAG), edge = new Paint(); private final Path star = new Path(); private final long t0 = System.nanoTime();
    private static final int[] C = {0xFFFFFFFF, 0xFFFFD7E7, 0xFFFFEEBB};
    Twinkle(Context c) {
        super(c); java.util.Random r = new java.util.Random(7); for (int i = 0; i < N; i++) { float y = (i + r.nextFloat()) / N * .95f + .01f, u = r.nextFloat(), x = y > .47f && y < .8f ? (u < .5f ? .03f + u * .2f : .78f + u * .18f) : .03f + u * .92f; s[i] = new float[]{x, y, 5 + r.nextFloat() * 8, 1.6f + r.nextFloat() * 2.2f, r.nextFloat()}; } // 가족 얼굴은 가리지 않는다
        star.moveTo(0, -1); star.quadTo(.08f, -.08f, 1, 0); star.quadTo(.08f, .08f, 0, 1); star.quadTo(-.08f, .08f, -1, 0); star.quadTo(-.08f, -.08f, 0, -1); star.close();
        glow.setShader(new RadialGradient(0, 0, 1.3f, 0x88FF7FB5, 0x00FF7FB5, Shader.TileMode.CLAMP));
    }
    @Override protected void onDraw(Canvas c) {
        float d = getResources().getDisplayMetrics().density, t = (System.nanoTime() - t0) / 1e9f, w = getWidth(), h = getHeight(), e = 64 * d;
        int a = (int) (90 * (.3f + .7f * (.5f - .5f * (float) Math.cos(t * 2 * Math.PI / 2.6f)))), on = a << 24 | 0xFF7FB5, off = 0xFF7FB5;
        side(c, 0, 0, w, e, 0, 0, 0, e, on, off); side(c, 0, h - e, w, h, 0, h, 0, h - e, on, off); side(c, 0, 0, e, h, 0, 0, e, 0, on, off); side(c, w - e, 0, w, h, w, 0, w - e, 0, on, off);
        for (int i = 0; i < N; i++) {
            float[] q = s[i]; float k = .5f - .5f * (float) Math.cos((t / q[3] + q[4]) * 2 * Math.PI); if (k < .02f) continue;
            c.save(); c.translate(q[0] * w, q[1] * h); c.rotate(45 * k - 45); float z = q[2] * d * (.3f + .7f * k); c.scale(z, z); glow.setAlpha((int) (200 * k)); c.drawCircle(0, 0, 1.3f, glow); p.setColor(C[i % 3]); p.setAlpha((int) (242 * k)); c.drawPath(star, p); c.restore();
        }
        postInvalidateOnAnimation();
    }
    private void side(Canvas c, float l, float t, float r, float b, float x0, float y0, float x1, float y1, int on, int off) { edge.setShader(new LinearGradient(x0, y0, x1, y1, on, off, Shader.TileMode.CLAMP)); c.drawRect(l, t, r, b, edge); }
}
