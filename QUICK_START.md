# 🚑 Quick Start Guide - Admin Approval System

## 📥 Installation (3 Steps)

### Step 1: Install Dependencies
```bash
cd emergency-ambulance-project
npm install multer
```

### Step 2: Database Setup
```bash
# Open MySQL client and run:
mysql -u root -p ambulance_booking_db < database/driver_documents.sql
```

### Step 3: Start Server
```bash
node backend/server.js
```

---

## 🌐 Access the System

| Role | URL | Credentials |
|------|-----|-------------|
| **Patient** | `http://localhost:4000` | - |
| **Driver** | `http://localhost:4000/driver.html` | Phone + OTP |
| **Admin** | `http://localhost:4000/admin.html` | `admin` / `admin123` |

---

## 🎬 Test Workflow

### 1️⃣ Register New Driver
- Go to `http://localhost:4000/driver.html`
- Click **Register** tab
- Fill details
- Upload 4 documents (images or PDFs)
- Click "Send OTP"
- Use the OTP shown in demo box
- Click "Verify & Go Online"
- See: "✅ Registration successful! ⏳ Awaiting Admin Approval"

### 2️⃣ Admin Reviews
- Go to `http://localhost:4000/admin.html`
- Login with: `admin` / `admin123`
- See pending drivers in dashboard
- Click "View Documents" to preview uploads
- Click ✅ **Approve** or ❌ **Reject**

### 3️⃣ Driver Can Now Login
- After approval, driver goes to login
- Uses same phone + OTP
- Now has full access to radar and missions

---

## 📁 Files Created/Modified

### New Files
- ✨ `frontend/admin.html` - Admin dashboard
- ✨ `database/driver_documents.sql` - DB schema
- ✨ `ADMIN_APPROVAL_SETUP.md` - Full documentation

### Modified Files
- 🔄 `backend/server.js` - Added admin routes & file upload
- 🔄 `frontend/driver.html` - Added document upload UI
- 🔄 `package.json` - Added multer dependency

### Auto-Created
- 📂 `uploads/` - Directory for storing documents

---

## 🧪 Test Data

### Pre-configured Admin
```
Username: admin
Password: admin123
Email: admin@ambulance.com
```

### Test Documents
You can use any:
- 📷 Screenshots (JPG/PNG)
- 📄 PDF files
- Images under 10MB

---

## ⚡ Key Features

✅ **Driver Registration** requires document upload  
✅ **Admin Dashboard** to review & approve/reject  
✅ **Document Viewing** - preview before approving  
✅ **Approval History** - track all decisions  
✅ **File Validation** - type & size checks  
✅ **Error Handling** - clear error messages  

---

## 🔑 Default Credentials

**Admin Panel:**
- Username: `admin`
- Password: `admin123`

⚠️ Change in production!

---

## 📊 Status Codes

| Code | Meaning |
|------|---------|
| `is_approved = 0` | Pending admin review |
| `is_approved = 1` | Approved - can login |
| `-` (deleted) | Rejected |

---

## 🚨 Common Issues

| Issue | Solution |
|-------|----------|
| Multer not found | Run `npm install multer` |
| Admin login fails | Check MySQL: `SELECT * FROM admins;` |
| Can't upload files | Check file size < 10MB & format is JPG/PNG/PDF |
| Uploads not visible | Check permissions on `/uploads` folder |

---

## 💡 Tips

💡 Admin can reject with custom reasons  
💡 All uploads stored in `/uploads` directory  
💡 Approval history saved for audit trail  
💡 Documents deleted if driver is rejected  
💡 Use admin credentials to manage multiple drivers  

---

## 📞 Next Steps

1. ✅ Setup database
2. ✅ Install dependencies
3. ✅ Start server
4. ✅ Test admin dashboard
5. ✅ Test driver registration
6. ✅ Approve driver
7. ✅ Test driver login
8. ✅ Change admin password

---

**You're all set! 🎉**

The system is ready to use. Drivers must now upload documents and get admin approval before they can work.
