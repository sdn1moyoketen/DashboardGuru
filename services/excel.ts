import * as XLSX from "xlsx";

export class ExcelService {

    exportToBuffer(data: any[], sheetName: string = "Sheet1") {

        const workbook = XLSX.utils.book_new();

        const worksheet = XLSX.utils.json_to_sheet(data);

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            sheetName
        );

        return XLSX.write(workbook, {
            type: "buffer",
            bookType: "xlsx"
        });

    }

    importFromBuffer(buffer: Buffer) {

        const workbook = XLSX.read(buffer, {
            type: "buffer"
        });

        const firstSheet = workbook.SheetNames[0];

        return XLSX.utils.sheet_to_json(
            workbook.Sheets[firstSheet]
        );

    }

}

export const excelService = new ExcelService();