const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Building Vue.js app for Cordova...');

// Check if vue-app directory exists
const vueAppDir = path.join(__dirname, 'vue-app');
const wwwDir = path.join(__dirname, 'www');

if (!fs.existsSync(vueAppDir)) {
    console.error('❌ vue-app directory not found! Please copy your Vue.js project into the vue-app folder.');
    process.exit(1);
}

// Check if package.json exists in vue-app
const vuePackageJson = path.join(vueAppDir, 'package.json');
if (!fs.existsSync(vuePackageJson)) {
    console.error('❌ package.json not found in vue-app directory!');
    process.exit(1);
}

try {
    // Navigate to vue-app directory and install dependencies
    console.log('📦 Installing Vue.js dependencies...');
    execSync('npm install', { cwd: vueAppDir, stdio: 'inherit' });
    
    // Build Vue.js app
    console.log('🔨 Building Vue.js app...');
    execSync('npm run build', { cwd: vueAppDir, stdio: 'inherit' });
    
    // Check if dist directory exists
    const distDir = path.join(vueAppDir, 'dist');
    if (!fs.existsSync(distDir)) {
        console.error('❌ Vue.js build failed - dist directory not found!');
        process.exit(1);
    }
    
    // Clear www directory (except cordova.js)
    console.log('🧹 Cleaning www directory...');
    const files = fs.readdirSync(wwwDir);
    files.forEach(file => {
        if (file !== 'cordova.js') {
            const filePath = path.join(wwwDir, file);
            if (fs.statSync(filePath).isDirectory()) {
                fs.rmSync(filePath, { recursive: true, force: true });
            } else {
                fs.unlinkSync(filePath);
            }
        }
    });
    
    // Copy Vue.js build files to www
    console.log('📋 Copying Vue.js build files to www...');
    copyRecursiveSync(distDir, wwwDir);
    
    console.log('✅ Vue.js app successfully built and copied to www directory!');
    console.log('📱 You can now run: cordova run android');
    
} catch (error) {
    console.error('❌ Build failed:', error.message);
    process.exit(1);
}

function copyRecursiveSync(src, dest) {
    const exists = fs.existsSync(src);
    const stats = exists && fs.statSync(src);
    const isDirectory = exists && stats.isDirectory();
    
    if (isDirectory) {
        if (!fs.existsSync(dest)) {
            fs.mkdirSync(dest);
        }
        fs.readdirSync(src).forEach(childItemName => {
            copyRecursiveSync(path.join(src, childItemName), path.join(dest, childItemName));
        });
    } else {
        fs.copyFileSync(src, dest);
    }
}
