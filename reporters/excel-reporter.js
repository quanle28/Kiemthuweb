const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');
const metadata = require('../utils/testcase-metadata');

class ExcelReporter {
  constructor(options) {
    this.options = options;
  }

  onBegin(config, suite) {
    this.suite = suite;
  }

  async onEnd(result) {
    const tests = this.suite.allTests();
    const testResults = [];
    let passed = 0;
    let failed = 0;
    let skipped = 0;

    // Lọc lấy kết quả cuối cùng của mỗi test (để xử lý retry)
    const testMap = new Map();

    for (const test of tests) {
      // Xác định kết quả cuối cùng
      const outcome = test.results[test.results.length - 1];
      if (!outcome) continue;
      
      let status = outcome.status; // passed, failed, timedOut, skipped
      if (status === 'timedOut') status = 'failed';
      if (test.expectedStatus === 'skipped' || status === 'skipped') status = 'skipped';

      // Trích xuất mã TC
      const match = test.title.match(/(TC[F]?\d+)/);
      const tcId = match ? match[1] : 'Unknown';

      // Rút trích error message
      let errorMsg = '';
      if (outcome.error && outcome.error.message) {
        errorMsg = outcome.error.message.substring(0, 500);
      } else if (outcome.error && outcome.error.stack) {
        errorMsg = outcome.error.stack.substring(0, 500);
      }

      // Lưu vào map bằng tcId để deduplicate (tránh bị lặp dòng khi chạy nhiều project)
      // Nếu test đã có trong map và đã failed trước đó, ta có thể ưu tiên giữ lại trạng thái fail hoặc giữ trạng thái project cuối cùng.
      testMap.set(tcId, {
        tcId,
        title: test.title,
        status,
        duration: (outcome.duration / 1000).toFixed(2), // convert to seconds
        project: test.parent.project ? test.parent.project().name : 'Unknown',
        file: path.basename(test.location.file),
        error: errorMsg
      });
    }

    // Đẩy kết quả vào mảng và đếm status
    for (const data of testMap.values()) {
      testResults.push(data);
      if (data.status === 'passed') passed++;
      else if (data.status === 'failed') failed++;
      else if (data.status === 'skipped') skipped++;
    }

    const total = passed + failed + skipped;
    const passRate = total === 0 ? 0 : ((passed / total) * 100).toFixed(2);

    const workbook = new ExcelJS.Workbook();
    
    // ==========================================
    // SHEET 1: TEST CASES
    // ==========================================
    const sheet1 = workbook.addWorksheet('Test Cases');
    
    sheet1.columns = [
      { header: 'No', key: 'no', width: 6 },
      { header: 'REQ', key: 'req', width: 18 },
      { header: 'Test case name', key: 'name', width: 45 },
      { header: 'Pre condition', key: 'pre', width: 30 },
      { header: 'Test Case Procedure', key: 'procedure', width: 70 },
      { header: 'Expected Output', key: 'expected', width: 70 },
      { header: 'Test status', key: 'status', width: 15 },
      { header: 'Project', key: 'project', width: 25 },
      { header: 'Duration', key: 'duration', width: 15 },
      { header: 'Error Message', key: 'error', width: 60 },
    ];

    // Định dạng Header Sheet 1
    const headerRow = sheet1.getRow(1);
    headerRow.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF595959' } };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
    headerRow.height = 25;

    // Đổ dữ liệu
    testResults.forEach((t, index) => {
      const meta = metadata[t.tcId] || {
        req: 'Chưa khai báo metadata',
        testCaseName: t.title,
        preCondition: 'Chưa khai báo metadata',
        procedure: 'Chưa khai báo metadata',
        expectedOutput: 'Chưa khai báo metadata'
      };

      const row = sheet1.addRow({
        no: index + 1,
        req: meta.req,
        name: meta.testCaseName !== 'Chưa khai báo metadata' ? meta.testCaseName : t.title,
        pre: meta.preCondition,
        procedure: meta.procedure,
        expected: meta.expectedOutput,
        status: t.status.toUpperCase(),
        project: t.project,
        duration: t.duration,
        error: t.error
      });

      // Style cho dòng dữ liệu
      row.font = { name: 'Arial', size: 11 };
      row.alignment = { vertical: 'top', wrapText: true };
      
      // Chỉnh riêng cột No, Test status
      row.getCell('no').alignment = { vertical: 'top', horizontal: 'center' };
      
      const statusCell = row.getCell('status');
      statusCell.alignment = { vertical: 'top', horizontal: 'center' };
      statusCell.font = { name: 'Arial', size: 11, bold: true };
      
      if (t.status === 'passed') {
        statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD4EDDA' } }; // Xanh nhạt
        statusCell.font.color = { argb: 'FF155724' }; // Xanh đậm
      } else if (t.status === 'failed') {
        statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8D7DA' } }; // Đỏ nhạt
        statusCell.font.color = { argb: 'FF721C24' }; // Đỏ đậm
      } else if (t.status === 'skipped') {
        statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF3CD' } }; // Vàng nhạt
        statusCell.font.color = { argb: 'FF856404' }; // Nâu
      }
      
      // Auto row height
      row.height = 60; 
    });

    // Border toàn bộ bảng Sheet 1
    sheet1.eachRow({ includeEmpty: false }, (row, rowNumber) => {
      row.eachCell({ includeEmpty: false }, (cell, colNumber) => {
        cell.border = {
          top: {style:'thin'},
          left: {style:'thin'},
          bottom: {style:'thin'},
          right: {style:'thin'}
        };
      });
    });

    // Freeze pane & filter
    sheet1.views = [
      { state: 'frozen', xSplit: 0, ySplit: 1 }
    ];
    sheet1.autoFilter = 'A1:J1';

    // ==========================================
    // SHEET 2: SUMMARY
    // ==========================================
    const sheet2 = workbook.addWorksheet('Summary');
    sheet2.columns = [
      { header: 'Metric', key: 'metric', width: 25 },
      { header: 'Value', key: 'value', width: 50 },
    ];
    
    const s2Header = sheet2.getRow(1);
    s2Header.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    s2Header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF595959' } };
    s2Header.alignment = { vertical: 'middle', horizontal: 'center' };
    s2Header.height = 25;

    const mainFile = 'reports/Test_Cases_Hasaki_Report.xlsx';
    const reportData = [
      { metric: 'Website', value: 'https://hasaki.vn' },
      { metric: 'Tool', value: 'Playwright' },
      { metric: 'Total Tests', value: total },
      { metric: 'Passed', value: passed },
      { metric: 'Failed', value: failed },
      { metric: 'Skipped', value: skipped },
      { metric: 'Pass Rate', value: passRate + '%' },
      { metric: 'Run Date', value: new Date().toLocaleString() },
      { metric: 'Report File', value: mainFile },
    ];

    reportData.forEach(d => {
      const row = sheet2.addRow(d);
      row.font = { name: 'Arial', size: 11 };
      row.border = {
        top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'}
      };
      if (d.metric === 'Passed') row.getCell('value').font = { color: { argb: 'FF155724' }, bold: true };
      if (d.metric === 'Failed') row.getCell('value').font = { color: { argb: 'FF721C24' }, bold: true };
    });

    // ==========================================
    // GHI FILE
    // ==========================================
    const reportsDir = path.join(process.cwd(), 'reports');
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir);
    }

    const d = new Date();
    const timestamp = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}_${String(d.getHours()).padStart(2,'0')}-${String(d.getMinutes()).padStart(2,'0')}-${String(d.getSeconds()).padStart(2,'0')}`;
    const backupFile = `reports/Test_Cases_Hasaki_Report_${timestamp}.xlsx`;

    try {
      await workbook.xlsx.writeFile(mainFile);
      console.log(`\n✅ Excel report generated: ${mainFile}`);
    } catch (err) {
      console.error(`\n❌ Không thể ghi file chính. Vui lòng kiểm tra xem bạn có đang mở file ${mainFile} trong Excel không. Hãy đóng file nhé!\n`);
    }

    try {
      await workbook.xlsx.writeFile(backupFile);
      console.log(`✅ Backup report generated: ${backupFile}\n`);
    } catch (err) {
      console.error(`\n❌ Lỗi khi ghi file backup:\n`, err.message);
    }
  }
}

module.exports = ExcelReporter;
