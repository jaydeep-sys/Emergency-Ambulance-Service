const express = require("express");
const cors = require("cors");
const path = require("path");
const multer = require("multer");
const fs = require("fs");
const db = require("./db"); 

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPG, PNG, PDF allowed'));
    }
  }
});

app.use(express.static(uploadsDir));


const frontendPath = path.join(__dirname, "../frontend");
app.use(express.static(frontendPath));

app.get("/", (req, res) => res.sendFile(path.join(frontendPath, "index.html")));
app.get("/index.html", (req, res) => res.sendFile(path.join(frontendPath, "index.html")));
app.get("/driver.html", (req, res) => res.sendFile(path.join(frontendPath, "driver.html")));
app.get("/admin.html", (req, res) => res.sendFile(path.join(frontendPath, "admin.html")));

// --- ADMIN ROUTES ---
app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: "Username and password required" });
    
    db.query("SELECT * FROM admins WHERE username = ? AND password = ? AND is_active = TRUE", [username, password], (err, admins) => {
        if (err) return res.status(500).json({ error: "DB Error" });
        if (!admins || admins.length === 0) return res.status(401).json({ error: "Invalid credentials" });
        
        const admin = admins[0];
        db.query("UPDATE admins SET last_login = NOW() WHERE admin_id = ?", [admin.admin_id]);
        res.json({ admin_id: admin.admin_id, username: admin.username, full_name: admin.full_name, role: admin.role });
    });
});

// Get pending driver registrations with documents
app.get("/api/admin/pending-drivers", (req, res) => {
    db.query(`
        SELECT d.*, COUNT(dd.document_id) as doc_count 
        FROM drivers d 
        LEFT JOIN driver_documents dd ON d.driver_id = dd.driver_id 
        WHERE d.is_approved = FALSE 
        GROUP BY d.driver_id 
        ORDER BY d.created_at DESC
    `, (err, drivers) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ drivers: drivers || [] });
    });
});

// Get driver details with all documents
app.get("/api/admin/driver/:driver_id", (req, res) => {
    const { driver_id } = req.params;
    
    db.query("SELECT * FROM drivers WHERE driver_id = ?", [driver_id], (err, drivers) => {
        if (err || !drivers || drivers.length === 0) return res.status(404).json({ error: "Driver not found" });
        
        db.query("SELECT * FROM driver_documents WHERE driver_id = ?", [driver_id], (err, documents) => {
            if (err) documents = [];
            res.json({ driver: drivers[0], documents: documents || [] });
        });
    });
});

// Approve driver
app.post("/api/admin/approve-driver", (req, res) => {
    const { driver_id, admin_id } = req.body;
    if (!driver_id || !admin_id) return res.status(400).json({ error: "Missing required fields" });
    
    db.query("UPDATE drivers SET is_approved = TRUE, approved_at = NOW(), approved_by = ? WHERE driver_id = ?", 
        [admin_id, driver_id], (err) => {
            if (err) return res.status(500).json({ error: "DB Error" });
            
            db.query("INSERT INTO approval_history (driver_id, admin_id, action) VALUES (?, ?, 'APPROVED')", 
                [driver_id, admin_id], (err) => {
                    res.json({ success: true });
                });
        });
});

// Reject driver
app.post("/api/admin/reject-driver", (req, res) => {
    const { driver_id, admin_id, reason } = req.body;
    if (!driver_id || !admin_id) return res.status(400).json({ error: "Missing required fields" });
    
    db.query("DELETE FROM drivers WHERE driver_id = ? AND is_approved = FALSE", [driver_id], (err) => {
        if (err) return res.status(500).json({ error: "DB Error" });
        
        db.query("DELETE FROM driver_documents WHERE driver_id = ?", [driver_id]);
        db.query("INSERT INTO approval_history (driver_id, admin_id, action, reason) VALUES (?, ?, 'REJECTED', ?)", 
            [driver_id, admin_id, reason || "Rejected by admin"], (err) => {
                res.json({ success: true });
            });
    });
});

// Get approval history
app.get("/api/admin/approval-history", (req, res) => {
    db.query(`
        SELECT ah.*, d.name as driver_name, d.phone as driver_phone, a.full_name as admin_name
        FROM approval_history ah
        LEFT JOIN drivers d ON ah.driver_id = d.driver_id
        LEFT JOIN admins a ON ah.admin_id = a.admin_id
        ORDER BY ah.created_at DESC
        LIMIT 100
    `, (err, history) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ history: history || [] });
    });
});

// Get approved drivers count
app.get("/api/admin/stats", (req, res) => {
    db.query("SELECT COUNT(*) as total FROM drivers", (err, total) => {
        db.query("SELECT COUNT(*) as approved FROM drivers WHERE is_approved = TRUE", (err, approved) => {
            db.query("SELECT COUNT(*) as pending FROM drivers WHERE is_approved = FALSE", (err, pending) => {
                res.json({ 
                    total: total?.[0]?.total || 0, 
                    approved: approved?.[0]?.approved || 0, 
                    pending: pending?.[0]?.pending || 0 
                });
            });
        });
    });
});

// --- DOCUMENT UPLOAD ---
// Store documents temporarily before driver verification
app.post("/api/driver/upload-documents", upload.fields([
    { name: 'license', maxCount: 1 },
    { name: 'insurance', maxCount: 1 },
    { name: 'id_proof', maxCount: 1 },
    { name: 'vehicle_registration', maxCount: 1 }
]), (req, res) => {
    const phone = req.body.phone;
    if (!phone) return res.status(400).json({ error: "Phone number required" });
    
    try {
        const uploadedDocs = {};
        const docTypes = ['license', 'insurance', 'id_proof', 'vehicle_registration'];
        
        // Store file paths temporarily in session storage (In production, use Redis or cache)
        if (!global.driverDocs) global.driverDocs = {};
        if (!global.driverDocs[phone]) global.driverDocs[phone] = {};
        
        docTypes.forEach(docType => {
            if (req.files && req.files[docType] && req.files[docType][0]) {
                global.driverDocs[phone][docType] = req.files[docType][0].filename;
                uploadedDocs[docType] = req.files[docType][0].filename;
            }
        });
        
        res.json({ success: true, uploadedDocs, message: "Documents uploaded. Complete OTP verification to register." });
    } catch (err) {
        res.status(500).json({ error: "Upload failed: " + err.message });
    }
});

// Get document display URL
app.get("/uploads/:filename", (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(uploadsDir, filename);
    if (fs.existsSync(filePath)) {
        res.sendFile(filePath);
    } else {
        res.status(404).json({ error: "File not found" });
    }
});

const getKmDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; const dLat = (lat2 - lat1) * Math.PI / 180; const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))); 
};
const formatTime = (dateString) => dateString ? new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "N/A";

// --- PATIENT ROUTES ---
app.post("/api/save-user", (req, res) => {
    db.query("INSERT INTO users (name, phone, latitude, longitude) VALUES (?, ?, ?, ?)", [req.body.name, req.body.phone, req.body.latitude, req.body.longitude], (err, result) => {
        if (err) return res.status(500).json({ error: "DB Error" });
        res.json({ success: true, user_id: result.insertId });
    });
});

app.get("/api/hospitals", (req, res) => {
    // 1. Base query
    let query = `SELECT h.* FROM hospitals h JOIN hospital_departments hd ON h.hospital_id = hd.hospital_id WHERE TRIM(hd.department) = TRIM(?)`;
    
    // 2. THE MISSING LINE: Add the Ayushman filter if the toggle is ON!
    if (req.query.ayushman_only === 'true') {
        query += " AND (h.accepts_ayushman = 1 OR h.is_gov = 1)";
    }
    
    // 3. Grouping to prevent duplicates
    query += " GROUP BY h.hospital_id";

    db.query(query, [req.query.condition], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!rows) rows = [];
        const result = rows.map(h => ({ ...h, distance_km: getKmDistance(req.query.lat, req.query.lng, h.latitude, h.longitude).toFixed(2) })).sort((a, b) => a.distance_km - b.distance_km);
        res.json({ hospitals: result });
    });
});

app.post("/api/bookings", (req, res) => {
    const { user_id, hospital_id, emergency_type, ambulance_type, user_lat, user_lng, distance_km, rate_per_km } = req.body;
    db.query(`INSERT INTO bookings (user_id, hospital_id, emergency_category, ambulance_type, user_latitude, user_longitude, hospital_distance_km, price_per_km) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, 
    [user_id, hospital_id, emergency_type, ambulance_type, user_lat, user_lng, distance_km, rate_per_km], (err, result) => {
        if (err) return res.status(500).json({ error: "Booking Failed." });
        res.json({ booking_id: result.insertId });
    });
});

app.get("/api/user/eta", (req, res) => {
    db.query(`SELECT b.*, h.name AS hospital_name, dl.latitude AS dLat, dl.longitude AS dLng FROM bookings b LEFT JOIN driver_locations dl ON b.driver_id = dl.driver_id JOIN hospitals h ON b.hospital_id = h.hospital_id WHERE b.booking_id = ?`, [req.query.booking_id], (err, rows) => {
        if (err || !rows || rows.length === 0) return res.json({ message: "Searching..." });
        
        const b = rows[0];
        const distKm = parseFloat(b.hospital_distance_km) || 0;
        const price = parseFloat(b.price_per_km) || 0;
        const totalCost = Math.ceil(distKm) * price; 

        if(b.status === 'COMPLETED') {
            return res.json({ status: 'COMPLETED', final_cost: totalCost, distance: distKm.toFixed(2), hospital: b.hospital_name });
        }

        const dist = (b.dLat && b.dLng) ? getKmDistance(b.dLat, b.dLng, b.user_latitude, b.user_longitude) : 1;
        res.json({ status: b.status, distance: dist.toFixed(2), eta: Math.max(1, Math.round((dist / 40) * 60)) });
    });
});

// --- DRIVER AUTH ---
app.post("/api/driver/request-otp", (req, res) => {
    const { phone, isRegister } = req.body;
    
    // Validate phone number
    if (!phone || !/^\d{10}$/.test(phone.replace(/\D/g, ''))) {
        return res.status(400).json({ error: "Please enter a valid 10-digit phone number" });
    }
    
    db.query("SELECT * FROM drivers WHERE phone = ?", [phone], (err, drivers) => {
        if (err) return res.status(500).json({ error: "Database error. Please try again." });
        
        if (isRegister && drivers.length > 0) {
            return res.status(400).json({ error: "Phone already registered. Please Login." });
        }
        if (!isRegister && drivers.length === 0) {
            return res.status(400).json({ error: "Phone not found. Please Register first." });
        }
        
        const otp = Math.floor(1000 + Math.random() * 9000).toString();
        db.query("DELETE FROM driver_otps WHERE phone = ?", [phone], () => { 
            db.query("INSERT INTO driver_otps (phone, otp, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 5 MINUTE))", [phone, otp], (err) => {
                if (err) return res.status(500).json({ error: "Failed to generate OTP. Try again." });
                res.json({ success: true, simulated_otp: otp });
            });
        });
    });
});

app.post("/api/driver/verify-otp", (req, res) => {
    const { phone, otp, isRegister, name, vehicle_num, ambulance_type } = req.body;
    
    // Validation
    if (!phone || !otp) {
        return res.status(400).json({ error: "Phone and OTP are required" });
    }
    
    if (isRegister) {
        if (!name || name.trim().length < 2) {
            return res.status(400).json({ error: "Please enter a valid name" });
        }
        if (!vehicle_num || vehicle_num.trim().length < 3) {
            return res.status(400).json({ error: "Please enter a valid vehicle number" });
        }
        if (!ambulance_type) {
            return res.status(400).json({ error: "Please select an ambulance type" });
        }
    }
    
    db.query("SELECT * FROM driver_otps WHERE phone = ? AND otp = ? AND expires_at > NOW()", [phone, otp], (err, otps) => {
        if (err) return res.status(500).json({ error: "Database error. Please try again." });
        if (!otps || otps.length === 0) return res.status(400).json({ error: "Invalid or expired OTP. Request a new one." });
        
        if (isRegister) {
            db.query("INSERT INTO drivers (name, phone, ambulance_number, ambulance_type, status, is_approved) VALUES (?, ?, ?, ?, 'OFFLINE', FALSE)", [name, phone, vehicle_num, ambulance_type], (err, result) => {
                if (err) {
                    if (err.code === 'ER_DUP_ENTRY') {
                        return res.status(400).json({ error: "Phone number already registered" });
                    }
                    return res.status(500).json({ error: "Registration failed. Please try again." });
                }
                
                const driver_id = result.insertId;
                
                // Save uploaded documents if they exist
                const uploadedDocs = global.driverDocs && global.driverDocs[phone];
                if (uploadedDocs) {
                    const docTypes = ['license', 'insurance', 'id_proof', 'vehicle_registration'];
                    docTypes.forEach(docType => {
                        if (uploadedDocs[docType]) {
                            const docTypeEnum = docType === 'id_proof' ? 'ID_PROOF' : 
                                               docType === 'vehicle_registration' ? 'VEHICLE_REGISTRATION' : 
                                               docType.toUpperCase();
                            db.query("INSERT INTO driver_documents (driver_id, document_type, file_path, status) VALUES (?, ?, ?, 'PENDING')", 
                                [driver_id, docTypeEnum, uploadedDocs[docType]]);
                        }
                    });
                    // Clear the temporary storage
                    delete global.driverDocs[phone];
                }
                
                // Delete OTP after use
                db.query("DELETE FROM driver_otps WHERE phone = ?", [phone]);
                
                res.json({ driver_id, name, phone, ambulance_type, ambulance_number: vehicle_num, is_approved: false, message: "Registration successful! Documents submitted for verification." });
            });
        } else {
            // Login flow
            db.query("SELECT * FROM drivers WHERE phone = ?", [phone], (err, drivers) => {
                if (err) return res.status(500).json({ error: "Database error" });
                if (!drivers || drivers.length === 0) return res.status(400).json({ error: "Driver not found" });
                
                const driver = drivers[0];
                
                // Check if driver is approved
                if (!driver.is_approved) {
                    return res.status(403).json({ 
                        error: "Your registration is pending admin approval. Please check back later." 
                    });
                }
                
                db.query("UPDATE drivers SET status='ONLINE' WHERE driver_id=?", [driver.driver_id]);
                
                // Delete OTP after use
                db.query("DELETE FROM driver_otps WHERE phone = ?", [phone]);
                
                res.json({ driver_id: driver.driver_id, ...driver });
            });
        }
    });
});

app.post("/api/driver/toggle-status", (req, res) => {
    db.query("UPDATE drivers SET status=? WHERE driver_id=?", [req.body.status, req.body.driver_id], (err) => {
        res.json({ success: !err });
    });
});

app.post("/api/driver/update-profile", (req, res) => {
    db.query("UPDATE drivers SET name=?, phone=?, ambulance_number=?, ambulance_type=? WHERE driver_id=?", [req.body.name, req.body.phone, req.body.ambulance_number, req.body.ambulance_type, req.body.driver_id], (err) => {
        if (err) return res.status(500).json({ error: "Phone number might be in use." });
        res.json({ success: true });
    });
});

// --- DISPATCH LOGIC ---
const activeQuery = `SELECT b.*, u.name AS user_name, u.phone AS user_phone, h.name AS hospital_name, h.latitude AS hosp_lat, h.longitude AS hosp_lng FROM bookings b JOIN users u ON b.user_id = u.user_id JOIN hospitals h ON b.hospital_id = h.hospital_id`;

app.get("/api/driver/active-mission", (req, res) => {
    db.query(`${activeQuery} WHERE b.driver_id = ? AND b.status IN ('ASSIGNED', 'IN_TRANSIT')`, [req.query.driver_id], (err, results) => {
        if (err || !results || results.length === 0) return res.json({ hasMission: false });
        res.json({ hasMission: true, mission: results[0] });
    });
});

app.get("/api/driver/radar", (req, res) => {
    db.query(`${activeQuery} WHERE b.status = 'REQUESTED' ORDER BY b.booked_at DESC`, (err, results) => {
        if (err) {
            console.error("Radar Error:", err.message);
            return res.status(500).json({ error: "Radar failed." });
        }
        if (!results) results = [];

        const nearby = results.filter(b => getKmDistance(req.query.driverLat, req.query.driverLng, b.user_latitude, b.user_longitude) <= 8).map(b => {
            const dist = getKmDistance(req.query.driverLat, req.query.driverLng, b.user_latitude, b.user_longitude);
            return { ...b, priorityStar: (b.emergency_category.includes('Heart') && (req.query.driverType === 'ALS' || req.query.driverType === 'ECG')), real_eta: Math.max(1, Math.round((dist / 40) * 60)), formatted_time: formatTime(b.booked_at) };
        });
        res.json({ bookings: nearby });
    });
});

app.post("/api/driver/accept", (req, res) => {
    db.query("SELECT * FROM bookings WHERE driver_id = ? AND status IN ('ASSIGNED', 'IN_TRANSIT')", [req.body.driver_id], (err, active) => {
        if (err) return res.status(500).json({ error: "DB Error" });
        if (active && active.length > 0) return res.status(400).json({ error: "Finish your current trip first!" });
        
        db.query("UPDATE bookings SET driver_id = ?, status = 'ASSIGNED' WHERE booking_id = ? AND status = 'REQUESTED'", [req.body.driver_id, req.body.booking_id], (err, result) => {
            if (err) return res.status(500).json({ error: "Update Failed" });
            if (result.affectedRows === 0) return res.status(400).json({ error: "Too late! Another driver took this emergency." });
            res.json({ success: true });
        });
    });
});

app.post("/api/driver/pickup", (req, res) => {
    db.query("UPDATE bookings SET status='IN_TRANSIT', picked_up_at=CURRENT_TIMESTAMP WHERE booking_id=?", [req.body.booking_id], (err) => {
        res.json({ success: !err });
    });
});

app.post("/api/driver/complete", (req, res) => {
    db.query("UPDATE bookings SET status='COMPLETED', completed_at=CURRENT_TIMESTAMP WHERE booking_id=?", [req.body.booking_id], (err) => {
        res.json({ success: !err });
    });
});

app.get("/api/driver/history", (req, res) => {
    db.query(`SELECT b.*, u.name AS user_name, h.name AS hospital_name FROM bookings b JOIN users u ON b.user_id = u.user_id JOIN hospitals h ON b.hospital_id = h.hospital_id WHERE b.driver_id = ? AND b.status = 'COMPLETED' ORDER BY b.completed_at DESC LIMIT 10`, [req.query.driver_id], (err, results) => {
        if (err) {
            console.error("History Error:", err.message);
            return res.json({ history: [] });
        }
        if (!results) results = [];

        res.json({ history: results.map(h => {
            const distKm = parseFloat(h.hospital_distance_km) || 0;
            const price = parseFloat(h.price_per_km) || 0;
            return {
                ...h, 
                time_booked: formatTime(h.booked_at),
                time_picked: formatTime(h.picked_up_at),
                time_dropped: formatTime(h.completed_at),
                total_cost: Math.ceil(distKm) * price
            };
        })});
    });
});

app.listen(4000, () => console.log(`🚀 Flawless Server live on Port 4000`));