# 🚀 Render Deployment Guide

## 📋 Prerequisites
- GitHub account with repository
- Render account (free tier available)
- MongoDB Atlas account
- Node.js 14+ installed locally

## 🔧 Step 1: Prepare Repository

### 1.1 Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit - Bookstore application"
git branch -M main
git remote add origin https://github.com/yourusername/bookstore.git
git push -u origin main
```

### 1.2 Verify Files
Ensure you have these files:
- ✅ `package.json` (with start script)
- ✅ `service.js` (main application file)
- ✅ `render.yaml` (Render configuration)
- ✅ `.gitignore` (exclude node_modules)
- ✅ `.env.example` (environment template)

## 🔧 Step 2: Configure Render

### 2.1 Create Render Account
1. Go to [render.com](https://render.com)
2. Sign up with GitHub
3. Authorize Render to access your repositories

### 2.2 Create New Web Service
1. Click **"New +"** → **"Web Service"**
2. Select your GitHub repository
3. Configure settings:

**Basic Settings:**
- Name: `bookstore-web`
- Environment: `Node`
- Build Command: `npm install`
- Start Command: `node service.js`

**Advanced Settings:**
- Auto-Deploy: ✅ Yes
- Health Check Path: `/api/health`

### 2.3 Environment Variables
Add these in Render dashboard:
```
NODE_ENV=production
PORT=10000
MONGODB_URI=mongodb+srv://your_username:your_password@cluster.mongodb.net/bookstore?appName=Cluster0
```

## 🔧 Step 3: MongoDB Configuration

### 3.1 MongoDB Atlas Setup
1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Create new cluster (free tier)
3. Create database user:
   - Username: `bookstore_user`
   - Password: `secure_password`
4. Whitelist IP: `0.0.0.0/0` (allows all IPs)
5. Get connection string

### 3.2 Update Render Environment
Set `MONGODB_URI` in Render with your Atlas connection string.

## 🔧 Step 4: Deploy and Test

### 4.1 Deployment
```bash
# Push changes to trigger auto-deploy
git add .
git commit -m "Ready for Render deployment"
git push origin main
```

### 4.2 Monitor Deployment
1. Check Render dashboard for build logs
2. Verify health check: `https://your-app.onrender.com/api/health`
3. Test application: `https://your-app.onrender.com`

## 🔧 Step 5: Troubleshooting

### Common Issues & Solutions:

**Issue 1: Build Fails**
```bash
# Check package.json scripts
"scripts": {
  "start": "node service.js"
}
```

**Issue 2: Database Connection Error**
```bash
# Verify MONGODB_URI format
mongodb+srv://username:password@cluster.mongodb.net/dbname?retryWrites=true&w=majority
```

**Issue 3: Port Issues**
```bash
# Ensure app listens on correct port
const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`Server on ${PORT}`));
```

**Issue 4: Health Check Fails**
```bash
# Test health endpoint locally
curl http://localhost:10000/api/health
```

## 🔧 Step 6: Production Optimizations

### 6.1 Add Error Handling
```javascript
// Add to service.js
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  process.exit(1);
});
```

### 6.2 Add Logging
```javascript
// Add winston for production logging
const winston = require('winston');
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});
```

## 🎯 Exam Questions to Prepare

### Technical Questions:
1. **How do you handle environment variables in production?**
   - Answer: Use Render's environment variables dashboard, never commit secrets to git

2. **How do you implement health checks?**
   - Answer: Add `/api/health` endpoint that checks database connection and app status

3. **How do you handle database connections in serverless?**
   - Answer: Use MongoDB Atlas with connection pooling and retry logic

4. **How do you debug deployment issues?**
   - Answer: Check Render logs, test health endpoint, verify environment variables

5. **How do you optimize for production?**
   - Answer: Add error handling, logging, compression, and security headers

### Practical Tasks:
1. Deploy application to Render
2. Configure environment variables
3. Test health endpoint
4. Verify database connectivity
5. Monitor application logs

## ✅ Success Checklist

- [ ] Repository pushed to GitHub
- [ ] Render web service created
- [ ] Environment variables configured
- [ ] MongoDB Atlas connected
- [ ] Health check passing
- [ ] Application accessible via URL
- [ ] All features working (register, login, books, orders)

## 📞 Support

**Render Documentation**: https://render.com/docs
**MongoDB Atlas Docs**: https://docs.mongodb.com/atlas
**Node.js Best Practices**: https://nodejs.org/en/docs/guides/

---

**🎉 Your application is now ready for Render deployment!**
