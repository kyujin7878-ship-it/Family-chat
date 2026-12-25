package kr.family.a;

import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Base64;
import javax.crypto.*;
import javax.crypto.spec.*;

/** 웹의 crypt.js 와 같은 방식으로 암호문을 폰 안에서 푼다. (HKDF-SHA256 + AES-256-GCM) */
final class Crypt {
    private static byte[] u(String s) { return s.getBytes(StandardCharsets.UTF_8); }
    private static byte[] mac(byte[] k, byte[] d) throws Exception { Mac m = Mac.getInstance("HmacSHA256"); m.init(new SecretKeySpec(k, "HmacSHA256")); return m.doFinal(d); }

    static String open(String key, String chat, String sealed, String aad) throws Exception {
        byte[] info = u(chat), t = Arrays.copyOf(info, info.length + 1); t[info.length] = 1;
        byte[] k = mac(mac(u("a-messenger-v1"), Base64.getUrlDecoder().decode(key)), t), b = Base64.getUrlDecoder().decode(sealed);
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.DECRYPT_MODE, new SecretKeySpec(k, "AES"), new GCMParameterSpec(128, b, 0, 12)); c.updateAAD(u(aad));
        return new String(c.doFinal(b, 12, b.length - 12), StandardCharsets.UTF_8);
    }
}
