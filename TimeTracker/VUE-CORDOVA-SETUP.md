# Vue.js + Cordova Integration Guide

This project integrates your Vue.js web application with Apache Cordova to create a mobile Android app.

## Project Structure

```
TimeTracker/
├── vue-app/              # Your Vue.js project goes here
│   ├── src/
│   ├── package.json
│   ├── vue.config.js
│   └── ...
├── www/                  # Cordova web files (auto-generated from Vue.js build)
├── platforms/            # Android platform files
├── config.xml           # Cordova configuration
├── build-vue-cordova.js # Build script
└── package.json         # Main project package.json
```

## Setup Instructions

### 1. Copy Your Vue.js Project

Copy your entire Vue.js project into the `vue-app` directory:

```bash
# If your Vue.js project is in a separate directory
cp -r /path/to/your/vue-project/* ./vue-app/

# Or manually copy all files from your Vue.js project to the vue-app folder
```

### 2. Install Dependencies

```bash
# Install main project dependencies
npm install

# The Vue.js dependencies will be installed automatically during build
```

### 3. Build and Run

```bash
# Build Vue.js app and copy to www directory
npm run build:vue

# Build Android APK
npm run build:android

# Run on Android device/emulator
npm run run:android

# Serve for testing in browser
npm run serve:android
```

## Important Notes

### Vue.js Configuration

Make sure your Vue.js project has the correct build configuration:

1. **Public Path**: If you're using Vue Router with history mode, you may need to set the `publicPath` in your `vue.config.js`:

```javascript
// vue.config.js
module.exports = {
  publicPath: './', // Important for Cordova
  outputDir: 'dist',
  assetsDir: 'static'
}
```

2. **Router Mode**: For Cordova, use `hash` mode instead of `history` mode:

```javascript
// In your Vue Router configuration
const router = new VueRouter({
  mode: 'hash', // Use hash mode for Cordova
  routes: [...]
})
```

### Cordova Plugins

If you need native device features, install Cordova plugins:

```bash
# Example: Camera plugin
cordova plugin add cordova-plugin-camera

# Example: Device info plugin
cordova plugin add cordova-plugin-device
```

### Development Workflow

1. Develop your Vue.js app in the `vue-app` directory
2. Test in browser using `npm run serve:android`
3. Build and test on device using `npm run run:android`

## Troubleshooting

- **Build fails**: Check that your Vue.js project has a `package.json` with a `build` script
- **App doesn't load**: Ensure your Vue.js app uses relative paths (`./` instead of `/`)
- **Router issues**: Use hash mode instead of history mode for routing
- **CORS issues**: Make sure your API calls work with Cordova's security model

## Next Steps

1. Copy your Vue.js project to the `vue-app` directory
2. Run `npm run build:vue` to test the build process
3. Run `npm run run:android` to test on your Android device/emulator
