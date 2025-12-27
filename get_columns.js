const XLSX = require('xlsx');
const path = require('path');

const filePath = path.join(__dirname, 'merged_20251130.xlsx');
const workbook = XLSX.readFile(filePath);
const sheetName = workbook.SheetNames[0];
const sheet = workbook.Sheets[sheetName];
const data = XLSX.utils.sheet_to_json(sheet);

if (data.length > 0) {
    console.log(JSON.stringify(Object.keys(data[0]), null, 2));
}
