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
go(process.argv[2]==="call"?{type:"call",chat:"family",title:"엄마님의 음성통화",body:"눌러서 받기"}:process.argv[2]==="unring"?{type:"unring",chat:"family"}:{type:"msg",chat:"family",id:"x",author:"m",name:"엄마",title:"단톡방",body:"엄마: 새 메시지"});
J
node send.js msg; sleep 12; adb shell cmd statusbar expand-notifications; sleep 3; shot push
M=$(adb shell dumpsys notification --noredact | grep -c "NotificationRecord.*pkg=$P"); echo "MSG NOTI: $M"; adb shell cmd statusbar collapse
adb shell appops set $P USE_FULL_SCREEN_INTENT deny; node send.js call; sleep 10; shot call; C=$(adb shell dumpsys notification --noredact | grep "NotificationRecord.*pkg=$P" | grep -c "tag=call"); echo "CALL NOTI: $C"
# 잠긴 화면에서도 큰 전화 화면이 뜨지 않아야 한다
node send.js unring; sleep 6; adb shell appops set $P USE_FULL_SCREEN_INTENT allow; adb shell input keyevent SLEEP; sleep 2; node send.js call; sleep 10; L=$(adb shell dumpsys notification --noredact | grep "NotificationRecord.*pkg=$P" | grep -c "tag=call"); echo "LOCKED: $L"; adb shell input keyevent WAKEUP; sleep 2; shot locked
echo "TOP: $(adb shell dumpsys activity activities | grep -m1 -i resumedactivity)"; adb shell wm dismiss-keyguard
node send.js unring; sleep 8; U=$(adb shell dumpsys notification --noredact | grep "NotificationRecord.*pkg=$P" | grep -c "tag=call"); echo "AFTER UNRING: $U"
# 갤러리에서 공유: 목록에 나오고, 받은 사진을 앱이 읽을 수 있어야 한다
adb shell mkdir -p /sdcard/Pictures; adb shell screencap -p /sdcard/Pictures/t.png; adb shell content call --uri content://media --method scan_volume --arg external_primary >/dev/null; sleep 4
I=$(adb shell content query --uri content://media/external/images/media --projection _id | tail -1 | grep -o '_id=[0-9]*' | cut -d= -f2)
for m in image/jpeg image/heic video/mp4; do echo "SHARE $m: $(adb shell cmd package query-activities --brief -a android.intent.action.SEND_MULTIPLE -t $m | grep -c $P)"; done
adb logcat -c; adb shell am start -a android.intent.action.SEND -t image/png --eu android.intent.extra.STREAM content://media/external/images/media/$I --grant-read-uri-permission -n $P/.MainActivity; sleep 2; shot share; H=$(adb logcat -d -s share | grep -c "got 1"); echo "SHARE GOT: $H id=$I"; adb logcat -d -s share | tail -5
# 스스로 업데이트: 같은 열쇠로 서명한 앱을 앱이 직접 설치한다
adb shell appops set $P REQUEST_INSTALL_PACKAGES allow; O=$(adb shell stat -c %u /data/data/$P); adb push test.apk /data/data/$P/cache/t.apk >/dev/null; adb shell chown $O:$O /data/data/$P/cache/t.apk; adb shell restorecon /data/data/$P/cache/t.apk
B=$(adb shell dumpsys package $P | grep -m1 lastUpdateTime); adb logcat -c; adb shell am broadcast -a test -n $P/.Updater; sleep 15; shot update; A=$(adb shell dumpsys package $P | grep -m1 lastUpdateTime); echo "UPDATE: $B →$A"; adb logcat -d -s update | tail -4
adb shell cmd statusbar expand-notifications; sleep 3; shot updated; adb shell cmd statusbar collapse; adb shell am start -W -n $P/.MainActivity; sleep 5; echo "REOPEN: $(adb shell pidof $P)"
adb shell cat /data/data/$P/shared_prefs/a.xml | grep -o 'lastpush" value="[0-9]*'
adb logcat -d | grep -E "FATAL|AndroidRuntime| A  *:|UnifiedPush|EmbeddedDistrib" | tail -20
[ "$M" -ge 1 ] && [ "$C" -ge 1 ] && [ "$L" -ge 1 ] && [ "$U" = 0 ] && [ "$H" = 1 ] && [ "$A" != "$B" ]
