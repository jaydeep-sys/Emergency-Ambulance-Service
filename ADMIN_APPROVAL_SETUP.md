# 🚑 Emergency Ambulance Project - Admin Approval System Setup

## ✨ What's New

A complete **Driver Document Verification & Admin Approval System** has been implemented. Drivers can no longer register and go online immediately - they must:
1. Upload required documents during registration
2. Wait for admin approval
3. Only then can they login and receive bookings

## 📋 Setup Instructions

### 1️⃣ Install New Dependencies
```bash
npm install multer
```

### 2️⃣ Database Setup
Run the new SQL script to create required tables:
```sql
-- Execute this file in your MySQL client:
source database/driver_documents.sql
```

This creates:
- `driver_documents` table - stores uploaded files
- `admins` table - admin users
- `approval_history` table - tracks approvals/rejections
- Adds columns to `drivers` table: `is_approved`, `approved_at`, `approved_by`

**Default Admin Credentials:**
- Username: `admin`
- Password: `admin123`

⚠️ **Change these credentials in production!**

### 3️⃣ Backend Setup
The backend (`backend/server.js`) now includes:
- File upload handling with multer
- Admin authentication endpoints
- Driver document approval/rejection routes
- Document viewing endpoints

The `/api/driver/verify-otp` endpoint now:
- Only sets `is_approved = FALSE` for new registrations
- Checks `is_approved` before allowing login

### 4️⃣ File Structure
```
uploads/                          # New directory for uploaded documents
├── driver-docs/                  # Drivers' documents stored here
frontend/
├── admin.html                    # New admin dashboard
├── driver.html                   # Updated with document upload
backend/
├── server.js                     # Updated with new routes
database/
├── driver_documents.sql          # New schema file
```

---

## 🎯 How It Works

### Driver Registration Flow
```
1. Driver fills registration form
   ↓
2. Uploads 4 documents:
   - Driver License
   - Insurance Document
   - ID Proof
   - Vehicle Registration
   ↓
3. Receives OTP via email/SMS (simulated)
   ↓
4. Verifies OTP
   ↓
5. Registration saved with is_approved = FALSE
   ↓
6. Documents saved to database
   ↓
7. Driver sees: "⏳ Awaiting Admin Approval"
   ↓
8. Admin reviews documents → APPROVE/REJECT
   ↓
9. Driver can now login (only if approved)
```

### Admin Dashboard
Access at: `http://localhost:4000/admin.html`

**Features:**
- ✅ Login with credentials
- 📊 View stats (Total, Approved, Pending drivers)
- 🔍 View pending driver registrations
- 📄 Preview uploaded documents
- ✔️ Approve drivers
- ❌ Reject drivers with reasons
- 📜 View approval history

**Tabs:**
1. **Pending Approval** - Shows drivers awaiting review
2. **Approval History** - Shows all past approvals/rejections

---

## 🗂️ API Endpoints Added

### Admin Routes
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/login` | Admin login |
| GET | `/api/admin/pending-drivers` | List pending drivers |
| GET | `/api/admin/driver/:id` | Get driver details + documents |
| POST | `/api/admin/approve-driver` | Approve a driver |
| POST | `/api/admin/reject-driver` | Reject a driver |
| GET | `/api/admin/approval-history` | View history |
| GET | `/api/admin/stats` | Get dashboard stats |

### Document Routes
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/driver/upload-documents` | Upload documents (multipart form) |
| GET | `/uploads/:filename` | View uploaded document |

### Modified Routes
| Route | Change |
|-------|--------|
| `/api/driver/verify-otp` | Now checks `is_approved` on login |
| New Drivers | Created with `is_approved = FALSE` |

---

## 📝 Database Schema

### driver_documents Table
```sql
CREATE TABLE driver_documents (
    document_id INT AUTO_INCREMENT PRIMARY KEY,
    driver_id INT,
    document_type ENUM('LICENSE', 'INSURANCE', 'ID_PROOF', 'VEHICLE_REGISTRATION'),
    file_path VARCHAR(255),
    uploaded_at TIMESTAMP,
    status ENUM('PENDING', 'APPROVED', 'REJECTED'),
    admin_notes VARCHAR(500),
    verified_by INT,
    verified_at TIMESTAMP
);
```

### New drivers Columns
```sql
ALTER TABLE drivers ADD COLUMN is_approved BOOLEAN DEFAULT FALSE;
ALTER TABLE drivers ADD COLUMN approved_at TIMESTAMP NULL;
ALTER TABLE drivers ADD COLUMN approved_by INT NULL;
```

---

## ⚙️ Configuration

### File Upload Settings
- **Max File Size**: 10MB
- **Allowed Formats**: JPG, PNG, PDF
- **Storage Location**: `/uploads/` directory
- **Naming**: `timestamp-originalname`

### Admin Credentials (Change in Production)
Located in database setup:
```sql
INSERT INTO admins (username, password, email, full_name) 
VALUES ('admin', 'admin123', 'admin@ambulance.com', 'Administrator');
```

---

## 🚀 Running the Project

```bash
# 1. Install dependencies
npm install

# 2. Update database schema
# Run driver_documents.sql in MySQL

# 3. Start backend server
node backend/server.js

# 4. Open browser
# Patient: http://localhost:4000
# Driver: http://localhost:4000/driver.html
# Admin:  http://localhost:4000/admin.html
```

---

## ✅ Improvements Made

### Security & Validation
✔️ File type validation (only images & PDF)  
✔️ File size limits (10MB max)  
✔️ Required documents for registration  
✔️ Admin login required to access dashboard  
✔️ Cannot login without approval  

### User Experience
✔️ Clear document upload UI in registration  
✔️ File upload status indicators  
✔️ Pending approval message to drivers  
✔️ Admin can view documents before approving  
✔️ Rejection reasons tracked  

### Error Handling
✔️ Invalid file type checks  
✔️ File size validations  
✔️ Missing phone/OTP errors  
✔️ DB error handling  
✔️ Upload failure messages  

---

## 🔒 Security Notes

**In Production, DO:**
1. ✅ Change default admin password
2. ✅ Use HTTPS for all connections
3. ✅ Validate file uploads server-side (done)
4. ✅ Store uploaded files outside webroot
5. ✅ Add rate limiting to endpoints
6. ✅ Implement proper authentication tokens (JWT)
7. ✅ Add file scanning for viruses
8. ✅ Log admin actions

---

## 🐛 Troubleshooting

### "Cannot find module 'multer'"
```bash
npm install multer
```

### "Uploads directory doesn't exist"
- Backend automatically creates `/uploads` directory

### Admin login fails
- Check database: `SELECT * FROM admins;`
- Verify username/password match
- Check default credentials were inserted

### Document upload fails
- Check file size (< 10MB)
- Verify file format (JPG, PNG, PDF)
- Check `/uploads` directory permissions

### Driver can't login after approval
- Verify `is_approved = 1` in database
- Check `approved_by` field is set

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review database schema
3. Check browser console for errors
4. Verify all files created successfully

---

**System Status**: ✅ Ready to Deploy

Last Updated: 2026-04-21
