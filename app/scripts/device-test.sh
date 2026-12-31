#!/usr/bin/env bash
# Runs on a booted emulator: opens every screen, then checks that an over-the-air update arrives and applies.
# device-test.sh <apk> <folder with the update> <folder for screenshots>
set -uo pipefail
apk=$1 update=$2 shots=$3 id=org.ajdapp.downloads.app bad=0 server=
cd "$(dirname "$0")/.."
mkdir -p "$shots" /tmp/empty
trap 'kill $server 2>/dev/null' EXIT

shot() { sleep "${2:-2}"; adb exec-out screencap -p > "$shots/$1.png"; }
screen() { adb shell rm -f /sdcard/ui.xml; adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; adb shell cat /sdcard/ui.xml 2>/dev/null; }
serve() { [ -n "$server" ] && kill "$server"; node scripts/test-server.mjs "$1" & server=$!; sleep 1; }
open() { adb shell am force-stop $id; adb shell am start -W -n $id/.MainActivity >/dev/null; see "$1"; }
# Keeps going after a failure, so one run reports everything that is wrong.
see() {
  local ui
  for _ in $(seq 12); do ui=$(screen); if grep -qF "$1" <<<"$ui"; then echo "saw: $1"; return 0; fi; sleep 1; done
  bad=$((bad + 1)); echo "missing: $1"; shot "missing-$bad" 0
  echo "on screen: $(grep -oE '(text|content-desc)="[^"]+"' <<<"$ui" | tr '\n' ' ' | head -c 1500)"
  adb logcat -d -b crash | tail -40
  adb logcat -d -s ReactNativeJS:W | tail -20
  adb logcat -d | grep -i 'expo.*updates' | tail -15 | cut -c1-600
  return 1
}
tap() {
  see "$1" || return 1
  local at
  at=$(screen | python3 -c "
import re, sys
for n in re.findall(r'<node [^>]*>', sys.stdin.read()):
    if 'text=\"' + sys.argv[1] + '\"' in n or 'content-desc=\"' + sys.argv[1] + '\"' in n:
        a, b, c, d = map(int, re.search(r'bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]', n).groups())
        print((a + c) // 2, (b + d) // 2)
        break" "$1")
  [ -n "$at" ] && adb shell input tap $at
}

adb reverse tcp:8788 tcp:8788
serve /tmp/empty
adb install -r "$apk" || exit 1
adb logcat -c
open 'Every AJD app'; shot home 4
adb shell input swipe 420 1080 800 1290 900; shot lens 2; see 'Every AJD app'
adb shell input swipe 540 1500 540 900 400; shot home-scrolled
open 'Every AJD app'; tap 'Apps'; see 'Search by name'; shot apps
adb shell input swipe 540 1500 540 1000 400; shot apps-scrolled
open 'Every AJD app'; tap 'Apps'; tap 'Couchlist, details'; see 'Runs in your browser'; shot sheet
adb shell input keyevent BACK; sleep 1; see 'Search by name'
tap 'Dashboard'; see 'Downloads by app'; tap 'Check for new builds'; see 'Builds are up to date.'; shot dashboard
adb shell cmd uimode night yes; shot dashboard-dark 4
tap 'Home'; shot home-dark
adb shell cmd uimode night no
adb shell wm size 2200x1440; adb shell wm density 320; sleep 4; see 'Every AJD app'; shot dex-home
screen | grep -qE 'ScrollView[^>]*bounds="\[0,0\]\[2200,' || { echo "The layout does not fill the wide window."; bad=$((bad + 1)); }
tap 'Dashboard'; shot dex-dashboard
adb shell wm size reset; adb shell wm density reset; sleep 3

serve "$update"
open 'Every AJD app'
see 'A new version is ready.'; shot update-ready 0
tap 'Restart'
see 'Updated over the air'; shot update-applied
adb logcat -d -b crash | grep -q "$id" && { echo "The app crashed."; adb logcat -d -b crash | tail -40; bad=$((bad + 1)); }
[ $bad = 0 ] && echo "All screens opened and the update applied." || { echo "$bad checks failed."; exit 1; }
