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
node send.js call; sleep 10; shot call; C=$(adb shell dumpsys notification --noredact | grep "NotificationRecord.*pkg=$P" | grep -c "tag=call"); echo "CALL NOTI: $C"
node send.js unring; sleep 8; U=$(adb shell dumpsys notification --noredact | grep "NotificationRecord.*pkg=$P" | grep -c "tag=call"); echo "AFTER UNRING: $U"
# 전화 화면 뒤의 사진. 진짜 가족 사진 대신 시험용 그림을 쓴다
convert -size 756x1344 gradient:skyblue-orange -fill white -draw "circle 378,800 378,640" t.jpg; adb push t.jpg /data/local/tmp/ring.jpg >/dev/null; OWN=$(adb shell stat -c %U:%G /data/data/$P/files 2>/dev/null || adb shell stat -c %U:%G /data/data/$P); adb shell "mkdir -p /data/data/$P/files; cp /data/local/tmp/ring.jpg /data/data/$P/files/ring.jpg; chown -R $OWN /data/data/$P/files; restorecon -R /data/data/$P/files"
adb shell am start -n $P/.RingActivity --es chat family --es title "엄마님의\ 음성통화"; sleep 4; shot ringphoto
adb shell cat /data/data/$P/shared_prefs/a.xml | grep -o 'lastpush" value="[0-9]*'
adb logcat -d | grep -E "FATAL|AndroidRuntime| A  *:|UnifiedPush|EmbeddedDistrib" | tail -20
[ "$M" -ge 1 ] && [ "$C" -ge 1 ] && [ "$U" = 0 ]
