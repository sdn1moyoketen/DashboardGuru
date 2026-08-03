import { registerRoutes } from "./src/server/routes";
import { excelService } from "./services/excel";
import express from "express";
import * as XLSX from "xlsx";
import path from "path";
import fs from "fs";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import { DEFAULT_APP_DATA } from "./src/data/defaultData";

async function startServer() {
  const app = express();
  const PORT = 3000;
  const DB_FILE = path.join(process.cwd(), 'db.json');
  const JWT_SECRET = process.env.JWT_SECRET || 'school_secret_session_key_2026';

  // Body parsing and cookie parser
  app.use(express.json({ limit: '150mb' }));
  app.use(cookieParser());

  let cachedData: any = null;

  // Read DB helper
  function loadDB() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        cachedData = JSON.parse(fileContent);
      } else {
        cachedData = {};
      }
    } catch (error) {
      console.error("Error reading database file, using fallback:", error);
      cachedData = cachedData || {};
    }

    // Seed default users if usersList is missing or empty
    if (!cachedData.usersList || cachedData.usersList.length === 0) {
      const salt = bcrypt.genSaltSync(10);
      cachedData.usersList = [
        {
          id: 'user_admin',
          nama: 'Administrator Sekolah',
          username: 'Ervin',
          email: 'sdn1moyoketen@gmail.com',
          passwordHash: bcrypt.hashSync('qwerty123', salt),
          role: 'admin',
          status: 'aktif',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 'user_guru',
          nama: 'Budi Santoso, S.Pd.',
          username: 'guru',
          email: 'budi.santoso@school.sch.id',
          passwordHash: bcrypt.hashSync('guru123', salt),
          role: 'user',
          status: 'aktif',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      fs.writeFileSync(DB_FILE, JSON.stringify(cachedData, null, 2), 'utf-8');
    } else {
      // Ensure admin user is migrated to username Ervin if still using admin
      let updated = false;
      const adminUser = cachedData.usersList.find((u: any) => u.id === 'user_admin' || u.username === 'admin');
      if (adminUser && adminUser.username === 'admin') {
        adminUser.username = 'Ervin';
        adminUser.passwordHash = bcrypt.hashSync('qwerty123', 10);
        updated = true;
      }
      if (cachedData.credentials && cachedData.credentials.username === 'admin') {
        cachedData.credentials.username = 'Ervin';
        cachedData.credentials.passwordHash = 'qwerty123';
        updated = true;
      }
      if (updated) {
        fs.writeFileSync(DB_FILE, JSON.stringify(cachedData, null, 2), 'utf-8');
      }
    }

    // Seed missing general data tables from DEFAULT_APP_DATA to prevent front-end crashes
    let dbChanged = false;
    const requiredKeys = [
      'siswa', 'mapel', 'jadwal', 'absensi', 'nilai', 'jurnal', 
      'tugas', 'catatan', 'piket', 'refleksi', 'inventaris', 
      'tabungan', 'setting'
    ];
    requiredKeys.forEach(key => {
      if (cachedData[key] === undefined) {
        cachedData[key] = (DEFAULT_APP_DATA as any)[key];
        dbChanged = true;
      }
    });

    if (dbChanged) {
      fs.writeFileSync(DB_FILE, JSON.stringify(cachedData, null, 2), 'utf-8');
    }

    // Make sure activityLogs is defined
    if (!cachedData.activityLogs) {
      cachedData.activityLogs = [];
    }

    return cachedData;
  }

  // Save DB helper
  function saveDB(data: any) {
    cachedData = data;
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
      console.error("Error writing database file:", error);
    }
  }

  // Helper to log activities
  function logActivity(data: any, username: string, role: string, action: string, details: string, ip: string) {
    if (!data.activityLogs) {
      data.activityLogs = [];
    }
    const newLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      username,
      role,
      action,
      details,
      ipAddress: ip || '127.0.0.1'
    };
    data.activityLogs.unshift(newLog);
    // Limit log size to 1000 items
    if (data.activityLogs.length > 1000) {
      data.activityLogs = data.activityLogs.slice(0, 1000);
    }
  }

  // Initialize DB on start
  loadDB();

  // API Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Authentication middleware
  function requireAuth(req: any, res: any, next: any) {
    const token = req.cookies.school_session_token;
    if (!token) {
      return res.status(401).json({ error: "Sesi Anda telah berakhir. Silakan login kembali." });
    }
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      const db = loadDB();
      const user = db.usersList.find((u: any) => u.id === decoded.id);
      if (!user || user.status !== 'aktif') {
        return res.status(401).json({ error: "Akun Anda dinonaktifkan atau tidak ditemukan." });
      }
      req.user = {
        id: user.id,
        username: user.username,
        nama: user.nama,
        role: user.role,
        email: user.email
      };
      next();
    } catch (err) {
      return res.status(401).json({ error: "Sesi tidak valid. Silakan login kembali." });
    }
  }

  // Admin authorization middleware
  function requireAdmin(req: any, res: any, next: any) {
    requireAuth(req, res, () => {
      if (req.user.role !== 'admin') {
        return res.status(403).json({ error: "Akses ditolak. Menu ini hanya untuk Administrator." });
      }
      next();
    });
  }

  // AUTH ROUTES
  app.post("/api/auth/login", (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Username dan Password wajib diisi." });
    }

    const db = loadDB();
    const user = db.usersList.find((u: any) => u.username.toLowerCase() === username.toLowerCase());

    if (!user) {
      return res.status(401).json({ error: "Username atau Password salah." });
    }

    if (user.status !== 'aktif') {
      return res.status(403).json({ error: "Akun Anda dinonaktifkan oleh administrator." });
    }

    const isMatch = bcrypt.compareSync(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: "Username atau Password salah." });
    }

    // Set lastLogin timestamp
    user.lastLogin = new Date().toISOString();
    logActivity(db, user.username, user.role, 'LOGIN', `Berhasil login ke dalam sistem`, req.ip || '127.0.0.1');
    saveDB(db);

    const token = jwt.sign(
      { id: user.id, username: user.username, nama: user.nama, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.cookie('school_session_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    return res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        nama: user.nama,
        role: user.role,
        email: user.email
      }
    });
  });

  app.get("/api/auth/me", (req, res) => {
    const token = req.cookies.school_session_token;
    if (!token) {
      return res.status(401).json({ success: false, error: "Not authenticated" });
    }
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      const db = loadDB();
      const user = db.usersList.find((u: any) => u.id === decoded.id);
      if (!user || user.status !== 'aktif') {
        return res.status(401).json({ success: false, error: "Akun tidak aktif atau tidak ditemukan." });
      }
      return res.json({
        success: true,
        user: {
          id: user.id,
          username: user.username,
          nama: user.nama,
          role: user.role,
          email: user.email
        }
      });
    } catch (err) {
      return res.status(401).json({ success: false, error: "Sesi kedaluwarsa." });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    res.clearCookie('school_session_token');
    return res.json({ success: true });
  });

  app.put("/api/profile", requireAuth, (req: any, res: any) => {
    const { nama, email, password } = req.body;
    if (!nama) {
      return res.status(400).json({ error: "Nama lengkap tidak boleh kosong." });
    }

    const db = loadDB();
    const userIndex = db.usersList.findIndex((u: any) => u.id === req.user.id);
    if (userIndex === -1) {
      return res.status(404).json({ error: "Pengguna tidak ditemukan." });
    }

    const user = db.usersList[userIndex];
    user.nama = nama;
    user.email = email || "";
    user.updatedAt = new Date().toISOString();

    if (password) {
      const salt = bcrypt.genSaltSync(10);
      user.passwordHash = bcrypt.hashSync(password, salt);
    }

    logActivity(db, user.username, user.role, 'UPDATE_PROFILE', `Memperbarui profil diri${password ? ' & password' : ''}`, req.ip || '127.0.0.1');
    saveDB(db);

    const token = jwt.sign(
      { id: user.id, username: user.username, nama: user.nama, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.cookie('school_session_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        nama: user.nama,
        role: user.role,
        email: user.email
      }
    });
  });

  // ADMIN USER MANAGEMENT ROUTES
  app.get("/api/admin/users", requireAdmin, (req: any, res: any) => {
    const db = loadDB();
    const secureUsersList = db.usersList.map((u: any) => {
      const { passwordHash, ...safeUser } = u;
      return safeUser;
    });
    return res.json(secureUsersList);
  });

  app.post("/api/admin/users", requireAdmin, (req: any, res: any) => {
    const { nama, username, email, password, role, status } = req.body;
    if (!nama || !username || !password) {
      return res.status(400).json({ error: "Nama, Username, dan Password wajib diisi." });
    }

    const db = loadDB();
    const exists = db.usersList.some((u: any) => u.username.toLowerCase() === username.toLowerCase());
    if (exists) {
      return res.status(400).json({ error: "Username sudah terdaftar oleh pengguna lain." });
    }

    const salt = bcrypt.genSaltSync(10);
    const newUser = {
      id: `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      nama,
      username,
      email: email || '',
      passwordHash: bcrypt.hashSync(password, salt),
      role: role || 'user',
      status: status || 'aktif',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.usersList.push(newUser);
    logActivity(db, req.user.username, req.user.role, 'CREATE_USER', `Membuat pengguna baru: ${nama} (@${username})`, req.ip || '127.0.0.1');
    saveDB(db);

    const { passwordHash, ...safeUser } = newUser;
    return res.status(201).json(safeUser);
  });

  app.put("/api/admin/users/:id", requireAdmin, (req: any, res: any) => {
    const { id } = req.params;
    const { nama, username, email, password, role, status } = req.body;

    if (!nama || !username) {
      return res.status(400).json({ error: "Nama dan Username wajib diisi." });
    }

    const db = loadDB();
    const userIndex = db.usersList.findIndex((u: any) => u.id === id);
    if (userIndex === -1) {
      return res.status(404).json({ error: "Pengguna tidak ditemukan." });
    }

    const user = db.usersList[userIndex];

    if (user.username.toLowerCase() !== username.toLowerCase()) {
      const exists = db.usersList.some((u: any) => u.id !== id && u.username.toLowerCase() === username.toLowerCase());
      if (exists) {
        return res.status(400).json({ error: "Username sudah terdaftar oleh pengguna lain." });
      }
    }

    user.nama = nama;
    user.username = username;
    user.email = email || '';
    user.role = role || user.role;
    user.status = status || user.status;
    user.updatedAt = new Date().toISOString();

    if (password) {
      const salt = bcrypt.genSaltSync(10);
      user.passwordHash = bcrypt.hashSync(password, salt);
    }

    logActivity(db, req.user.username, req.user.role, 'UPDATE_USER', `Memperbarui akun pengguna: ${nama} (@${username})`, req.ip || '127.0.0.1');
    saveDB(db);

    const { passwordHash, ...safeUser } = user;
    return res.json(safeUser);
  });

  app.delete("/api/admin/users/:id", requireAdmin, (req: any, res: any) => {
    const { id } = req.params;

    if (id === req.user.id) {
      return res.status(400).json({ error: "Anda tidak dapat menghapus akun Anda sendiri." });
    }

    const db = loadDB();
    const userIndex = db.usersList.findIndex((u: any) => u.id === id);
    if (userIndex === -1) {
      return res.status(404).json({ error: "Pengguna tidak ditemukan." });
    }

    const user = db.usersList[userIndex];
    db.usersList.splice(userIndex, 1);
    logActivity(db, req.user.username, req.user.role, 'DELETE_USER', `Menghapus akun pengguna: ${user.nama} (@${user.username})`, req.ip || '127.0.0.1');
    saveDB(db);

    return res.json({ success: true, message: "Pengguna berhasil dihapus." });
  });

  // GET General Data (Require Auth)
  app.get("/api/data", requireAuth, (req, res) => {
    const db = loadDB();
    res.json(db);
  });

  // POST General Data (Require Auth)
  app.post("/api/data", requireAuth, (req: any, res: any) => {
    const db = loadDB();
    const newData = req.body;

    if (!newData) {
      return res.status(400).json({ error: "Format data tidak valid." });
    }

    const updatedDB = {
      ...newData,
      usersList: db.usersList,
      activityLogs: db.activityLogs,
      credentials: db.credentials || newData.credentials
    };

    let changeType = "Perbarui Data";
    if (JSON.stringify(newData.setting) !== JSON.stringify(db.setting)) {
      changeType = "Ubah Pengaturan Sistem";
    }

    logActivity(updatedDB, req.user.username, req.user.role, 'WRITE_DATA', `${changeType}: Memperbarui konfigurasi atau database utama`, req.ip || '127.0.0.1');
    saveDB(updatedDB);
    return res.json({ success: true });
  });

  // DATABASE BACKUP & RESTORE (Require Auth for Administrator and Guru)
  app.get("/api/database/backup", requireAuth, (req: any, res: any) => {
    const db = loadDB();
    logActivity(db, req.user.username, req.user.role, 'BACKUP_DB', `Melakukan backup database sistem`, req.ip || '127.0.0.1');
    saveDB(db);
    
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=backup_sekolah_' + Date.now() + '.json');
    res.json(db);
  });

  app.post("/api/database/restore", requireAuth, (req: any, res: any) => {
    const restoredData = req.body;
    if (!restoredData || typeof restoredData !== 'object') {
      return res.status(400).json({ error: "Format data restore tidak valid." });
    }

    if (!restoredData.siswa || !restoredData.setting) {
      return res.status(400).json({ error: "Database tidak valid. File backup harus mengandung sekurang-kurangnya data siswa dan pengaturan sekolah." });
    }

    const db = loadDB();
    const finalRestore = {
      ...restoredData,
      usersList: restoredData.usersList || db.usersList || [],
      activityLogs: restoredData.activityLogs || db.activityLogs || []
    };

    logActivity(finalRestore, req.user.username, req.user.role, 'RESTORE_DB', `Berhasil memulihkan database sistem dari file cadangan`, req.ip || '127.0.0.1');
    saveDB(finalRestore);

    res.json({ success: true, message: "Database berhasil dipulihkan." });
  });
app.get("/api/export/:table", requireAuth, (req: any, res: any) => {

    try {

        const db = loadDB();

        const table = req.params.table;

        // EXPORT SEMUA TABEL
        if (table === "all") {

            const workbook = XLSX.utils.book_new();

            Object.keys(db).forEach((key) => {

                if (Array.isArray(db[key])) {

                    const sheet = XLSX.utils.json_to_sheet(db[key]);

                    XLSX.utils.book_append_sheet(
                        workbook,
                        sheet,
                        key.substring(0, 31)
                    );

                }

            });

            const buffer = XLSX.write(workbook, {
                type: "buffer",
                bookType: "xlsx"
            });

            res.setHeader(
                "Content-Disposition",
                'attachment; filename="database.xlsx"'
            );

            res.setHeader(
                "Content-Type",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            );

            return res.send(buffer);

        }

        if (!Array.isArray(db[table])) {

            return res.status(404).json({
                success: false,
                message: "Tabel tidak ditemukan."
            });

        }

        const workbook = XLSX.utils.book_new();

        const sheet = XLSX.utils.json_to_sheet(db[table]);

        XLSX.utils.book_append_sheet(
            workbook,
            sheet,
            table
        );

        const buffer = XLSX.write(workbook, {
            type: "buffer",
            bookType: "xlsx"
        });

        logActivity(
            db,
            req.user.username,
            req.user.role,
            "EXPORT_EXCEL",
            `Export ${table}`,
            req.ip || "127.0.0.1"
        );

        saveDB(db);

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${table}.xlsx"`
        );

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        res.send(buffer);

    } catch (err) {

        console.error(err);

        res.status(500).json({
            success: false,
            message: "Gagal export."
        });

    }

});
  const distPath = path.join(process.cwd(), "dist");

app.get("/api/export/:table", requireAuth, (req: any, res: any) => {

    const db = loadDB();

    const table = req.params.table;

    if (table === "all") {

        const workbook = XLSX.utils.book_new();

        Object.keys(db).forEach((key) => {

            if (Array.isArray(db[key])) {

                const sheet = XLSX.utils.json_to_sheet(db[key]);

                XLSX.utils.book_append_sheet(
                    workbook,
                    sheet,
                    key.substring(0, 31)
                );

            }

        });

        const buffer = XLSX.write(workbook, {
            type: "buffer",
            bookType: "xlsx"
        });

        res.setHeader(
            "Content-Disposition",
            'attachment; filename="database.xlsx"'
        );

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        return res.send(buffer);
    }

    if (!Array.isArray(db[table])) {

        return res.status(404).json({
            success: false,
            message: "Tabel tidak ditemukan."
        });

    }

    const workbook = XLSX.utils.book_new();

    const sheet = XLSX.utils.json_to_sheet(db[table]);

    XLSX.utils.book_append_sheet(
        workbook,
        sheet,
        table
    );

    const buffer = XLSX.write(workbook, {
        type: "buffer",
        bookType: "xlsx"
    });

    res.setHeader(
        "Content-Disposition",
        `attachment; filename="${table}.xlsx"`
    );

    res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.send(buffer);

});
app.use(express.static(distPath));

app.get("*", (req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
