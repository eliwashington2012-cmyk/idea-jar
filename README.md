# Idea Jar 🫙

A pastel glass jar for your creative ideas. Add an idea, watch it drip in as a glossy ball, tilt your phone to roll them around, and tap one to read it.

## How it's built
- `web/index.html`: the whole jar (drawing, physics, sounds, the add/edit cards). Also works on its own as a web page.
- `App.tsx`: the phone app shell. It shows the jar and adds real tilt (expo-sensors), real buzzing (expo-haptics) and saving (AsyncStorage).
- After editing `web/index.html`, run `node scripts/build-html.js` to update the app.

## Try it free on your phone (Expo Go)
1. Install **Expo Go** from the App Store / Play Store.
2. On a computer: `npm install`, then `npx expo start --tunnel`.
3. Scan the QR code with your phone camera (iPhone) or with Expo Go (Android).

## Put it on the App Store
1. Join the Apple Developer Program ($99/year): developer.apple.com/programs
2. Make a free Expo account: expo.dev/signup
3. In `app.json`, change `com.yourname.ideajar` to something unique to you.
4. `npx eas-cli@latest login`
5. `npx eas-cli@latest build --platform ios --profile production` (builds in the cloud, no Mac needed)
6. `npx eas-cli@latest submit --platform ios` (uploads to App Store Connect)
7. In App Store Connect: add screenshots, a description and a privacy answer ("no data collected"), then submit for review.

Android: `npx eas-cli@latest build --platform android` then upload to Google Play ($25 one-time).
