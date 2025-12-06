import sqlite3 from "sqlite3";
import { open } from "sqlite";
import bcrypt from "bcrypt";

async function init() {
    const db = await open({
        filename: "./database.sqlite",
        driver: sqlite3.Database,
    });

    console.log("Creating tables...");

    await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nickname TEXT,
      email TEXT UNIQUE,
      password_hash TEXT,
      role TEXT DEFAULT 'user'
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      image TEXT,
      description TEXT,
      stock INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS cart (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      product_id INTEGER,
      quantity INTEGER DEFAULT 1,
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(product_id) REFERENCES products(id)
    );
  `);

    console.log("Seeding data...");

    // Check if products exist
    const products = await db.all("SELECT * FROM products");
    if (products.length === 0) {
        await db.run(
            `INSERT INTO products (name, price, image, description, stock) VALUES 
      ('Polognia Hoodie', 49.99, 'img1.jpg', 'Super warm hoodie', 100),
      ('Polognia T-Shirt', 24.99, 'img1.jpg', 'Classic cotton t-shirt', 100),
      ('Polognia Cap', 19.99, 'img1.jpg', 'Stylish cap', 50)`
        );
        console.log("Products seeded.");
    }

    // Check if admin exists
    const admin = await db.get("SELECT * FROM users WHERE email = 'admin@admin.com'");
    if (!admin) {
        const hash = await bcrypt.hash("admin", 10);
        await db.run(
            "INSERT INTO users (nickname, email, password_hash, role) VALUES (?, ?, ?, ?)",
            ["Admin", "admin@admin.com", hash, "admin"]
        );
        console.log("Admin user created (admin@admin.com / admin).");
    }

    console.log("Database initialized successfully.");
}

init().catch((err) => {
    console.error(err);
    process.exit(1);
});
