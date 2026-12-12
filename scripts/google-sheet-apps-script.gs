/**
 * Easy Marketing — Google Maps Audit Code Manager (Google Apps Script)
 *
 * Cách dùng nhanh:
 * 1. Tạo 1 Google Sheet mới (ví dụ: "Easy Marketing - GBP Audit Codes").
 * 2. Vào menu: Tiện ích mở rộng (Extensions) -> Apps Script.
 * 3. Xóa hết code mặc định, dán toàn bộ file này vào.
 * 4. Đổi SECRET_TOKEN bên dưới thành 1 chuỗi bí mật bất kỳ (và gửi lại cho Antigravity để gắn lên Cloudflare).
 * 5. Bấm Lưu (Ctrl+S), quay lại Google Sheet tải lại trang -> thấy menu "Easy Audit" trên thanh công cụ.
 * 6. Bấm "Easy Audit" -> "1. Khởi tạo bảng mẫu".
 * 7. Quay lại Apps Script -> Triển khai (Deploy) -> Triển khai mới (New deployment) -> Ứng dụng web (Web app):
 *    - Thực thi với tư cách (Execute as): Tôi (Me)
 *    - Ai có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 *    -> Bấm Triển khai và copy link Web App (đuôi /exec).
 */

const SECRET_TOKEN = 'EASY_CHANGE_THIS_SECRET_2026';
const SHEET_CUSTOMERS = 'Customers';
const SHEET_LOGS = 'Check_Logs';
const CODE_PREFIX = 'EASY-';
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Easy Audit')
    .addItem('1. Khởi tạo bảng mẫu (Customers & Check_Logs)', 'setupSheets')
    .addItem('2. Tạo Mã Code cho dòng mới', 'generateMissingCodes')
    .addToUi();
}

function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  let customers = ss.getSheetByName(SHEET_CUSTOMERS);
  if (!customers) {
    customers = ss.getSheets()[0];
    customers.setName(SHEET_CUSTOMERS);
  }

  const customerHeaders = [
    'Code',
    'Tên tiệm',
    'Nhóm khách',
    'Link Google Maps',
    'Trạng thái',
    'Nhận xét riêng của Easy',
    'Place ID (tự điền)',
    'Điểm Auto gần nhất',
    'Điểm sao',
    'Tổng Review',
    'Số lần khách check',
    'Lần check gần nhất',
  ];

  customers.getRange(1, 1, 1, customerHeaders.length).setValues([customerHeaders]);
  const headerRange = customers.getRange(1, 1, 1, customerHeaders.length);
  headerRange
    .setBackground('#181716')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setVerticalAlignment('middle');
  customers.setRowHeight(1, 34);
  customers.setFrozenRows(1);

  const typeRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Khách Social', 'Khách Window Decal', 'Khách Social + Decal', 'Khách VIP'], true)
    .setAllowInvalid(true)
    .build();
  customers.getRange('C2:C1000').setDataValidation(typeRule);

  const statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Active', 'Paused'], true)
    .setAllowInvalid(false)
    .build();
  customers.getRange('E2:E1000').setDataValidation(statusRule);

  customers.setColumnWidth(1, 130);
  customers.setColumnWidth(2, 220);
  customers.setColumnWidth(3, 165);
  customers.setColumnWidth(4, 300);
  customers.setColumnWidth(5, 110);
  customers.setColumnWidth(6, 320);
  customers.setColumnWidth(7, 210);
  customers.setColumnWidth(8, 145);
  customers.setColumnWidth(9, 95);
  customers.setColumnWidth(10, 115);
  customers.setColumnWidth(11, 135);
  customers.setColumnWidth(12, 175);

  let logs = ss.getSheetByName(SHEET_LOGS);
  if (!logs) {
    logs = ss.insertSheet(SHEET_LOGS);
  }

  const logHeaders = [
    'Thời gian',
    'Code',
    'Tên tiệm',
    'Nhóm khách',
    'Điểm Auto (%)',
    'Tiêu chí Auto đạt',
    'Điểm sao',
    'Tổng Review',
    'Số ảnh',
  ];
  logs.getRange(1, 1, 1, logHeaders.length).setValues([logHeaders]);
  logs
    .getRange(1, 1, 1, logHeaders.length)
    .setBackground('#ff5e00')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setVerticalAlignment('middle');
  logs.setRowHeight(1, 32);
  logs.setFrozenRows(1);

  SpreadsheetApp.getUi().alert(
    'Khởi tạo xong!\n\nBây giờ bạn chỉ cần điền "Tên tiệm", chọn "Nhóm khách", dán "Link Google Maps", rồi bấm menu Easy Audit -> 2. Tạo Mã Code cho dòng mới.'
  );
}

function generateRandomCode(existingSet) {
  for (let attempt = 0; attempt < 50; attempt++) {
    let suffix = '';
    for (let i = 0; i < 4; i++) {
      suffix += CODE_CHARS.charAt(Math.floor(Math.random() * CODE_CHARS.length));
    }
    const candidate = CODE_PREFIX + suffix;
    if (!existingSet[candidate]) {
      existingSet[candidate] = true;
      return candidate;
    }
  }
  return CODE_PREFIX + String(Date.now()).slice(-6);
}

function generateMissingCodes() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_CUSTOMERS);
  if (!sheet) {
    SpreadsheetApp.getUi().alert('Chưa có tab Customers. Hãy bấm "1. Khởi tạo bảng mẫu" trước.');
    return;
  }

  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    SpreadsheetApp.getUi().alert('Chưa có khách nào trong bảng. Hãy nhập Tên tiệm và Link Google Maps từ dòng 2 trở đi.');
    return;
  }

  const data = sheet.getRange(2, 1, lastRow - 1, 5).getValues();
  const existing = {};
  data.forEach(function (row) {
    const c = String(row[0] || '').trim().toUpperCase();
    if (c) existing[c] = true;
  });

  const created = [];
  for (let i = 0; i < data.length; i++) {
    const code = String(data[i][0] || '').trim();
    const shopName = String(data[i][1] || '').trim();
    const mapsUrl = String(data[i][3] || '').trim();
    const status = String(data[i][4] || '').trim();

    if (!code && (shopName || mapsUrl)) {
      const newCode = generateRandomCode(existing);
      sheet.getRange(i + 2, 1).setValue(newCode);
      if (!status) {
        sheet.getRange(i + 2, 5).setValue('Active');
      }
      created.push((shopName || 'Tiệm dòng ' + (i + 2)) + ': ' + newCode);
    }
  }

  if (created.length === 0) {
    SpreadsheetApp.getUi().alert('Tất cả các dòng đã có mã Code sẵn rồi.');
  } else {
    SpreadsheetApp.getUi().alert('Đã tạo ' + created.length + ' mã Code mới:\n\n' + created.join('\n'));
  }
}

function makeJsonOutput(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!body || body.secret !== SECRET_TOKEN) {
      return makeJsonOutput({ ok: false, error: 'Unauthorized' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_CUSTOMERS);
    if (!sheet) {
      return makeJsonOutput({ ok: false, error: 'Customers sheet not found' });
    }

    const code = String(body.code || '').trim().toUpperCase();
    if (!code) {
      return makeJsonOutput({ ok: false, found: false, error: 'Missing code' });
    }

    const lastRow = sheet.getLastRow();
    if (lastRow < 2) {
      return makeJsonOutput({ ok: true, found: false });
    }

    const rows = sheet.getRange(2, 1, lastRow - 1, 12).getValues();
    let rowIndex = -1;
    let matchedRow = null;

    for (let i = 0; i < rows.length; i++) {
      if (String(rows[i][0] || '').trim().toUpperCase() === code) {
        rowIndex = i + 2;
        matchedRow = rows[i];
        break;
      }
    }

    if (rowIndex === -1 || !matchedRow) {
      return makeJsonOutput({ ok: true, found: false });
    }

    if (body.action === 'lookup') {
      const statusText = String(matchedRow[4] || 'Active').trim().toLowerCase();
      const isActive = statusText !== 'paused' && statusText !== 'revoked' && statusText !== 'inactive';

      return makeJsonOutput({
        ok: true,
        found: true,
        active: isActive,
        code: code,
        shopName: String(matchedRow[1] || '').trim(),
        customerType: String(matchedRow[2] || '').trim(),
        mapsUrl: String(matchedRow[3] || '').trim(),
        customNote: String(matchedRow[5] || '').trim(),
        placeId: String(matchedRow[6] || '').trim(),
      });
    }

    if (body.action === 'log') {
      const nowStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm');
      const currentChecks = Number(matchedRow[10] || 0) || 0;
      const placeId = String(body.placeId || matchedRow[6] || '').trim();
      const scoreSummary =
        body.autoPassed !== undefined && body.autoTotal !== undefined
          ? body.autoPassed + '/' + body.autoTotal + ' (' + body.autoScore + '%)'
          : '';

      sheet.getRange(rowIndex, 7, 1, 6).setValues([[
        placeId,
        scoreSummary,
        body.rating !== '' && body.rating !== undefined ? Number(body.rating) : '',
        body.reviewCount !== undefined ? Number(body.reviewCount) : '',
        currentChecks + 1,
        nowStr,
      ]]);

      const logs = ss.getSheetByName(SHEET_LOGS);
      if (logs) {
        logs.appendRow([
          nowStr,
          code,
          String(body.resolvedName || matchedRow[1] || '').trim(),
          String(matchedRow[2] || '').trim(),
          body.autoScore !== undefined ? Number(body.autoScore) : '',
          body.autoPassed !== undefined && body.autoTotal !== undefined ? body.autoPassed + '/' + body.autoTotal : '',
          body.rating !== '' && body.rating !== undefined ? Number(body.rating) : '',
          body.reviewCount !== undefined ? Number(body.reviewCount) : '',
          body.photoCount !== undefined ? Number(body.photoCount) : '',
        ]);
      }

      return makeJsonOutput({ ok: true, logged: true });
    }

    return makeJsonOutput({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return makeJsonOutput({ ok: false, error: String(err) });
  }
}
