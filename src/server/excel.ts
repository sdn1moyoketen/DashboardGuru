import * as XLSX from "xlsx";

export class ExcelService {

    export(data: any[], sheetName: string) {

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

    import(buffer: Buffer) {

        const workbook = XLSX.read(buffer, {
            type: "buffer"
        });

        const sheet = workbook.Sheets[
            workbook.SheetNames[0]
        ];

        return XLSX.utils.sheet_to_json(sheet);

    }

}

export const excel = new ExcelService();