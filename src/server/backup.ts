import fs from "fs";
import path from "path";

const DB_FILE = path.join(process.cwd(), "db.json");

export class BackupService {

    backup() {

        const backupDir = path.join(
            process.cwd(),
            "backup"
        );

        if (!fs.existsSync(backupDir)) {

            fs.mkdirSync(backupDir);

        }

        const filename =
            `backup-${Date.now()}.json`;

        const target =
            path.join(backupDir, filename);

        fs.copyFileSync(DB_FILE, target);

        return filename;

    }

    restore(filePath: string) {

        fs.copyFileSync(
            filePath,
            DB_FILE
        );

    }

}

export const backup = new BackupService();