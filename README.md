# Daily Walk

A habit tracker for daily habits (water, exercise, devotional, prayer, and any you add), with daily reminders and a calorie diary.

## Run it on your phone

1. Install **Expo Go** from the App Store or Google Play.
2. In this folder run:
   ```sh
   npm install --legacy-peer-deps
   npx expo start
   ```
3. Scan the QR code. On Android, use the Expo Go app; on iPhone, use the Camera app. Your phone and computer need to be on the same Wi-Fi.
4. Allow notifications when asked. Then go to **Settings → Send a test reminder**.

`npx expo start --web` opens a browser preview. Reminders only work on a phone.

## Features

- **Today**: check off habits and count glasses or prayers, with streaks and a daily verse. Use the arrows to go back to earlier days.
- **Food**: a calorie diary split by meal. It has a quick list of common foods, including Filipino dishes, plus your recent foods. You can also search online via the free Open Food Facts database or enter calories by hand.
- **Progress**: a 7-day habit grid and a calorie chart against your goal.
- **Settings**: turn reminders on or off, set your calorie goal, and add or edit habits. Each habit gets its own icon, color, daily goal, reminder times, and reminder message.

All data is stored on the device only.

## Download the Android app

Every push to `main` builds a new APK with GitHub Actions and publishes it on the repo's **Releases** page. Download the latest `DailyWalk-v1.0.N.apk` on your phone and open it. If Android asks, allow installs from your browser.

### Building with EAS instead

You need a free Expo account (`npx eas-cli@latest login`).

```sh
npx eas-cli@latest build:configure                      # one-time setup
npx eas-cli@latest build -p android --profile preview   # installable Android build
npx eas-cli@latest build -p ios                         # needs an Apple Developer account
```
