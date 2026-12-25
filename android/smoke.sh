# 가상 폰에서 앱을 열어 보고, 전화 화면을 띄워 보고, 죽지 않는지 확인
P=kr.family.a; shot() { adb exec-out screencap -p > s.png; convert s.png -resize 270x -quality 60 s.jpg; echo "SHOT $1 $(base64 -w0 s.jpg)"; }
which convert >/dev/null || sudo apt-get install -y imagemagick >/dev/null
adb root; sleep 3; adb wait-for-device
adb install -r docs/A.apk || exit 1
adb logcat -c; adb shell am start -W -n $P/.MainActivity; sleep 12; shot main
adb shell cmd uimode night yes; sleep 9; shot dark; adb shell cmd uimode night no
adb shell am start -n $P/.RingActivity --es chat family --es title "엄마님의\ 음성통화"; sleep 4; shot ring
adb shell am start -a android.intent.action.VIEW -d "amessenger://join/ABCDEF1234"; sleep 8; shot join
adb shell dumpsys notification | grep -E "NotificationChannel\{.*mId='(msg|call|live)[^']*'" | cut -c1-110 | sort -u | head
adb shell am start -W -a android.intent.action.RINGTONE_PICKER >/dev/null; sleep 4; shot picker; adb shell input keyevent BACK
echo "PID $(adb shell pidof $P)"; adb logcat -d | grep -E "FATAL|AndroidRuntime|chromium.*(Error|error)" | head -30
! adb logcat -d | grep -q "FATAL EXCEPTION" && [ -n "$(adb shell pidof $P)" ]
