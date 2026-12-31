# 가상 폰에 진짜 푸시를 보내 본다: 등록 → 웹푸시 전송 → 알림창 확인
P=kr.family.a; shot() { adb exec-out screencap -p > s.png; convert s.png -resize 270x -quality 60 s.jpg; echo "SHOT $1 $(base64 -w0 s.jpg)"; }
which convert >/dev/null || sudo apt-get install -y imagemagick >/dev/null
adb root; sleep 3; adb wait-for-device; adb install -r test.apk || exit 1
adb shell pm grant $P android.permission.POST_NOTIFICATIONS 2>/dev/null
adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 8
KEY=$(node -e 'const w=require("web-push"),k=w.generateVAPIDKeys();require("fs").writeFileSync("k.json",JSON.stringify(k));console.log(k.publicKey)')
for t in 1 2 3; do
  adb shell am broadcast -n $P/.ActionReceiver -a reg --es vapid "$KEY"
  for i in $(seq 1 12); do sleep 5; adb shell cat /data/data/$P/shared_prefs/a.xml > a.xml; grep -q 'name="sub"' a.xml && break 2; done
  adb shell am force-stop com.google.android.gms; sleep 5
done
grep -o 'name="sub">[^<]*' a.xml | cut -c1-160 || echo "NO SUB"
adb shell input keyevent HOME; sleep 2; adb shell am kill $P; sleep 2; echo "PID before: $(adb shell pidof $P)"
cat > send.js <<'J'
const w=require("web-push"),fs=require("fs"),k=JSON.parse(fs.readFileSync("k.json"));
const s=JSON.parse(fs.readFileSync("a.xml","utf8").match(/name="sub">([^<]*)/)[1].replace(/&quot;/g,'"').replace(/&amp;/g,"&"));
w.setVapidDetails("mailto:admin@a-messenger.invalid",k.publicKey,k.privateKey);
const go=p=>w.sendNotification(s,JSON.stringify({t:Date.now(),...p}),{TTL:600,urgency:"high"}).then(r=>console.log("SENT",p.type,r.statusCode),e=>{console.log("SEND FAIL",e.statusCode,e.body||e.message);process.exitCode=1});
go(process.argv[2]==="vcall"?{type:"call",chat:"m_x",vid:1,title:"엄마님의 영상통화",body:"눌러서 받기"}:process.argv[2]==="unvcall"?{type:"unring",chat:"m_x"}:process.argv[2]==="call"?{type:"call",chat:"family",title:"엄마님의 음성통화",body:"눌러서 받기"}:process.argv[2]==="unring"?{type:"unring",chat:"family"}:{type:"msg",chat:"family",id:"x",author:"m",name:"엄마",title:"단톡방",body:"엄마: 새 메시지"});
J
node send.js msg; sleep 12; adb shell cmd statusbar expand-notifications; sleep 3; shot push
M=$(adb shell dumpsys notification --noredact | grep -c "NotificationRecord.*pkg=$P"); echo "MSG NOTI: $M"; adb shell cmd statusbar collapse
top() { adb shell dumpsys activity activities | grep -m1 -E "topResumedActivity|mResumedActivity|ResumedActivity" | tr -d '\r'; }
noti() { adb shell dumpsys notification --noredact | grep "NotificationRecord.*pkg=$P" | grep -c "tag=call"; }
# 1) 권한이 없을 때: 작은 창
adb shell appops set $P SYSTEM_ALERT_WINDOW deny; node send.js call; sleep 9; shot small; C=$(noti); echo "CALL NOTI: $C"; node send.js unring; sleep 6
# 2) 폰을 쓰는 중 + 다른 앱 위에 표시 허용: 큰 화면
adb shell appops set $P SYSTEM_ALERT_WINDOW allow; adb shell input keyevent HOME; sleep 2; node send.js call; sleep 9; shot using; T1=$(top); echo "BIG USING: $T1"; SC="SOUND CALL: $(adb shell dumpsys notification | grep -o "NotificationChannel{mId='call_[^}]*" | tail -1 | grep -o "mSound=[^,]*") playing=$(adb shell dumpsys audio | grep "USAGE_NOTIFICATION_RINGTONE" | grep -c "state:started")"; echo "$SC"; node send.js unring; sleep 6; T1E=$(top); echo "AFTER UNRING TOP: $T1E"; U=$(noti); echo "AFTER UNRING: $U"
# 영상통화가 오면 큰 화면에 영상통화라고 나온다
adb shell input keyevent HOME; sleep 2; node send.js vcall; sleep 9; shot video; adb shell uiautomator dump /sdcard/v.xml >/dev/null 2>&1; V=$(adb shell cat /sdcard/v.xml | grep -c "영상통화가 왔어요"); W=$(adb shell cat /sdcard/v.xml | grep -o 'text="엄마"' | wc -l); echo "VIDEO RING: $V $W"; node send.js unvcall; sleep 6
# 3) 잠긴 폰, 다른 앱 위에 표시 없이: 큰 화면
adb shell appops set $P SYSTEM_ALERT_WINDOW deny; adb shell locksettings set-pin 1234 >/dev/null; adb shell input keyevent SLEEP; sleep 3; node send.js call; sleep 9; T2=$(top); echo "BIG LOCKED: $T2"; shot locked; L=$(noti); echo "LOCKED: $L"
# 받기를 누르면 잠금 위에서 앱이 열린다
adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; XY=$(adb shell cat /sdcard/u.xml | tr '>' '\n' | grep 'content-desc="받기"' | grep -o 'bounds="[^"]*"' | grep -o '[0-9]*' | tr '\n' ' '); set -- $XY; echo "ANSWER AT: $XY"; [ -n "$4" ] && adb shell input tap $((($1+$3)/2)) $((($2+$4)/2)); sleep 7; T3=$(top); echo "ANSWERED: $T3"; shot answered; echo "AFTER ANSWER: $(noti)"
adb shell locksettings clear --old 1234 >/dev/null; adb shell input keyevent WAKEUP; adb shell wm dismiss-keyguard; adb shell input keyevent HOME; sleep 2
# 갤러리에서 공유: 목록에 나오고, 받은 사진을 앱이 읽을 수 있어야 한다
adb shell mkdir -p /sdcard/Pictures; adb shell screencap -p /sdcard/Pictures/t.png; adb shell content call --uri content://media --method scan_volume --arg external_primary >/dev/null; sleep 4
I=$(adb shell content query --uri content://media/external/images/media --projection _id | tail -1 | grep -o '_id=[0-9]*' | cut -d= -f2)
for m in image/jpeg image/heic video/mp4; do echo "SHARE $m: $(adb shell cmd package query-activities --brief -a android.intent.action.SEND_MULTIPLE -t $m | grep -c $P)"; done
adb logcat -c; adb shell am start -a android.intent.action.SEND -t image/png --eu android.intent.extra.STREAM content://media/external/images/media/$I --grant-read-uri-permission -n $P/.MainActivity; sleep 2; shot share; H=$(adb logcat -d -s share | grep -c "got 1"); echo "SHARE GOT: $H id=$I"; adb logcat -d -s share | tail -5
# 최근 사진: 허용 전에는 못 읽고, 허용하면 목록·작은 그림·원본을 읽는다
adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 5; for m in IMAGES VIDEO VISUAL_USER_SELECTED; do adb shell pm revoke $P android.permission.READ_MEDIA_$m 2>/dev/null; done; sleep 3; adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 7; adb logcat -c
adb shell am broadcast -n $P/.ActionReceiver -a recent >/dev/null; sleep 3; echo "RECENT DENIED: $(adb logcat -d -s recent | grep -cE 'thumb|read')"
adb shell pm grant $P android.permission.READ_MEDIA_IMAGES; adb shell pm grant $P android.permission.READ_MEDIA_VIDEO; adb logcat -c; adb shell am broadcast -n $P/.ActionReceiver -a recent >/dev/null; sleep 5; adb logcat -d -s recent | tail -5; R=$(adb logcat -d -s recent | grep -cE "list [1-9]|thumb [1-9][0-9]{3}|read [1-9]"); echo "RECENT OK: $R"
D=$(adb shell "cat /sdcard/Download/*/doc.txt" | tr -d "\r"); echo "DOC SAVED: $D"
# 카메라: 처음에는 폰이 물어보고, 허락하면 웹 화면이 카메라를 켤 수 있다
adb shell pm revoke $P android.permission.CAMERA 2>/dev/null; sleep 2; adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 9; adb logcat -c; adb shell am broadcast -n $P/.ActionReceiver -a cam >/dev/null; sleep 5; K1=$(top); echo "CAM ASK: $K1"; shot cam; adb shell input keyevent BACK; sleep 3; echo "CAM DENIED: $(adb logcat -d | grep -o 'CAM [a-z]* [A-Za-z0-9]*' | tail -1)"
adb shell pm grant $P android.permission.CAMERA; adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 5; adb logcat -c; adb shell am broadcast -n $P/.ActionReceiver -a cam >/dev/null; sleep 8; K2=$(adb logcat -d | grep -o 'CAM ok [0-9x]*' | tail -1); echo "CAM GRANTED: $K2"; adb logcat -d | grep -o 'CAM no .*' | tail -2
# 알림음: 고르지 않으면 도헌이톡, 고르면 그 소리로 바뀌고 앱을 닫아도 그 소리로 알린다
snd() { adb shell dumpsys notification | grep -o "NotificationChannel{mId='msg_[^}]*" | tail -1 | grep -o "mSound=[^,]*"; }
S1=$(snd); echo "SOUND DEFAULT: $S1"; for v in app:3 app:6 app:9 phone none app:2; do adb logcat -c; adb shell am broadcast -n $P/.ActionReceiver -a snd --es v $v >/dev/null; sleep 1; PL=$(adb shell dumpsys media.metrics 2>/dev/null | grep -c "doheon" ); AU=$(adb shell dumpsys audio | grep -A40 "players:" | grep -c "USAGE_NOTIFICATION .*state:started\|state:started.*USAGE_NOTIFICATION "); sleep 3; echo "SOUND $v: $(snd) $(adb logcat -d | grep -o 'SND [^"]*' | tail -1) playing=$AU errors=$(adb logcat -d | grep -c 'Ringtone.*rror\|MediaPlayer.*rror')"; done; S2=$(snd)
# 스스로 업데이트: 같은 열쇠로 서명한 앱을 앱이 직접 설치한다
adb shell appops set $P REQUEST_INSTALL_PACKAGES allow; O=$(adb shell stat -c %u /data/data/$P); adb push test.apk /data/data/$P/cache/t.apk >/dev/null; adb shell chown $O:$O /data/data/$P/cache/t.apk; adb shell restorecon /data/data/$P/cache/t.apk
B=$(adb shell dumpsys package $P | grep -m1 lastUpdateTime); adb logcat -c; adb shell am broadcast -a test -n $P/.Updater; sleep 15; shot update; A=$(adb shell dumpsys package $P | grep -m1 lastUpdateTime); echo "UPDATE: $B →$A"; adb logcat -d -s update | tail -4
adb shell cmd statusbar expand-notifications; sleep 3; shot updated; adb shell cmd statusbar collapse; adb shell am start -W -n $P/.MainActivity; sleep 5; echo "REOPEN: $(adb shell pidof $P)"
S3=$(snd); echo "SOUND AFTER UPDATE: $S3"; adb shell am force-stop $P; sleep 2; adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 6; S4=$(snd); echo "SOUND AFTER RESTART: $S4"
adb shell cat /data/data/$P/shared_prefs/a.xml | grep -o 'lastpush" value="[0-9]*'
adb logcat -d | grep -E "FATAL|AndroidRuntime| A  *:|UnifiedPush|EmbeddedDistrib" | tail -20
[ "$M" -ge 1 ] && [ "$C" -ge 1 ] && [[ "$T1" == *RingActivity* ]] && [[ "$T1E" != *RingActivity* ]] && [[ "$T2" == *RingActivity* ]] && [[ "$T3" == *MainActivity* ]] && [ "$U" = 0 ] && [ "$H" = 1 ] && [ "$R" = 3 ] && [ "$D" = hello ] && [ "$V" = 1 ] && [ "$W" = 1 ] && [[ "$K1" == *ermission* ]] && [[ "$K2" == "CAM ok"* ]] && [[ "$S1" == *raw/doheon1* ]] && [[ "$SC" == *"raw/ring4 playing=1"* ]] && [[ "$S2" == *raw/doheon2* ]] && [ "$S3" = "$S2" ] && [ "$S4" = "$S2" ] && [ "$A" != "$B" ]
