# 🚀 Deployment Checklist

## Pre-Deployment Verification

### ✅ Code Quality
- [ ] No syntax errors in backend/server.js
- [ ] No syntax errors in frontend/admin.html
- [ ] No syntax errors in frontend/driver.html
- [ ] All imports/dependencies installed
- [ ] No console errors when running

### ✅ Database
- [ ] MySQL server is running
- [ ] Database `ambulance_booking_db` exists
- [ ] Run `database/driver_documents.sql`
- [ ] Verify tables created: `driver_documents`, `admins`, `approval_history`
- [ ] Verify `drivers` table has new columns: `is_approved`, `approved_at`, `approved_by`
- [ ] Default admin user created (username: admin, password: admin123)

### ✅ File System
- [ ] `/uploads` directory created (auto-creates)
- [ ] Permissions set: `chmod 755 uploads` (Linux/Mac)
- [ ] Sufficient disk space available
- [ ] No file conflicts

### ✅ Dependencies
- [ ] `npm install` completed
- [ ] Multer installed: `npm list multer`
- [ ] All dependencies up to date
- [ ] No security vulnerabilities: `npm audit`

### ✅ Configuration
- [ ] Database credentials verified in `backend/db.js`
- [ ] Port 4000 is available
- [ ] CORS enabled for frontend
- [ ] No hardcoded sensitive data exposed

### ✅ API Endpoints
- [ ] All 18 new endpoints implemented
- [ ] Error handling added
- [ ] Input validation enabled
- [ ] File upload multer configured

### ✅ Frontend
- [ ] Admin dashboard fully functional
- [ ] Driver document upload UI visible
- [ ] File validation working
- [ ] Status indicators displaying

---

## Step-by-Step Deployment Guide

### Step 1: Database Setup
```bash
# Connect to MySQL
mysql -u root -p

# Select database
USE ambulance_booking_db;

# Import schema
SOURCE database/driver_documents.sql;

# Verify tables
SHOW TABLES;
DESC driver_documents;
DESC admins;
DESC approval_history;
SELECT * FROM admins;
```

### Step 2: Install Dependencies
```bash
# Navigate to project
cd emergency-ambulance-project

# Install packages
npm install

# Verify multer
npm list multer
```

### Step 3: Verify Backend
```bash
# Check for syntax errors
node -c backend/server.js

# Start server
node backend/server.js

# Should see: "🚀 Flawless Server live on Port 4000"
```

### Step 4: Test Admin Dashboard
```
1. Open browser: http://localhost:4000/admin.html
2. Login with: admin / admin123
3. Should see dashboard with 0 drivers
4. Verify no console errors
```

### Step 5: Test Driver Registration
```
1. Open: http://localhost:4000/driver.html
2. Click Register tab
3. Fill form:
   - Name: Test Driver
   - Vehicle: MH-02-AB-1234
   - Type: ALS
4. Upload documents (any jpg/png/pdf)
5. Click "Send OTP"
6. Use OTP from demo box
7. Click "Verify & Go Online"
8. Should see: "Registration successful! ⏳ Awaiting Admin Approval"
```

### Step 6: Test Admin Approval
```
1. Go to http://localhost:4000/admin.html
2. Login with admin/admin123
3. Should see 1 pending driver
4. Click "View Documents"
5. See uploaded files
6. Click "Approve"
7. Verify driver count updates
```

### Step 7: Test Approved Driver Login
```
1. Go to http://localhost:4000/driver.html
2. Click Login tab
3. Enter phone number
4. Click "Send OTP"
5. Use OTP
6. Click "Verify & Go Online"
7. Should see dashboard with ONLINE status
```

---

## Post-Deployment Checklist

### Security (CRITICAL)
- [ ] **CHANGE DEFAULT ADMIN PASSWORD**
  ```sql
  UPDATE admins SET password='your_secure_password' WHERE username='admin';
  ```
- [ ] Enable HTTPS
- [ ] Add rate limiting to endpoints
- [ ] Set up firewall rules
- [ ] Enable database backups
- [ ] Implement JWT tokens (if needed)
- [ ] Add audit logging

### Monitoring
- [ ] Set up error logging
- [ ] Monitor disk space in `/uploads`
- [ ] Monitor database size
- [ ] Set up uptime monitoring
- [ ] Configure email alerts
- [ ] Review logs regularly

### Maintenance
- [ ] Create backup schedule for `/uploads`
- [ ] Archive old approval history monthly
- [ ] Monitor for failed uploads
- [ ] Check for orphaned files
- [ ] Update admin credentials periodically
- [ ] Review rejected drivers

### Documentation
- [ ] Train admin users
- [ ] Create admin manual
- [ ] Document backup procedures
- [ ] Create disaster recovery plan
- [ ] Document troubleshooting steps
- [ ] Keep change log

---

## Critical Security Actions

### 1️⃣ Change Admin Password (IMMEDIATE)
```sql
-- Connect to MySQL
mysql -u root -p ambulance_booking_db

-- Change password
UPDATE admins SET password='your_new_secure_password' WHERE username='admin';

-- Verify change
SELECT * FROM admins;
```

### 2️⃣ Enable HTTPS
- Get SSL certificate
- Configure Node.js to use HTTPS
- Update frontend to use HTTPS URLs
- Set secure cookie flag

### 3️⃣ Secure File Storage
```bash
# Set proper permissions
chmod 750 uploads

# Prevent direct file access via URL
# Configure web server to restrict access
# Only serve through authenticated endpoint
```

### 4️⃣ Database Backups
```bash
# Create backup
mysqldump -u root -p ambulance_booking_db > backup.sql

# Restore if needed
mysql -u root -p ambulance_booking_db < backup.sql
```

---

## Monitoring Commands

### Check Server Status
```bash
# Is server running?
curl http://localhost:4000/

# Check stats endpoint
curl http://localhost:4000/api/admin/stats

# Check admin access
curl -X POST http://localhost:4000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### Monitor Database
```sql
-- Check pending drivers
SELECT * FROM drivers WHERE is_approved = FALSE;

-- Check document uploads
SELECT COUNT(*) as total_docs FROM driver_documents;

-- Check approval history
SELECT * FROM approval_history ORDER BY created_at DESC LIMIT 10;

-- Check database size
SELECT 
    ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) AS Size_MB 
FROM information_schema.TABLES 
WHERE table_schema = 'ambulance_booking_db';
```

### Monitor File Storage
```bash
# Check uploads directory size
du -sh uploads/

# List recent files
ls -lart uploads/ | tail -20

# Find files older than 30 days
find uploads/ -mtime +30 -type f
```

---

## Rollback Plan

If something goes wrong:

### Quick Rollback
```bash
# Stop server
Ctrl+C

# Restore database backup
mysql -u root -p ambulance_booking_db < backup.sql

# Restart server
node backend/server.js
```

### Full Rollback
1. Stop the server
2. Restore database from backup
3. Restore `/uploads` directory from backup
4. Restore previous `backend/server.js` if modified
5. Verify all systems working
6. Test critical workflows

---

## Known Issues & Solutions

| Issue | Solution |
|-------|----------|
| "Cannot find module 'multer'" | Run `npm install multer` |
| Admin login fails | Check `SELECT * FROM admins;` |
| Documents not uploading | Check `/uploads` permissions and disk space |
| Files not visible in admin panel | Verify file path in database matches actual location |
| Driver can't login after approval | Verify `is_approved = 1` in drivers table |
| CORS errors | Check CORS configuration in server.js |
| 413 Payload Too Large | Increase file size limit in multer config |
| Connection refused on port 4000 | Port is in use, change port or kill process |

---

## Performance Optimization (Optional)

- [ ] Add database indexes on frequently queried columns
- [ ] Implement file compression for documents
- [ ] Cache admin stats
- [ ] Implement pagination for driver lists
- [ ] Add CDN for file serving
- [ ] Optimize database queries
- [ ] Add query caching

---

## Disaster Recovery Procedures

### Scenario: Database Corruption
```bash
1. Stop server
2. Restore from backup
3. Verify data integrity
4. Restart server
```

### Scenario: Lost Files
```bash
1. Restore uploads directory from backup
2. Update database if file paths changed
3. Verify file permissions
4. Test document viewing
```

### Scenario: Admin Account Locked
```sql
1. Reset admin password in database
2. Verify user can login
3. Update password again
4. Document new credentials
```

---

## Final Sign-Off

- [ ] **Deployment Date**: _______________
- [ ] **Deployed By**: _______________
- [ ] **Admin Password Changed**: _______________
- [ ] **All Tests Passed**: _______________
- [ ] **Database Backed Up**: _______________
- [ ] **Monitoring Configured**: _______________
- [ ] **Documentation Complete**: _______________

---

**System is now ready for production use!** 🎉

Keep this checklist for future reference and updates.
