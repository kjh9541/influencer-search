const express = require('express');
const csv = require('csv-parser');
const fs = require('fs');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.static('public'));

// 팔로워 텍스트(예: 1.2만)를 숫자(12000)로 변환하는 함수
function parseFollowers(text) {
    if (!text) return 0;
    let num = parseFloat(text.replace(/[^0-9.]/g, ""));
    if (text.includes('만')) return num * 10000;
    if (text.includes('천')) return num * 1000;
    return num;
}

app.get('/search', (req, res) => {
    const { keyword, minFollowers } = req.query;
    const results = [];

    const dataPath = path.join(__dirname, 'data.csv');
    fs.createReadStream(dataPath)
        .pipe(csv())
        .on('data', (row) => {
            // 1. 키워드 필터링 (아이디, 태그, 카테고리 등 전체 검사)
            const rowString = Object.values(row).join(' ');
            const matchKeyword = keyword ? rowString.includes(keyword) : true;

            // 2. 팔로워 필터링
            const followerCount = parseFollowers(row['팔로워']);
            const matchFollowers = minFollowers ? followerCount >= parseInt(minFollowers) : true;

            if (matchKeyword && matchFollowers) {
                results.push(row);
            }
        })
        .on('end', () => {
            res.json(results);
        });
});

// Export for Vercel
module.exports = app;

// Only listen if run directly (local development)
if (require.main === module) {
    app.listen(3000, () => {
        console.log('✅ 서버 실행 중: http://localhost:3000');
    });
}
