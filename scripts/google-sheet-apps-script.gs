/**
 * Easy Marketing — Google Maps Audit Code Manager (Google Apps Script v2)
 *
 * Tính năng v2:
 * - Tự động lưu & khôi phục các mục checklist đã tick theo từng Mã Code (cột M & cột N).
 * - Lần sau khách nhập lại Mã Code sẽ vừa giữ các mục đã tick trước đó, vừa cập nhật dữ liệu mới từ Google Maps!
 *
 * Cách cập nhật nếu bạn đã cài bản v1 trước đó:
 * 1. Mở lại Apps Script trên Google Sheet, thay toàn bộ code bằng file này (nhớ giữ đúng SECRET_TOKEN của bạn).
 * 2. Bấm Lưu (Ctrl+S).
 * 3. Bấm Triển khai (Deploy) -> Quản lý các bản triển khai (Manage deployments) -> biểu tượng Cây bút (Edit)
 *    -> Phiên bản: chọn "Phiên bản mới" (New version) -> bấm Triển khai (giữ nguyên link /exec cũ!).
 * 4. Quay lại Google Sheet -> bấm Easy Audit -> 1. Khởi tạo / cập nhật tiêu đề cột để tự thêm cột M & N (không mất dữ liệu cũ).
 */

const SECRET_TOKEN = 'EasyAudit2026!';
const SHEET_CUSTOMERS = 'Customers';
const SHEET_LOGS = 'Check_Logs';
const CODE_PREFIX = 'EASY-';
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Easy Audit')
    .addItem('1. Khởi tạo / cập nhật cột bảng mẫu', 'setupSheets')
    .addItem('2. Tạo Mã Code cho dòng mới', 'generateMissingCodes')
    .addToUi();
}

function onEdit(e) {
  try {
    if (!e || !e.range) return;
    const sheet = e.range.getSheet();
    if (sheet.getName() !== SHEET_CUSTOMERS) return;
    // If column D (Link Google Maps) is edited on row >= 2, clear old Place ID (column G) so next scan resolves the new link
    if (e.range.getColumn() === 4 && e.range.getRow() >= 2) {
      sheet.getRange(e.range.getRow(), 7).clearContent();
    }
  } catch (_) {}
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
    'Mục đã tick (tự lưu)',
    'Điểm tổng /100',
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
  customers.setColumnWidth(13, 240);
  customers.setColumnWidth(14, 155);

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
    'Google Posts',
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
    'Cập nhật cột bảng mẫu xong!\n\nĐã sẵn sàng lưu tiến độ tick (cột M) và điểm tổng /100 (cột N) riêng cho từng Mã Code mà không làm mất dữ liệu cũ.'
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
    SpreadsheetApp.getUi().alert('Chưa có tab Customers. Hãy bấm "1. Khởi tạo / cập nhật cột bảng mẫu" trước.');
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

function parseSavedIds(rawValue) {
  const str = String(rawValue || '').trim();
  if (!str) return [];
  return str
    .split(',')
    .map(function (item) { return item.trim(); })
    .filter(function (item) { return Boolean(item); });
}

function extractMapsUrl(sheet, rowIndex, fallbackText) {
  try {
    const cell = sheet.getRange(rowIndex, 4);
    const rich = cell.getRichTextValue();
    if (rich) {
      const directLink = rich.getLinkUrl();
      if (directLink) return String(directLink).trim();
      const runs = rich.getRuns();
      for (let i = 0; i < runs.length; i++) {
        const runLink = runs[i].getLinkUrl();
        if (runLink) return String(runLink).trim();
      }
    }
    const formula = String(cell.getFormula() || '').trim();
    const hyp = formula.match(/HYPERLINK\(\s*"([^"]+)"/i);
    if (hyp && hyp[1]) return hyp[1].trim();
  } catch (_) {}
  return String(fallbackText || '').trim();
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

    const maxCols = Math.max(14, sheet.getLastColumn());
    const rows = sheet.getRange(2, 1, lastRow - 1, maxCols).getValues();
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
        mapsUrl: extractMapsUrl(sheet, rowIndex, matchedRow[3]),
        customNote: String(matchedRow[5] || '').trim(),
        placeId: String(matchedRow[6] || '').trim(),
        savedCheckedIds: parseSavedIds(matchedRow[12]),
        totalScore: matchedRow[13] || '',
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
          body.postsCount !== undefined ? Number(body.postsCount) : '',
        ]);
      }

      return makeJsonOutput({ ok: true, logged: true });
    }

    if (body.action === 'save_progress') {
      const ids = Array.isArray(body.checkedIds) ? body.checkedIds : [];
      const joined = ids.join(',');
      const scoreLabel =
        body.totalScore !== undefined
          ? body.totalScore + '/100 (' + (body.completedCount || ids.length) + '/' + (body.totalCount || 40) + ')'
          : '';

      sheet.getRange(rowIndex, 13, 1, 2).setValues([[joined, scoreLabel]]);
      return makeJsonOutput({ ok: true, saved: true, count: ids.length });
    }

    return makeJsonOutput({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return makeJsonOutput({ ok: false, error: String(err) });
  }
}
