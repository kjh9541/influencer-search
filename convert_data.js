const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'merged_20251130.xlsx');
const workbook = XLSX.readFile(filePath);
const sheetName = workbook.SheetNames[0];
const sheet = workbook.Sheets[sheetName];
const data = XLSX.utils.sheet_to_json(sheet);

const csvRows = [];
// Header
csvRows.push('아이디,태그,카테고리,팔로워,URL');

data.forEach(row => {
    let id = row['계정'];
    if (!id && row['URL']) {
        // Extract ID from URL (e.g., https://www.instagram.com/yournalee/ -> yournalee)
        const parts = row['URL'].split('/').filter(p => p);
        id = parts[parts.length - 1];
    }
    if (!id) id = row['계정(full-name)'] || 'Unknown';

    // Tag - creating some dummy tags or using existing data if relevant. 
    // Using '참고사항' or key words from Category
    let tag = row['참고사항'] || '';

    // Category
    let category = row['카테고리'] || '';

    // Followers
    let followers = row['팔로워 수'] || 0;

    // URL
    let url = row['URL'] || '';
    if (!url && id) {
        url = `https://www.instagram.com/${id}/`;
    }

    // Clean up strings to avoid CSV issues (commas)
    const clean = (str) => String(str).replace(/,/g, ' ').trim();

    csvRows.push(`${clean(id)},${clean(tag)},${clean(category)},${followers},${clean(url)}`);
});

fs.writeFileSync(path.join(__dirname, 'data.csv'), csvRows.join('\n'));
console.log(`Converted ${data.length} rows to data.csv`);
