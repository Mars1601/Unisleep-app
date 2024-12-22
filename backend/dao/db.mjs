/** DB access module **/
import sqlite3 from "sqlite3";


const database_path = '../'
const db = new sqlite3.Database(database_path + 'db.db', (err) => {
    if (err) throw err;
});

export default db;