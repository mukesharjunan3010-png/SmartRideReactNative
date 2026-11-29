# SmartRide Mobile (React Native + Expo)

Same backend as the website (Django REST + JWT). Screens: Login/Register, Home, Pickup, Vehicle & Fare (promo),
Live Tracking, Payment + Invoice (share), Ride History (rebook), Profile, Settings.

## Run on your phone
1. Install **Expo Go** from Play Store / App Store.
2. PC and phone on the **same Wi-Fi**.
3. Start Django so the phone can reach it:
   `cd backend && venv\Scripts\activate && python manage.py runserver 0.0.0.0:8000`
   (or double-click `start-website.bat`)
4. `cd mobile && npm install && npx expo start` (or `start-mobile.bat`)
5. Scan the QR code with Expo Go (Android) / Camera app (iPhone).

The app finds the Django server automatically (same IP as Expo, port 8000).
If login says *"Cannot reach the server"*: Login screen -> **Server settings** -> enter `PC-IP:8000` -> **Test & Save**.

Windows Firewall may ask to allow Python / Node on private networks -> click **Allow**.

## Android emulator
Works without setup (uses 10.0.2.2:8000).

## Build an installable APK (optional)
```
npm install -g eas-cli
eas login
eas build -p android --profile preview
```
Before building, set your server URL: `EXPO_PUBLIC_API_URL=http://<server>:8000/api`.
