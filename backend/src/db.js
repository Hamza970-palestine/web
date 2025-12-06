import sqlite3 from "sqlite3";
import { open } from "sqlite";

// Open database connection
const dbPromise = open({
  filename: "./database.sqlite",
  driver: sqlite3.Database,
});

export const db = {
  query: async (text, params) => {
    const db = await dbPromise;
    // Simulate MySQL2 format: [rows, fields]
    // For SELECT, run db.all. For INSERT/UPDATE/DELETE, run db.run
    if (text.trim().toUpperCase().startsWith("SELECT")) {
      const rows = await db.all(text, params);
      return [rows, null];
    } else {
      const result = await db.run(text, params);
      return [result, null];
    }
  },
};