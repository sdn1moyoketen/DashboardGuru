import { Express } from "express";
import { database } from "./database";
import { excel } from "./excel";

export function registerRoutes(app: Express) {

    // ===========================
    // GET DATA
    // ===========================

    app.get("/api/data", (req, res) => {

        const db = database.read();

        res.json(db);

    });

    // ===========================
    // SAVE DATA
    // ===========================

    app.post("/api/data", (req, res) => {

        const newData = req.body;

        database.write(newData);

        res.json({
            success: true,
            message: "Data berhasil disimpan."
        });

    });

    // ===========================
    // EXPORT EXCEL
    // ===========================

    app.get("/api/export/:table", (req, res) => {

        const db = database.read();

        const table = req.params.table;

        if (!Array.isArray(db[table])) {

            return res.status(404).json({
                success: false,
                message: "Table tidak ditemukan."
            });

        }

        const buffer = excel.export(
            db[table],
            table
        );

        res.setHeader(
            "Content-Disposition",
            `attachment; filename=${table}.xlsx`
        );

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        res.send(buffer);

    });

}