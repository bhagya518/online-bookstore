# 🔐 Create .env File

## ⚠️ IMPORTANT: Create this file manually

The `.env` file is ignored by Git for security reasons. You need to create it manually.

## 📝 Steps to Create .env File:

### Method 1: Using Command Line
```bash
# Navigate to your project directory
cd c:\Users\bhagy\OneDrive\Documents\CC\lab_exam\book

# Create .env file
echo "# Environment Variables for Bookstore Application" > .env
echo "MONGODB_URI=mongodb+srv://bhagyashrihiremath11_db_user:TUqb8QkJR8iSEykd@cluster0.zne9yxm.mongodb.net/bookstore?appName=Cluster0" >> .env
echo "NODE_ENV=production" >> .env
echo "PORT=10000" >> .env
```

### Method 2: Using File Explorer
1. Navigate to: `c:\Users\bhagy\OneDrive\Documents\CC\lab_exam\book`
2. Create new file named `.env`
3. Add the following content:

```env
# Environment Variables for Bookstore Application
# Production Configuration

# MongoDB Atlas Connection
MONGODB_URI=mongodb+srv://bhagyashrihiremath11_db_user:TUqb8QkJR8iSEykd@cluster0.zne9yxm.mongodb.net/bookstore?appName=Cluster0

# Server Configuration
NODE_ENV=production
PORT=10000

# Application Settings
APP_NAME=Bookstore Application
APP_VERSION=1.0.0
```

## 🔧 Environment Variables Explained:

| Variable | Value | Purpose |
|----------|--------|---------|
| `MONGODB_URI` | MongoDB Atlas connection string | Database connection |
| `NODE_ENV` | production | Environment mode |
| `PORT` | 10000 | Server port for Render |

## 🚀 For Render Deployment:

In Render dashboard, set these Environment Variables:
- **MONGODB_URI**: `mongodb+srv://bhagyashrihiremath11_db_user:TUqb8QkJR8iSEykd@cluster0.zne9yxm.mongodb.net/bookstore?appName=Cluster0`
- **NODE_ENV**: `production`
- **PORT**: `10000`

## 🧪 Local Testing:

```bash
# Install dependencies
npm install

# Start server locally
npm start

# Test health endpoint
curl http://localhost:10000/api/health
```

## ✅ Verification:

After creating `.env` file:
1. Run `npm start`
2. Check console for "MongoDB Atlas Connected"
3. Test `http://localhost:10000/api/health`
4. Verify database connection in health response

## 🛡️ Security Notes:

- ✅ `.env` is in `.gitignore` (won't be committed)
- ✅ Use Render environment variables for production
- ✅ Never commit secrets to version control
- ✅ Rotate MongoDB credentials regularly

---

**📁 File should be created at:** `c:\Users\bhagy\OneDrive\Documents\CC\lab_exam\book\.env`
