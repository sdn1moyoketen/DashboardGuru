const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");

const DB_FILE = path.join(process.cwd(), "db.json");

let cache = null;

/**
 * Membaca database
 */
function loadDB() {
    try {

        if (fs.existsSync(DB_FILE)) {

            cache = JSON.parse(
                fs.readFileSync(DB_FILE, "utf8")
            );

        } else {

            cache = {};

        }

    } catch (err) {

        console.error("Database Error :", err);

        cache = {};

    }

    // Pastikan usersList ada
    if (!cache.usersList) {

        const salt = bcrypt.genSaltSync(10);

        cache.usersList = [
            {
                id: "user_admin",
                nama: "Administrator",
                username: "Ervin",
                email: "sdn1moyoketen@gmail.com",
                passwordHash: bcrypt.hashSync(
                    "qwerty123",
                    salt
                ),
                role: "admin",
                status: "aktif",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }
        ];

        saveDB(cache);

    }

    return cache;
}

/**
 * Menyimpan database
 */
function saveDB(data) {

    cache = data;

    fs.writeFileSync(
        DB_FILE,
        JSON.stringify(data, null, 2),
        "utf8"
    );

}

/**
 * Mengambil cache
 */
function getCache() {

    return cache || loadDB();

}

/**
 * Lokasi database
 */
function getDatabasePath() {

    return DB_FILE;

}

module.exports = {

    loadDB,
    saveDB,
    getCache,
    getDatabasePath

};