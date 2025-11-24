const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const sqlite3 = require("sqlite3").verbose();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const bcrypt = require('bcrypt');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// إنشاء ملف قاعدة البيانات
const dbPath = path.join(__dirname, "news.db");
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error("DB open error:", err);
  else console.log("✅ Database connected");
});
// -------------------- React Integration --------------------
const __dirnameReact = path.resolve();

// مجلد build الجاهز الخاص بالـ React
app.use(express.static(path.join(__dirnameReact, "client", "dist"))); // أو build حسب مشروعج

// أي Route غير API → رجع واجهة React
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirnameReact, "client", "dist", "index.html"));
});
cd
// إنشاء الجداول
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS news (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      content TEXT,
      date TEXT,
      image TEXT,
      pdf TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      password TEXT
       
    )
  `);


// const username = 'admin';
// const password = 'N@hrain!G3o#2025$'; //
// const saltRounds = 12;

//const hash = bcrypt.hash(password, saltRounds);

//const stmt = db.prepare("INSERT OR REPLACE INTO users (id, username, password) VALUES (?, ?, ?)");
    
// نستخدم id=1 كحساب الادمن الافتراضي (لو تريدي تغيّر)
 //   stmt.run(1, username, hash, function(err) {
  //    if (err) {
    //    console.error('خطأ بالحفظ:', err.message);
    //  } else {
  //    console.log('تم إنشاء/تحديث حساب admin بنجاح.');
   //   }
   // stmt.finalize();
      


  // إضافة مستخدم أدمن واحد (مرة وحدة فقط)
  db.get("SELECT * FROM users WHERE username=?", ["zahraa"], (err, row) => {
    if (!row) {
      db.run("INSERT INTO users (username, password) VALUES (?, ?)", [
        "zahraa",
        "12345",
      ]);
    }
  });
});

// إعداد رفع الملفات
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "uploads");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// ✅ تسجيل الدخول


app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  console.log(req.body.username);
  console.log(req.body.password);
  db.get(
    "SELECT * FROM users WHERE username=? AND password=?",
    [username, password],
    (err, row) => {
      if (row) res.json({ success: true });
      else res.status(401).json({ success: false, message: "خطأ في البيانات" });
    }
  );
});

// ✅ جلب الأخبار
app.get("/api/news", (req, res) => {
  db.all("SELECT * FROM news ORDER BY id DESC", (err, rows) => {
    res.json(rows);
  });
});

// ✅ إضافة خبر جديد (مع صورة و PDF)
app.post("/api/news", upload.fields([{ name: "image" }, { name: "pdf" }]), (req, res) => {
  const { title, content, date } = req.body;
  const image = req.files["image"] ? req.files["image"][0].filename : null;
  const pdf = req.files["pdf"] ? req.files["pdf"][0].filename : null;

  db.run(
    "INSERT INTO news (title, content, date, image, pdf) VALUES (?,?,?,?,?)",
    [title, content, date, image, pdf],
    (err) => {
      if (err) res.status(500).json({ error: err.message });
      else res.json({ success: true });
    }
  );
});

app.listen(5000, () => console.log("🚀 Server running on port 5000"));
