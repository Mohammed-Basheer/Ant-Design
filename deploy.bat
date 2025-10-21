@echo off
echo 🚀 Deploying PriceCompare India to Vercel...

REM Check if we're in the right directory
if not exist "package.json" (
    echo ❌ Error: package.json not found. Please run this script from the project root.
    pause
    exit /b 1
)

REM Build the project locally first
echo 🔨 Building project locally...
call npm run build

if %errorlevel% neq 0 (
    echo ❌ Build failed. Please fix the errors before deploying.
    pause
    exit /b 1
)

echo ✅ Build successful!

REM Check if Vercel CLI is installed
vercel --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 📦 Installing Vercel CLI...
    call npm install -g vercel
)

REM Login to Vercel
echo 🔐 Logging in to Vercel...
call vercel login

REM Deploy to Vercel
echo 🚀 Deploying to Vercel...
call vercel --prod

echo 🎉 Deployment complete!
echo.
echo 📋 Next steps:
echo 1. Set up environment variables in Vercel Dashboard
echo 2. Test your deployed app
echo 3. Configure custom domain (optional)
echo.
echo 🔗 Your app will be available at the URL shown above
pause
