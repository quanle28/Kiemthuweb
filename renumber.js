const fs = require('fs');
const path = require('path');
const dir = 'tests';
const files = [
    '01-homepage.spec.js',
    '02-search.spec.js',
    '03-product-detail.spec.js',
    '04-cart.spec.js',
    '05-checkout.spec.js',
    '06-responsive.spec.js'
];

let counter = 1;
files.forEach(f => {
    const p = path.join(dir, f);
    let content = fs.readFileSync(p, 'utf8');
    content = content.replace(/test\('TC\d+/g, (match) => {
        const newNum = String(counter++).padStart(2, '0');
        return "test('TC" + newNum;
    });
    fs.writeFileSync(p, content);
    console.log('Updated', f);
});
console.log('Total tests updated:', counter - 1);
