// ============================================================================
// appscript_before_after.js
// Dedicated Google Apps Script for "Before - After" Cleaning Photos & Report
// ============================================================================
// Setup Instructions:
// 1. Open your Google Sheet (or create a new Google Sheet named "VB Before After Data").
// 2. Go to Extensions > Apps Script, paste this entire file, and Save.
// 3. Optional password sheet: Create a sheet named "pass" with App password in A2
//    (defaults to "1234" if no "pass" sheet is present).
// 4. Run "authorizeBeforeAfterDrive" ONCE in the Apps Script editor to grant
//    Google Drive permissions for folder: 18Mp8_D0jPg9Fi3WqJxpHz3MPnQoHFo6w.
// 5. Run "setupBeforeAfterAutoDeleteTrigger" ONCE (or reload the Sheet and click
//    Menu > "Before-After Photos > Install Auto-Delete Trigger (After 3 Days)")
//    so uploaded photos in Google Drive are automatically deleted after 3 days.
// 6. Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone.
//    Copy the Web App URL into VB APP (Before - After settings box or app.js).
// ============================================================================

const BEFORE_AFTER_CONFIG = {
  DRIVE_FOLDER_ID: "18Mp8_D0jPg9Fi3WqJxpHz3MPnQoHFo6w",
  SPREADSHEET_ID: "", // Optional: paste an existing Google Sheet ID, or leave blank to auto-create/use "VB Before After Data"
  SPREADSHEET_NAME: "VB Before After Data",
  PHOTO_RETENTION_DAYS: 3,
  SHEET_NAME: "Before After Data",
  TIMEZONE: "Asia/Kolkata",
  DEFAULT_PASSWORD: "1234",
  BEFORE_AFTER_ONLY_PASSWORD: "2222"
};

// Run ONCE inside Apps Script editor to authorize Drive + Trigger permissions
function authorizeBeforeAfterDrive() {
  const folder = DriveApp.getFolderById(BEFORE_AFTER_CONFIG.DRIVE_FOLDER_ID);
  const ss = getBeforeAfterSpreadsheet_();
  Logger.log("Drive access authorized! Folder: " + folder.getName() + " (" + folder.getId() + ") | Sheet: " + ss.getUrl());
  return folder.getName();
}

function getBeforeAfterSpreadsheet_() {
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;

  if (BEFORE_AFTER_CONFIG.SPREADSHEET_ID) {
    return SpreadsheetApp.openById(BEFORE_AFTER_CONFIG.SPREADSHEET_ID);
  }

  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty("BA_SPREADSHEET_ID");
  if (savedId) {
    try {
      const existing = SpreadsheetApp.openById(savedId);
      const driveFile = DriveApp.getFileById(savedId);
      if (existing && !driveFile.isTrashed()) return existing;
    } catch (e) { }
  }

  // Look up existing non-trashed spreadsheet by name in Drive
  const files = DriveApp.getFilesByName(BEFORE_AFTER_CONFIG.SPREADSHEET_NAME);
  while (files.hasNext()) {
    const f = files.next();
    if (!f.isTrashed() && f.getMimeType() === MimeType.GOOGLE_SHEETS) {
      props.setProperty("BA_SPREADSHEET_ID", f.getId());
      return SpreadsheetApp.openById(f.getId());
    }
  }

  // Standalone Apps Script: auto-create "VB Before After Data" spreadsheet cleanly
  const created = SpreadsheetApp.create(BEFORE_AFTER_CONFIG.SPREADSHEET_NAME);
  props.setProperty("BA_SPREADSHEET_ID", created.getId());
  Logger.log("Created new spreadsheet for Before-After data: " + created.getUrl());
  return created;
}

function getSheetCaseInsensitive_(ss, targetName) {
  if (!ss) return null;
  const target = String(targetName || "").trim().toLowerCase();
  const sheets = ss.getSheets();
  for (let i = 0; i < sheets.length; i++) {
    if (sheets[i].getName().trim().toLowerCase() === target) {
      return sheets[i];
    }
  }
  return null;
}

function checkBeforeAfterPassword_(providedPassword) {
  const cleanProvided = String(providedPassword || "").trim();
  if (!cleanProvided) return false;
  const ss = getBeforeAfterSpreadsheet_();
  const passSheet = getSheetCaseInsensitive_(ss, "pass");
  if (!passSheet) {
    return cleanProvided === BEFORE_AFTER_CONFIG.DEFAULT_PASSWORD ||
      cleanProvided === BEFORE_AFTER_CONFIG.BEFORE_AFTER_ONLY_PASSWORD;
  }
  const mainPassword = String(passSheet.getRange("A2").getValue() || "").trim() || BEFORE_AFTER_CONFIG.DEFAULT_PASSWORD;
  const baOnlyPassword = String(passSheet.getRange("A5").getValue() || "").trim() || BEFORE_AFTER_CONFIG.BEFORE_AFTER_ONLY_PASSWORD;
  return cleanProvided === mainPassword || cleanProvided === baOnlyPassword;
}

function formatDateDdMmYyyy_(val, ss) {
  if (!val) return "";
  if (val instanceof Date) {
    const tz = ss ? ss.getSpreadsheetTimeZone() : BEFORE_AFTER_CONFIG.TIMEZONE;
    return Utilities.formatDate(val, tz, "dd-MM-yyyy");
  }
  const str = String(val).trim();
  let m = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (m) {
    return ("0" + m[1]).slice(-2) + "-" + ("0" + m[2]).slice(-2) + "-" + m[3];
  }
  m = str.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
  if (m) {
    return ("0" + m[3]).slice(-2) + "-" + ("0" + m[2]).slice(-2) + "-" + m[1];
  }
  return str;
}

// ============================================================================
// GOOGLE SHEET MENU & AUTOMATIC 3-DAY DRIVE PHOTO CLEANUP
// ============================================================================

function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu("Before-After Photos")
      .addItem("Install Auto-Delete Trigger (After 3 Days)", "setupBeforeAfterAutoDeleteTriggerMenu")
      .addItem("Run 3-Day Photo Cleanup Now", "cleanupOldBeforeAfterPhotosManual")
      .addSeparator()
      .addItem("Remove Auto-Delete Trigger", "removeBeforeAfterTriggersMenu")
      .addItem("Authorize Google Drive Access", "authorizeBeforeAfterDrive")
      .addToUi();
  } catch (e) { }
}

/**
 * Run this ONCE to automatically delete uploaded Before/After photos from Drive
 * once they are older than 3 days (72 hours).
 */
function setupBeforeAfterAutoDeleteTrigger() {
  removeBeforeAfterTriggers(true);

  ScriptApp.newTrigger("triggerCleanupOldBeforeAfterPhotos")
    .timeBased()
    .everyHours(6)
    .create();

  Logger.log("Auto-delete trigger installed: deletes Drive photos older than " + BEFORE_AFTER_CONFIG.PHOTO_RETENTION_DAYS + " days every 6 hours.");
  return "Auto-delete trigger installed (runs every 6 hours, deletes photos older than " + BEFORE_AFTER_CONFIG.PHOTO_RETENTION_DAYS + " days).";
}

function setupBeforeAfterAutoDeleteTriggerMenu() {
  const msg = setupBeforeAfterAutoDeleteTrigger();
  SpreadsheetApp.getUi().alert(msg + "\n\nDrive Folder ID: " + BEFORE_AFTER_CONFIG.DRIVE_FOLDER_ID);
}

function removeBeforeAfterTriggers(silent) {
  const triggers = ScriptApp.getProjectTriggers();
  let removed = 0;
  triggers.forEach(t => {
    if (t.getHandlerFunction() === "triggerCleanupOldBeforeAfterPhotos") {
      ScriptApp.deleteTrigger(t);
      removed++;
    }
  });
  if (!silent) {
    Logger.log("Removed " + removed + " Before-After auto-delete trigger(s).");
  }
  return removed;
}

function removeBeforeAfterTriggersMenu() {
  const removed = removeBeforeAfterTriggers(false);
  SpreadsheetApp.getUi().alert("Removed " + removed + " Before-After auto-delete trigger(s).");
}

function triggerCleanupOldBeforeAfterPhotos() {
  return cleanupOldBeforeAfterPhotos(BEFORE_AFTER_CONFIG.PHOTO_RETENTION_DAYS);
}

function cleanupOldBeforeAfterPhotosManual() {
  const res = cleanupOldBeforeAfterPhotos(BEFORE_AFTER_CONFIG.PHOTO_RETENTION_DAYS);
  SpreadsheetApp.getUi().alert(
    "3-Day Photo Cleanup Completed\n\n" +
    "Deleted/Trashed files: " + res.deletedCount + "\n" +
    "Deleted empty subfolders: " + res.deletedFolders + "\n" +
    "Folder ID: " + BEFORE_AFTER_CONFIG.DRIVE_FOLDER_ID
  );
}

/**
 * Deletes (moves to Trash) all files inside the configured Google Drive folder
 * (and any subfolders inside it) that were created more than `retentionDays` ago.
 */
function cleanupOldBeforeAfterPhotos(retentionDays) {
  const days = Math.max(1, Number(retentionDays || BEFORE_AFTER_CONFIG.PHOTO_RETENTION_DAYS || 3));
  const cutoffMs = Date.now() - days * 24 * 60 * 60 * 1000;
  const rootFolder = DriveApp.getFolderById(BEFORE_AFTER_CONFIG.DRIVE_FOLDER_ID);

  let deletedCount = 0;
  let deletedFolders = 0;

  function scanFolder(folder, isRoot) {
    const files = folder.getFiles();
    while (files.hasNext()) {
      const f = files.next();
      try {
        if (f.getMimeType() === MimeType.GOOGLE_SHEETS) continue;
        if (!f.isTrashed() && f.getDateCreated().getTime() < cutoffMs) {
          f.setTrashed(true);
          deletedCount++;
        }
      } catch (err) {
        Logger.log("Could not delete file " + f.getName() + ": " + err);
      }
    }

    const subs = folder.getFolders();
    while (subs.hasNext()) {
      const sub = subs.next();
      scanFolder(sub, false);
      try {
        if (!sub.isTrashed() && sub.getDateCreated().getTime() < cutoffMs) {
          const hasFiles = sub.getFiles().hasNext();
          const hasSubFolders = sub.getFolders().hasNext();
          if (!hasFiles && !hasSubFolders) {
            sub.setTrashed(true);
            deletedFolders++;
          }
        }
      } catch (err) { }
    }
  }

  scanFolder(rootFolder, true);
  Logger.log("Before-After cleanup finished. Deleted files: " + deletedCount + ", empty folders: " + deletedFolders);
  return { status: "success", deletedCount: deletedCount, deletedFolders: deletedFolders, retentionDays: days };
}

// ============================================================================
// DRIVE IMAGE UPLOAD & RETRIEVAL HELPERS
// ============================================================================

function saveBase64PhotoToDrive_(dataUrl, fileName) {
  const raw = String(dataUrl || "").trim();
  if (!raw) throw new Error("Empty image data");

  let mimeType = "image/jpeg";
  let base64Body = raw;
  const m = raw.match(/^data:([^;]+);base64,(.+)$/i);
  if (m) {
    mimeType = m[1];
    base64Body = m[2];
  }

  const bytes = Utilities.base64Decode(base64Body);
  const safeName = String(fileName || ("before_after_" + Date.now() + ".jpg")).replace(/[\\/:*?"<>|]+/g, "_");
  const blob = Utilities.newBlob(bytes, mimeType, safeName);

  const folder = DriveApp.getFolderById(BEFORE_AFTER_CONFIG.DRIVE_FOLDER_ID);
  const file = folder.createFile(blob);

  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (shareErr) {
    // Domain policies may restrict public link sharing; owner access still works via Apps Script proxy
  }

  return {
    fileId: file.getId(),
    fileUrl: file.getUrl(),
    fileName: file.getName()
  };
}

function getOrCreateBeforeAfterSheet_(ss) {
  let sheet = getSheetCaseInsensitive_(ss, BEFORE_AFTER_CONFIG.SHEET_NAME);
  const requiredHeaders = [
    "Timestamp", "Date", "Rake No", "Train No", "SSE Name", "Row No",
    "Coach No", "Remarks", "Before Photo FileId", "Before Photo URL",
    "After Photo FileId", "After Photo URL", "Supervisor Name", "Row Id"
  ];
  if (!sheet) {
    sheet = ss.insertSheet(BEFORE_AFTER_CONFIG.SHEET_NAME);
    sheet.appendRow(requiredHeaders);
    sheet.getRange(1, 1, 1, requiredHeaders.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
    SpreadsheetApp.flush();
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(requiredHeaders);
    sheet.getRange(1, 1, 1, requiredHeaders.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
    SpreadsheetApp.flush();
  }
  return sheet;
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ============================================================================
// HTTP GET HANDLER
// ============================================================================

function doGet(e) {
  const params = (e && e.parameter) ? e.parameter : {};
  const action = String(params.action || "get_before_after").trim();

  if (!checkBeforeAfterPassword_(params.password)) {
    return jsonOut_({ status: "unauthorized", message: "Incorrect password" });
  }

  if (action === "get_before_after_photo") {
    const fileId = String(params.fileId || "").trim();
    if (!fileId) {
      return jsonOut_({ status: "error", message: "Missing fileId" });
    }
    try {
      const file = DriveApp.getFileById(fileId);
      if (!file || file.isTrashed()) {
        return jsonOut_({ status: "expired", expired: true, message: "Photo expired / deleted after 3 days" });
      }
      const blob = file.getBlob();
      const mimeType = blob.getContentType() || "image/jpeg";
      const base64 = Utilities.base64Encode(blob.getBytes());
      return jsonOut_({
        status: "success",
        fileId: fileId,
        fileName: file.getName(),
        mimeType: mimeType,
        dataUrl: "data:" + mimeType + ";base64," + base64
      });
    } catch (err) {
      return jsonOut_({
        status: "expired",
        expired: true,
        message: "Photo not found or deleted after 3 days (" + err.toString() + ")"
      });
    }
  }

  if (action === "cleanup_old_photos") {
    return jsonOut_(cleanupOldBeforeAfterPhotos(BEFORE_AFTER_CONFIG.PHOTO_RETENTION_DAYS));
  }

  if (action === "get_before_after") {
    const ss = getBeforeAfterSpreadsheet_();
    const queryDate = formatDateDdMmYyyy_(params.date, ss);
    const queryRake = String(params.rake || "").trim().toUpperCase();
    const queryTrain = String(params.train || "").trim().toUpperCase();

    const sheet = getSheetCaseInsensitive_(ss, BEFORE_AFTER_CONFIG.SHEET_NAME);
    const basic = {
      Date: queryDate,
      RakeNo: queryRake,
      TrainNo: queryTrain,
      SseName: "",
      SupervisorName: ""
    };
    const rows = [];
    let found = false;

    if (sheet && sheet.getLastRow() > 1) {
      const data = sheet.getDataRange().getValues();
      const disp = sheet.getDataRange().getDisplayValues();
      const headers = data[0].map(h => String(h || "").trim().toLowerCase());

      const idxDate = headers.findIndex(h => h === "date");
      const idxRake = headers.findIndex(h => h.includes("rake"));
      const idxTrain = headers.findIndex(h => h.includes("train"));
      const idxSse = headers.findIndex(h => h.includes("sse"));
      const idxRowNo = headers.findIndex(h => h === "row no" || h.includes("row no"));
      const idxCoach = headers.findIndex(h => h.includes("coach"));
      const idxRemarks = headers.findIndex(h => h.includes("remark"));
      const idxBeforeId = headers.findIndex(h => h.includes("before") && h.includes("fileid"));
      const idxBeforeUrl = headers.findIndex(h => h.includes("before") && h.includes("url"));
      const idxAfterId = headers.findIndex(h => h.includes("after") && h.includes("fileid"));
      const idxAfterUrl = headers.findIndex(h => h.includes("after") && h.includes("url"));
      const idxSup = headers.findIndex(h => h.includes("supervisor"));
      const idxRowId = headers.findIndex(h => h === "row id" || h.includes("row id"));

      for (let i = 1; i < data.length; i++) {
        const dRow = disp[i] || [];
        const rRow = data[i] || [];
        const rowDate = (idxDate !== -1 && dRow[idxDate] ? formatDateDdMmYyyy_(dRow[idxDate], ss) : "") ||
          (idxDate !== -1 ? formatDateDdMmYyyy_(rRow[idxDate], ss) : "");
        const rowRake = String((idxRake !== -1 ? (dRow[idxRake] || rRow[idxRake]) : "") || "").trim().toUpperCase();
        const rowTrain = String((idxTrain !== -1 ? (dRow[idxTrain] || rRow[idxTrain]) : "") || "").trim().toUpperCase();

        if (rowDate === queryDate && rowRake === queryRake && rowTrain === queryTrain) {
          found = true;
          const sseVal = idxSse !== -1 ? String(dRow[idxSse] || rRow[idxSse] || "").trim() : "";
          const supVal = idxSup !== -1 ? String(dRow[idxSup] || rRow[idxSup] || "").trim() : "";
          if (!basic.SseName && sseVal) basic.SseName = sseVal;
          if (!basic.SupervisorName && supVal) basic.SupervisorName = supVal;

          rows.push({
            RowNo: idxRowNo !== -1 ? (Number(dRow[idxRowNo] || rRow[idxRowNo]) || rows.length + 1) : (rows.length + 1),
            CoachNo: idxCoach !== -1 ? String(dRow[idxCoach] || rRow[idxCoach] || "").trim() : "",
            Remarks: idxRemarks !== -1 ? String(dRow[idxRemarks] || rRow[idxRemarks] || "").trim() : "",
            BeforePhotoFileId: idxBeforeId !== -1 ? String(dRow[idxBeforeId] || rRow[idxBeforeId] || "").trim() : "",
            BeforePhotoUrl: idxBeforeUrl !== -1 ? String(dRow[idxBeforeUrl] || rRow[idxBeforeUrl] || "").trim() : "",
            AfterPhotoFileId: idxAfterId !== -1 ? String(dRow[idxAfterId] || rRow[idxAfterId] || "").trim() : "",
            AfterPhotoUrl: idxAfterUrl !== -1 ? String(dRow[idxAfterUrl] || rRow[idxAfterUrl] || "").trim() : "",
            RowId: idxRowId !== -1 ? String(dRow[idxRowId] || rRow[idxRowId] || "").trim() : ("BA_" + i)
          });
        }
      }
    }

    return jsonOut_({
      status: "success",
      found: found,
      basic: basic,
      rows: rows
    });
  }

  return jsonOut_({ status: "error", message: "Unknown action: " + action });
}

// ============================================================================
// HTTP POST HANDLER
// ============================================================================

function doPost(e) {
  try {
    const request = JSON.parse((e && e.postData && e.postData.contents) ? e.postData.contents : "{}");
    const action = String(request.action || "").trim();

    if (!checkBeforeAfterPassword_(request.password)) {
      return jsonOut_({ status: "unauthorized", message: "Incorrect password" });
    }

    if (action === "upload_before_after_photo") {
      const saved = saveBase64PhotoToDrive_(request.dataUrl, request.fileName);
      return jsonOut_({
        status: "success",
        fileId: saved.fileId,
        fileUrl: saved.fileUrl,
        fileName: saved.fileName
      });
    }

    if (action === "save_before_after") {
      const ss = getBeforeAfterSpreadsheet_();
      const basic = request.basic || {};
      const dateStr = formatDateDdMmYyyy_(basic.Date, ss);
      const rakeStr = String(basic.RakeNo || "").trim().toUpperCase();
      const trainStr = String(basic.TrainNo || "").trim().toUpperCase();
      const sseStr = String(basic.SseName || "").trim();
      const supStr = String(basic.SupervisorName || "").trim();
      const timestamp = String(basic.Timestamp || Utilities.formatDate(new Date(), BEFORE_AFTER_CONFIG.TIMEZONE, "yyyy-MM-dd HH:mm:ss"));

      if (!dateStr || !rakeStr || !trainStr) {
        return jsonOut_({ status: "error", message: "Date, Rake No, and Train No are required" });
      }

      const rawRows = Array.isArray(request.rows) ? request.rows : [];
      const sheet = getOrCreateBeforeAfterSheet_(ss);

      // Remove existing rows for this (Date, Rake No, Train No) before appending updated snapshot
      const fullData = sheet.getDataRange().getValues();
      const fullDisplay = sheet.getDataRange().getDisplayValues();
      if (fullData.length > 1) {
        const h = fullData[0].map(c => String(c || "").trim().toLowerCase());
        const idxDate = h.findIndex(c => c === "date");
        const idxRake = h.findIndex(c => c.includes("rake"));
        const idxTrain = h.findIndex(c => c.includes("train"));
        if (idxDate !== -1 && idxRake !== -1 && idxTrain !== -1) {
          for (let i = fullData.length - 1; i >= 1; i--) {
            const rDate = (fullDisplay[i][idxDate] ? formatDateDdMmYyyy_(fullDisplay[i][idxDate], ss) : "") ||
              formatDateDdMmYyyy_(fullData[i][idxDate], ss);
            const rRake = String(fullDisplay[i][idxRake] || fullData[i][idxRake] || "").trim().toUpperCase();
            const rTrain = String(fullDisplay[i][idxTrain] || fullData[i][idxTrain] || "").trim().toUpperCase();
            if (rDate === dateStr && rRake === rakeStr && rTrain === trainStr) {
              sheet.deleteRow(i + 1);
            }
          }
        }
      }

      const finalHeaders = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0]
        .map(c => String(c || "").trim().toLowerCase());

      const savedRowsMeta = [];
      let uploadedPhotoCount = 0;

      rawRows.forEach((item, idx) => {
        if (!item) return;
        const coachNo = String(item.CoachNo || "").trim();
        const remarks = String(item.Remarks || "").trim();
        let beforeId = String(item.BeforePhotoFileId || "").trim();
        let beforeUrl = String(item.BeforePhotoUrl || "").trim();
        let afterId = String(item.AfterPhotoFileId || "").trim();
        let afterUrl = String(item.AfterPhotoUrl || "").trim();

        if (!beforeId && item.BeforePhotoDataUrl) {
          const upB = saveBase64PhotoToDrive_(
            item.BeforePhotoDataUrl,
            dateStr + "_" + rakeStr + "_" + trainStr + "_" + (coachNo || "Coach").replace(/\s+/g, "_") + "_BEFORE_row" + (idx + 1) + ".jpg"
          );
          beforeId = upB.fileId;
          beforeUrl = upB.fileUrl;
          uploadedPhotoCount++;
        }

        if (!afterId && item.AfterPhotoDataUrl) {
          const upA = saveBase64PhotoToDrive_(
            item.AfterPhotoDataUrl,
            dateStr + "_" + rakeStr + "_" + trainStr + "_" + (coachNo || "Coach").replace(/\s+/g, "_") + "_AFTER_row" + (idx + 1) + ".jpg"
          );
          afterId = upA.fileId;
          afterUrl = upA.fileUrl;
          uploadedPhotoCount++;
        }

        if (!coachNo && !remarks && !beforeId && !afterId) return;

        const rowId = String(item.RowId || ("BA_" + Date.now() + "_" + idx));
        const rowArr = new Array(finalHeaders.length).fill("");
        finalHeaders.forEach((h, col) => {
          if (h.includes("time")) rowArr[col] = timestamp;
          else if (h === "date") rowArr[col] = dateStr;
          else if (h.includes("rake")) rowArr[col] = rakeStr;
          else if (h.includes("train")) rowArr[col] = trainStr;
          else if (h.includes("sse")) rowArr[col] = sseStr;
          else if (h === "row no" || h.includes("row no")) rowArr[col] = idx + 1;
          else if (h.includes("coach")) rowArr[col] = coachNo;
          else if (h.includes("remark")) rowArr[col] = remarks;
          else if (h.includes("before") && h.includes("fileid")) rowArr[col] = beforeId;
          else if (h.includes("before") && h.includes("url")) rowArr[col] = beforeUrl;
          else if (h.includes("after") && h.includes("fileid")) rowArr[col] = afterId;
          else if (h.includes("after") && h.includes("url")) rowArr[col] = afterUrl;
          else if (h.includes("supervisor")) rowArr[col] = supStr;
          else if (h === "row id" || h.includes("row id")) rowArr[col] = rowId;
        });
        sheet.appendRow(rowArr);

        savedRowsMeta.push({
          RowId: rowId,
          BeforePhotoFileId: beforeId,
          BeforePhotoUrl: beforeUrl,
          AfterPhotoFileId: afterId,
          AfterPhotoUrl: afterUrl
        });
      });

      SpreadsheetApp.flush();

      return jsonOut_({
        status: "success",
        message: "Saved " + savedRowsMeta.length + " row(s) to Sheet & Google Drive" + (uploadedPhotoCount > 0 ? " (" + uploadedPhotoCount + " new photo(s) uploaded)" : ""),
        rows: savedRowsMeta
      });
    }

    return jsonOut_({ status: "error", message: "Unknown action: " + action });
  } catch (err) {
    return jsonOut_({ status: "error", message: err.toString() });
  }
}

function doOptions(e) {
  return ContentService.createTextOutput("").setMimeType(ContentService.MimeType.JSON);
}
