#!/bin/bash
# Run from project root. Creates a disposable simulator, no signing identity required.
set -euo pipefail
device=${DEVICE_TYPE:-com.apple.CoreSimulator.SimDeviceType.iPhone-17}
runtime=${RUNTIME:-com.apple.CoreSimulator.SimRuntime.iOS-27-0}
id=org.threekingdoms.warriors.localqa
t=$(mktemp -d)
app="$t/QA.app"; mkdir -p "$app/game"
python3 -m zipfile -e dist/3K-Warriors.zip "$app/game"
if [[ "${FULL_PROLOGUE:-0}" == 1 ]]; then
 printf '%s\n' 'window.watchPrologue=true;' > "$app/run.js"
fi
cat tests/pilot.js tests/ios/run.js >> "$app/run.js"
python3 - "$app/Info.plist" "$id" <<'PY'
import plistlib,sys
p=dict(CFBundleIdentifier=sys.argv[2],CFBundleExecutable='QA',CFBundleName='QA',CFBundlePackageType='APPL',CFBundleVersion='1',CFBundleShortVersionString='1.0',MinimumOSVersion='17.0',LSRequiresIPhoneOS=True,UIDeviceFamily=[1],UILaunchScreen={},UIStatusBarHidden=True,UISupportedInterfaceOrientations=['UIInterfaceOrientationLandscapeLeft','UIInterfaceOrientationLandscapeRight'],UIApplicationSceneManifest=dict(UIApplicationSupportsMultipleScenes=False,UISceneConfigurations={'UIWindowSceneSessionRoleApplication':[dict(UISceneConfigurationName='QA',UISceneDelegateClassName='Scene')]}))
plistlib.dump(p,open(sys.argv[1],'wb'))
PY
xcrun --sdk iphonesimulator clang -isysroot "$(xcrun --sdk iphonesimulator --show-sdk-path)" -target arm64-apple-ios17.0-simulator -fobjc-arc -framework UIKit -framework Foundation -framework WebKit tests/ios/main.m -o "$app/QA"
udid=$(xcrun simctl create "3K temporary QA" "$device" "$runtime")
trap 'xcrun simctl shutdown "$udid" >/dev/null 2>&1 || true; xcrun simctl delete "$udid"' EXIT
xcrun simctl bootstatus "$udid" -b
xcrun simctl install "$udid" "$app"
report=$(xcrun simctl get_app_container "$udid" "$id" data)/Documents/report.json
xcrun simctl launch "$udid" "$id"
shot=0
for ((i=0;i<150;i++)); do
 sleep 1
 if test -f "$report"; then
  if grep -q playing "$report" && [ "$shot" = 0 ]; then xcrun simctl io "$udid" screenshot "$t/screen.png"; shot=1; fi
  if grep -Eq '(done|failed)' "$report"; then break; fi
 fi
done
cat "$report"; grep -q done "$report"
python3 - "$report" "$runtime" "$device" <<'PY'
import sys,json
v=json.load(open(sys.argv[1]));v.update(runtime=sys.argv[2],device=sys.argv[3],zip=json.load(open('dist/inventory.json'))['sha256']);json.dump(v,open('docs/qa/ios.json','w'),indent=2)
PY
sips -Z 1150 -s format jpeg "$t/screen.png" --out docs/qa/ios.jpg
