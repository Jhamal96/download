#!/usr/bin/env bash
# Runs on a booted emulator: opens every screen, then checks that an over-the-air update arrives and applies.
# device-test.sh <apk> <folder with the update> <folder for screenshots>
set -euo pipefail
apk=$1 update=$2 shots=$3 id=org.ajdapp.downloads.app
cd "$(dirname "$0")/.."
mkdir -p "$shots" /tmp/empty

shot() { sleep "${2:-2}"; adb exec-out screencap -p > "$shots/$1.png"; }
screen() { adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || true; adb shell cat /sdcard/ui.xml; }
see() { for _ in $(seq 25); do if screen | grep -qF "$1"; then echo "saw: $1"; return; fi; sleep 2; done; echo "missing: $1"; adb exec-out screencap -p > "$shots/failed.png"; adb logcat -d | grep -E "ReactNativeJS|AndroidRuntime|dev.expo.updates" | tail -60; exit 1; }
tap() { see "$1"; screen | python3 -c "
import re,sys
for n in re.findall(r'<node [^>]*>', sys.stdin.read()):
    if 'text=\"'+sys.argv[1]+'\"' in n or 'content-desc=\"'+sys.argv[1]+'\"' in n:
        a,b,c,d=map(int,re.search(r'bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]',n).groups());print((a+c)//2,(b+d)//2);break" "$1" | xargs adb shell input tap; }

adb reverse tcp:8788 tcp:8788
node scripts/test-server.mjs /tmp/empty & server=$!
sleep 1
adb install -r "$apk"
adb logcat -c
adb shell monkey -p $id -c android.intent.category.LAUNCHER 1 >/dev/null
see 'Every AJD app'; shot home 4
adb shell input swipe 420 1080 800 1290 900; shot lens 2
adb shell input swipe 540 1500 540 900 400; shot home-scrolled
tap 'Apps'; see 'Search by name'; shot apps
adb shell input swipe 540 1500 540 1000 400; shot apps-scrolled
tap 'Couchlist, details' 2>/dev/null || true; shot sheet 3
adb shell input keyevent BACK; sleep 1
tap 'Dashboard'; see 'Downloads by app'; shot dashboard
adb shell cmd uimode night yes; shot dashboard-dark 4
tap 'Home'; shot home-dark
adb shell cmd uimode night no
size=$(adb shell wm size | grep -o '[0-9]*x[0-9]*' | tail -1)
adb shell wm size 2200x1440; adb shell wm density 320; shot dex-home 6
tap 'Dashboard'; shot dex-dashboard
adb shell wm size reset; adb shell wm density reset; sleep 3; echo "restored $size"

kill $server; node scripts/test-server.mjs "$update" & server=$!
sleep 1
adb shell am force-stop $id
adb shell monkey -p $id -c android.intent.category.LAUNCHER 1 >/dev/null
see 'A new version is ready.'; shot update-ready 1
tap 'Restart'
see 'Updated over the air'; shot update-applied 3
kill $server
if adb logcat -d | grep -E "FATAL EXCEPTION"; then exit 1; fi
echo "All screens opened and the update applied."
