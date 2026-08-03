import fs from "fs";
import path from "path";

const DB_FILE = path.join(process.cwd(), "db.json");

export class DatabaseService {

    read() {

        if (!fs.existsSync(DB_FILE)) {

            fs.writeFileSync(
                DB_FILE,
                JSON.stringify({}, null, 2)
            );

        }

        return JSON.parse(
            fs.readFileSync(DB_FILE, "utf8")
        );

    }

    write(data: any) {

        fs.writeFileSync(
            DB_FILE,
            JSON.stringify(data, null, 2)
        );

    }

}

export const database = new DatabaseService();