/**
 * Google Apps Script endpoint for the portfolio contact form.
 * Bind this script to the destination Google Sheet via Extensions > Apps Script.
 */
const MESSAGE_LOG_SHEET_NAME = "Messages";
const MESSAGE_LOG_HEADERS = ["Received At (UTC)", "Name", "Email", "Subject", "Message"];

function setupMessageLog() {
  const sheet = getOrCreateMessageSheet_();
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, MESSAGE_LOG_HEADERS.length).setFontWeight("bold");
  sheet.setColumnWidth(1, 190);
  sheet.setColumnWidth(2, 180);
  sheet.setColumnWidth(3, 240);
  sheet.setColumnWidth(4, 260);
  sheet.setColumnWidth(5, 500);
}

function doPost(e) {
  const params = e && e.parameter ? e.parameter : {};
  const requestId = String(params.requestId || "").slice(0, 100);

  // A filled honeypot is treated as handled so bots do not learn which check failed.
  if (String(params.website || "").trim()) {
    return responsePage_("success", requestId, params.parentOrigin);
  }

  const name = cleanField_(params.name, 120);
  const email = cleanField_(params.email, 254);
  const subject = cleanField_(params.subject, 200);
  const message = cleanField_(params.message, 5000);
  const emailIsValid = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email);

  if (name.length < 2 || !emailIsValid || subject.length < 3 || message.length < 10) {
    return responsePage_("invalid", requestId, params.parentOrigin);
  }

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const emailKey = "contact-" + sha256Hex_(email.toLowerCase());
    const cache = CacheService.getScriptCache();
    if (cache.get(emailKey)) {
      return responsePage_("rate_limited", requestId, params.parentOrigin);
    }

    const sheet = getOrCreateMessageSheet_();
    const receivedAtUtc = new Date().toISOString();
    sheet.appendRow([
      receivedAtUtc,
      safeSheetText_(name),
      safeSheetText_(email),
      safeSheetText_(subject),
      safeSheetText_(message)
    ]);
    SpreadsheetApp.flush();
    cache.put(emailKey, "1", 30);
    return responsePage_("success", requestId, params.parentOrigin);
  } catch (_error) {
    return responsePage_("error", requestId, params.parentOrigin);
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function getOrCreateMessageSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) throw new Error("Bind this script to the destination spreadsheet first.");

  let sheet = spreadsheet.getSheetByName(MESSAGE_LOG_SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(MESSAGE_LOG_SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(MESSAGE_LOG_HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, MESSAGE_LOG_HEADERS.length).setFontWeight("bold");
  }
  return sheet;
}

function cleanField_(value, maxLength) {
  return String(value || "").trim().slice(0, maxLength);
}

function safeSheetText_(value) {
  // Prevent visitor-controlled text from being interpreted as a spreadsheet formula.
  return /^[\\s]*[=+@-]/.test(value) ? "'" + value : value;
}

function sha256Hex_(value) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value)
    .map((byte) => ("0" + (byte & 255).toString(16)).slice(-2))
    .join("");
}

function responsePage_(status, requestId, parentOrigin) {
  const candidate = String(parentOrigin || "");
  const isHttpsOrigin = /^https:\\/\\/[a-z0-9.-]+(?::\\d+)?$/i.test(candidate);
  const isLocalOrigin = /^http:\\/\\/(localhost|127\\.0\\.0\\.1)(?::\\d+)?$/i.test(candidate);
  const targetOrigin = isHttpsOrigin || isLocalOrigin ? candidate : "*";
  const payload = JSON.stringify({
    type: "portfolio-contact-result",
    status: status,
    requestId: requestId
  }).replace(/</g, "\\u003c");
  const html = "<!doctype html><html><body><script>window.top.postMessage(" +
    payload + "," + JSON.stringify(targetOrigin) + ");</script></body></html>";
  return HtmlService.createHtmlOutput(html)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
