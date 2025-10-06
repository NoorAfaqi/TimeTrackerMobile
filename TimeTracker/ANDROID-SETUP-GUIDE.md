# Android Development Environment Setup Guide

## 🚨 Required Setup for Cordova Android Development

Your Cordova project needs the Android development environment to build and run Android apps. Here's how to set it up:

## **Option 1: Quick Setup with Android Studio (Recommended)**

### 1. Download and Install Android Studio
- Go to: https://developer.android.com/studio
- Download Android Studio for Windows
- Run the installer and follow the setup wizard
- **Important**: Make sure to install the Android SDK during setup

### 2. Configure Environment Variables
After installing Android Studio, add these to your system PATH:

```
JAVA_HOME=C:\Program Files\Android\Android Studio\jbr
ANDROID_HOME=C:\Users\[YourUsername]\AppData\Local\Android\Sdk
```

Add to PATH:
```
%JAVA_HOME%\bin
%ANDROID_HOME%\tools
%ANDROID_HOME%\platform-tools
%ANDROID_HOME%\build-tools
```

### 3. Install Required SDK Components
Open Android Studio and go to:
- **Tools** → **SDK Manager**
- Install these components:
  - **Android SDK Platform 35** (API Level 35)
  - **Android SDK Build-Tools** (latest version)
  - **Android SDK Platform-Tools**
  - **Android SDK Tools**

## **Option 2: Manual Setup (Advanced)**

### 1. Install Java JDK
- Download JDK 8 or higher from: https://www.oracle.com/java/technologies/downloads/
- Install and set `JAVA_HOME` environment variable

### 2. Install Android SDK
- Download Android SDK from: https://developer.android.com/studio#command-tools
- Extract to a folder (e.g., `C:\Android\Sdk`)
- Set `ANDROID_HOME` environment variable

### 3. Install Gradle
- Download from: https://gradle.org/releases/
- Extract and add to PATH

## **Verification Steps**

After installation, verify everything works:

```bash
# Check Java
java -version
javac -version

# Check Android SDK
cordova requirements android

# Check if you can build
cordova build android
```

## **Quick Test Commands**

Once setup is complete, try these commands:

```bash
# Clean and rebuild
npm run clean
npm run build:vue

# Build Android APK
npm run build:android

# Run on device/emulator
npm run run:android
```

## **Troubleshooting**

### Common Issues:

1. **"Java not found"**
   - Make sure JAVA_HOME is set correctly
   - Restart your terminal/command prompt

2. **"Android SDK not found"**
   - Check ANDROID_HOME environment variable
   - Verify SDK is installed in the correct location

3. **"Gradle not found"**
   - Install Gradle or use Android Studio's bundled version
   - Add Gradle to your PATH

4. **"Target SDK version error"**
   - Install Android SDK Platform 35
   - Update build tools to latest version

## **Alternative: Use Online Build Services**

If local setup is complex, consider:
- **PhoneGap Build** (now Adobe PhoneGap)
- **Ionic Appflow**
- **Cordova Build Service**

## **Next Steps**

1. Install Android Studio (Option 1 is easiest)
2. Set up environment variables
3. Install required SDK components
4. Run `cordova requirements android` to verify
5. Try `npm run run:android` again

## **Need Help?**

- Check Cordova documentation: https://cordova.apache.org/docs/
- Android Studio setup guide: https://developer.android.com/studio/install
- Cordova Android platform guide: https://cordova.apache.org/docs/en/latest/guide/platforms/android/
