# 앱이 폰을 얼마나 쓰는지 잰다: 켜 뒀을 때, 홈으로 나갔을 때, 화면을 껐을 때
P=kr.family.a; adb root; sleep 3; adb wait-for-device; adb install -r docs/A.apk || exit 1
pids() { adb shell ps -A -o PID,NAME | tr -d '\r' | grep -E 'kr\.family\.a|sandboxed_process' | awk '{print $1}'; }
ticks() { T=0; for p in $(pids); do v=$(adb shell cat /proc/$p/stat 2>/dev/null | tr -d '\r' | sed 's/.*) //' | awk '{print $12+$13}'); T=$((T+${v:-0})); done; echo $T; }
use() { a=$(ticks); s=$(date +%s%N); sleep $2; b=$(ticks); e=$(date +%s%N); echo "LOAD $1 $(( (b-a)*1000000000/(e-s) ))% (코어 하나 기준, $a→$b, 프로세스 $(pids | wc -l)개)"; }
adb logcat -G 16M; adb logcat -c; adb shell pm grant $P android.permission.POST_NOTIFICATIONS; adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 25
use "켜 둠" 20; adb shell dumpsys meminfo $P | grep -E "TOTAL PSS|TOTAL:" | head -1 | sed 's/^/LOAD 메모리 /'; adb shell dumpsys meminfo | grep -iE "kr.family|sandboxed" | head -4 | sed 's/^/LOAD 메모리 /'
adb shell input keyevent HOME; sleep 5; use "홈으로 나간 직후" 20; sleep 40; use "1분 뒤" 30; adb shell input keyevent SLEEP; sleep 5; use "화면 끔" 30
adb shell dumpsys alarm | grep -c "$P" | sed 's/^/LOAD 알람 /'; adb shell dumpsys power | grep -i "wake lock\|WakeLock" | grep -i "$P\|a:call" | sed 's/^/LOAD 깨움 /'; adb shell dumpsys activity services $P | grep -c ServiceRecord | sed 's/^/LOAD 서비스 /'; echo "LOAD 끝"
adb logcat -b all -d > all.txt
grep -E "am_kill|am_proc_died|am_crash|am_anr|FATAL|Fatal signal|has died|Force stopping|Killing [0-9]+:|am_low_memory|killinfo|RenderProcessGone|crash_dump|tombstone|SIGSEGV|SIGTRAP|SIGABRT|>>> |system_server.*(crash|died|restart)|boot_progress_start|am_proc_died|Zygote.*exit|Abort message|backtrace:|#0[0-9] pc" all.txt | grep -E "family|webview|system_server|boot_progress|Zygote|killinfo|FATAL|Fatal|SIG|Abort|#0|crash_dump" | tail -45 | cut -c1-260 | sed 's/^/WHY /'
adb shell cat /proc/meminfo | head -3 | sed 's/^/WHY /'
