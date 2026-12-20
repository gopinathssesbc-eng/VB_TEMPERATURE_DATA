// ============================================================================
// FAULT_appscript.js
// Dedicated Google Apps Script for "VB fault code" Google Spreadsheet
// ============================================================================
// Setup Instructions:
// 1. Create a new Google Sheet named: "VB fault code"
// 2. Go to Extensions > Apps Script, paste this entire file, and Save.
// 3. Optional security: Create a sheet named "pass" and put your App password
//    in cell A2 (same as VB master data APP).
// 4. Optional loco list: Create a sheet named "Config" with header "Loco No"
//    in A1 and list locos in A2, A3... (defaults to ["235291"] if omitted).
// 5. Run "setupLocoNetTriggers" ONCE from the Apps Script editor (or reload
//    the sheet and click Menu > "⚡ LocoNet Fault Sync > Install Auto Triggers")
//    to activate the automatic daily/periodic sync from https://loconet.in/.
// 6. Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone.
//    Paste the Web App URL into app.js (FAULT_WEB_APP_URL) or in the App UI.
// ============================================================================

const FAULT_CONFIG = {
  SPREADSHEET_ID: "1kQKzs8h_G9HHsaGEdkOhl42OV-5bKIG96qUd1jGeVwU",
  DEFAULT_LOCOS: ["235291", "235363"],
  LOCONET_USERNAME: "train18_erms",
  LOCONET_PASSWORD: "emupropulsion",
  DEFAULT_ZONE: "ER",
  BATCH_WRITE_SIZE: 5000,
  RETENTION_DAYS: 15
};

function getFaultSpreadsheet() {
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  return SpreadsheetApp.openById(FAULT_CONFIG.SPREADSHEET_ID);
}

// ============================================================================
// CUSTOM MENU & INTERNAL TRIGGERS FOR GOOGLE SHEET
// ============================================================================

function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu("⚡ LocoNet Fault Sync")
      .addItem("Sync Today's Faults Now", "syncTodayFaultsManual")
      .addItem("Sync Yesterday's Faults Now", "syncYesterdayFaultsManual")
      .addItem("Sync Custom Loco & Date...", "syncCustomDatePrompt")
      .addSeparator()
      .addItem("Clean Fault Sheets Older Than 15 Days", "cleanupOldFaultSheetsManual")
      .addSeparator()
      .addItem("Install Auto Daily & 2-Hourly Triggers", "setupLocoNetTriggersMenu")
      .addItem("Remove All Auto Triggers", "removeLocoNetTriggersMenu")
      .addToUi();
  } catch (e) { }
}

/**
 * Run this ONCE from Apps Script Editor to create internal time-driven triggers:
 * 1) Daily at ~12:00 AM (Midnight) IST: deletes fault sheets older than 15 days
 * 2) Daily at ~1:00 AM IST: downloads complete previous day (00:00:00 to 23:59:59)
 * 3) Every 2 hours: keeps today's <loco>_<dd-MM-yyyy> sheet up-to-date
 */
function setupLocoNetTriggers() {
  removeLocoNetTriggers(true);

  ScriptApp.newTrigger("triggerCleanupOldFaultSheets")
    .timeBased()
    .atHour(0)
    .everyDays(1)
    .inTimezone("Asia/Kolkata")
    .create();

  ScriptApp.newTrigger("triggerSyncYesterdayFaults")
    .timeBased()
    .atHour(1)
    .everyDays(1)
    .inTimezone("Asia/Kolkata")
    .create();

  ScriptApp.newTrigger("triggerSyncTodayFaults")
    .timeBased()
    .everyHours(2)
    .create();

  try {
    getFaultSpreadsheet().toast(
      "Auto Triggers installed: Midnight cleanup (>15d) + Daily (~1 AM) + Every 2 hours.",
      "⚡ LocoNet Fault Sync",
      8
    );
  } catch (e) { }
  Logger.log("LocoNet Fault auto-triggers installed successfully (Midnight IST cleanup + Daily ~1 AM IST + Every 2 hours).");
}

function setupLocoNetTriggersMenu() {
  setupLocoNetTriggers();
  SpreadsheetApp.getUi().alert(
    "Auto Triggers Installed!\n\n" +
    "1. Daily at ~12:00 AM (Midnight) IST: Auto-deletes fault sheets older than " + FAULT_CONFIG.RETENTION_DAYS + " days.\n" +
    "2. Daily at ~1:00 AM IST: Downloads complete previous day's faults.\n" +
    "3. Every 2 hours: Keeps today's fault sheet updated.\n\n" +
    "Target sheet naming format: <LocoNo>_<DD-MM-YYYY> (e.g. 235291_08-12-2026)"
  );
}

function removeLocoNetTriggers() {
  const triggers = ScriptApp.getProjectTriggers();
  let removed = 0;
  triggers.forEach(t => {
    const fn = t.getHandlerFunction();
    if (fn === "triggerSyncYesterdayFaults" || fn === "triggerSyncTodayFaults" || fn === "triggerCleanupOldFaultSheets") {
      ScriptApp.deleteTrigger(t);
      removed++;
    }
  });
  Logger.log("Removed " + removed + " LocoNet sync trigger(s).");
  return removed;
}

function removeLocoNetTriggersMenu() {
  const removed = removeLocoNetTriggers();
  SpreadsheetApp.getUi().alert("Removed " + removed + " LocoNet sync trigger(s).");
}

function triggerCleanupOldFaultSheets() {
  try {
    cleanupOldFaultSheets(FAULT_CONFIG.RETENTION_DAYS);
  } catch (e) {
    Logger.log("Error during midnight old sheet cleanup: " + e);
  }
}

function triggerSyncTodayFaults() {
  const todayStr = Utilities.formatDate(new Date(), "Asia/Kolkata", "dd-MM-yyyy");
  const locos = getConfiguredLocos();
  locos.forEach(loco => {
    try {
      syncLocoNetDateToSheet(loco, todayStr);
    } catch (e) {
      Logger.log("Error syncing today for " + loco + ": " + e);
    }
  });
}

function triggerSyncYesterdayFaults() {
  const d = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const yestStr = Utilities.formatDate(d, "Asia/Kolkata", "dd-MM-yyyy");
  const locos = getConfiguredLocos();
  locos.forEach(loco => {
    try {
      syncLocoNetDateToSheet(loco, yestStr);
    } catch (e) {
      Logger.log("Error syncing yesterday for " + loco + ": " + e);
    }
  });
}

function syncTodayFaultsManual() {
  const todayStr = Utilities.formatDate(new Date(), "Asia/Kolkata", "dd-MM-yyyy");
  const locos = getConfiguredLocos();
  const msgs = [];
  locos.forEach(loco => {
    const res = syncLocoNetDateToSheet(loco, todayStr);
    msgs.push(res.sheetName + ": " + res.totalFaults + " faults synced");
  });
  SpreadsheetApp.getUi().alert("Today's Fault Sync Complete\n\n" + msgs.join("\n"));
}

function syncYesterdayFaultsManual() {
  const d = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const yestStr = Utilities.formatDate(d, "Asia/Kolkata", "dd-MM-yyyy");
  const locos = getConfiguredLocos();
  const msgs = [];
  locos.forEach(loco => {
    const res = syncLocoNetDateToSheet(loco, yestStr);
    msgs.push(res.sheetName + ": " + res.totalFaults + " faults synced");
  });
  SpreadsheetApp.getUi().alert("Yesterday's Fault Sync Complete\n\n" + msgs.join("\n"));
}

function syncCustomDatePrompt() {
  const ui = SpreadsheetApp.getUi();
  const locoResp = ui.prompt("Sync LocoNet Faults", "Enter Loco No (e.g. 235291):", ui.ButtonSet.OK_CANCEL);
  if (locoResp.getSelectedButton() !== ui.Button.OK) return;
  const loco = String(locoResp.getResponseText() || "").trim() || "235291";

  const todayStr = Utilities.formatDate(new Date(), "Asia/Kolkata", "dd-MM-yyyy");
  const dateResp = ui.prompt("Sync LocoNet Faults", "Enter Date (DD-MM-YYYY, e.g. " + todayStr + "):", ui.ButtonSet.OK_CANCEL);
  if (dateResp.getSelectedButton() !== ui.Button.OK) return;
  const dateInput = String(dateResp.getResponseText() || "").trim() || todayStr;

  const res = syncLocoNetDateToSheet(loco, dateInput);
  ui.alert(
    "Sync Complete!\n\nSheet: " + res.sheetName +
    "\nTotal Faults: " + res.totalFaults +
    "\nUnique Fault Groups: " + res.uniqueFaults
  );
}

/**
 * Deletes fault data tabs named "<loco>_<DD-MM-YYYY>" whose date is strictly
 * older than `retentionDays` (default 15 days in IST) and removes their rows from "Sync Log".
 * Reserved tabs ("pass", "Config", "Sync Log", "Sheet1") are never touched.
 */
function cleanupOldFaultSheets(retentionDays) {
  const days = Math.max(1, Number(retentionDays || FAULT_CONFIG.RETENTION_DAYS || 15));
  const ss = getFaultSpreadsheet();
  const sheets = ss.getSheets();
  if (sheets.length <= 1) return { deletedSheets: [], count: 0 };

  const todayParts = Utilities.formatDate(new Date(), "Asia/Kolkata", "dd-MM-yyyy").split("-");
  const todayUtc = Date.UTC(parseInt(todayParts[2], 10), parseInt(todayParts[1], 10) - 1, parseInt(todayParts[0], 10));
  const msPerDay = 24 * 60 * 60 * 1000;
  const reserved = { pass: true, config: true, "sync log": true, "coach indication": true, sheet1: true };

  const deletedNames = [];
  let remainingCount = sheets.length;

  for (let i = 0; i < sheets.length; i++) {
    if (remainingCount <= 1) break;
    const sh = sheets[i];
    const name = sh.getName().trim();
    if (reserved[name.toLowerCase()]) continue;

    const m = name.match(/^[a-z0-9_-]+_(\d{2})-(\d{2})-(\d{4})$/i);
    if (!m) continue;

    const dd = parseInt(m[1], 10);
    const mm = parseInt(m[2], 10);
    const yyyy = parseInt(m[3], 10);
    const sheetUtc = Date.UTC(yyyy, mm - 1, dd);
    if (isNaN(sheetUtc)) continue;

    const ageDays = Math.floor((todayUtc - sheetUtc) / msPerDay);
    if (ageDays > days) {
      ss.deleteSheet(sh);
      deletedNames.push(name);
      remainingCount--;
    }
  }

  // Clean matching entries from "Sync Log"
  if (deletedNames.length > 0) {
    const deletedSet = {};
    deletedNames.forEach(n => { deletedSet[n.toLowerCase()] = true; });
    const logSheet = getSheetCaseInsensitive(ss, "Sync Log");
    if (logSheet && logSheet.getLastRow() > 1) {
      const logVals = logSheet.getDataRange().getDisplayValues();
      for (let r = logVals.length - 1; r >= 1; r--) {
        const logName = String(logVals[r][0] || "").trim().toLowerCase();
        if (deletedSet[logName]) {
          logSheet.deleteRow(r + 1);
        }
      }
    }
    Logger.log("Auto-cleanup deleted " + deletedNames.length + " fault sheet(s) older than " + days + " days: " + deletedNames.join(", "));
  }

  return { deletedSheets: deletedNames, count: deletedNames.length };
}

function cleanupOldFaultSheetsManual() {
  const res = cleanupOldFaultSheets(FAULT_CONFIG.RETENTION_DAYS);
  const msg = res.count > 0
    ? "Deleted " + res.count + " sheet(s) older than " + FAULT_CONFIG.RETENTION_DAYS + " days:\n\n" + res.deletedSheets.join("\n")
    : "No fault sheets older than " + FAULT_CONFIG.RETENTION_DAYS + " days found.";
  SpreadsheetApp.getUi().alert("Cleanup Complete", msg, SpreadsheetApp.getUi().ButtonSet.OK);
}

// ============================================================================
// AUTHENTICATION & HELPERS
// ============================================================================

function getSheetCaseInsensitive(ss, targetName) {
  let sheet = ss.getSheetByName(targetName);
  if (!sheet) {
    const sheets = ss.getSheets();
    const targetLower = String(targetName || "").trim().toLowerCase();
    for (let i = 0; i < sheets.length; i++) {
      if (sheets[i].getName().trim().toLowerCase() === targetLower) {
        return sheets[i];
      }
    }
  }
  return sheet;
}

function checkFaultAppPassword(providedPassword) {
  const ss = getFaultSpreadsheet();
  const passSheet = getSheetCaseInsensitive(ss, "pass");
  if (!passSheet) {
    // If no "pass" sheet has been configured yet in VB fault code, allow requests cleanly
    return true;
  }
  const actualPassword = String(passSheet.getRange("A2").getValue() || "").trim();
  if (!actualPassword) return true;
  return String(providedPassword || "").trim() === actualPassword;
}

function getConfiguredLocos() {
  const ss = getFaultSpreadsheet();
  const cfgSheet = getSheetCaseInsensitive(ss, "Config");
  if (cfgSheet) {
    const vals = cfgSheet.getDataRange().getDisplayValues();
    const list = [];
    for (let r = 1; r < vals.length; r++) {
      const v = String(vals[r][0] || "").trim();
      if (v && list.indexOf(v) === -1) list.push(v);
    }
    if (list.length > 0) return list;
  }
  return FAULT_CONFIG.DEFAULT_LOCOS.slice();
}

function normalizeDateToDashAndSlash(dateInput) {
  const s = String(dateInput || "").trim();
  if (!s) {
    const now = new Date();
    return {
      dash: Utilities.formatDate(now, "Asia/Kolkata", "dd-MM-yyyy"),
      slash: Utilities.formatDate(now, "Asia/Kolkata", "dd/MM/yyyy")
    };
  }
  const ymd = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (ymd) {
    const d = String(ymd[3]).padStart(2, "0");
    const m = String(ymd[2]).padStart(2, "0");
    const y = ymd[1];
    return { dash: d + "-" + m + "-" + y, slash: d + "/" + m + "/" + y };
  }
  const dmy = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
  if (dmy) {
    const d = String(dmy[1]).padStart(2, "0");
    const m = String(dmy[2]).padStart(2, "0");
    const y = dmy[3];
    return { dash: d + "-" + m + "-" + y, slash: d + "/" + m + "/" + y };
  }
  const now = new Date();
  return {
    dash: Utilities.formatDate(now, "Asia/Kolkata", "dd-MM-yyyy"),
    slash: Utilities.formatDate(now, "Asia/Kolkata", "dd/MM/yyyy")
  };
}

// ============================================================================
// WEB APP API HANDLERS (doGet / doPost / doOptions)
// ============================================================================

function doGet(e) {
  try {
    const params = (e && e.parameter) ? e.parameter : {};
    if (!checkFaultAppPassword(params.password)) {
      return jsonOut({ status: "unauthorized", message: "Incorrect password" });
    }
    return routeFaultApiRequest(params);
  } catch (err) {
    return jsonOut({ status: "error", message: err && err.message ? err.message : String(err) });
  }
}

function doPost(e) {
  try {
    let request = {};
    try {
      request = JSON.parse(e.postData.contents || "{}");
    } catch (parseErr) {
      return jsonOut({ status: "error", message: "Invalid JSON body" });
    }
    if (!checkFaultAppPassword(request.password)) {
      return jsonOut({ status: "unauthorized", message: "Incorrect password" });
    }
    return routeFaultApiRequest(request);
  } catch (err) {
    return jsonOut({ status: "error", message: err && err.message ? err.message : String(err) });
  }
}

function doOptions(e) {
  return ContentService.createTextOutput("").setMimeType(ContentService.MimeType.JSON);
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function routeFaultApiRequest(params) {
  const action = String(params.action || "get_faults").trim();

  if (action === "list_available_sheets") {
    return jsonOut(listAvailableFaultSheets());
  }

  if (action === "get_coach_indications") {
    const ss = getFaultSpreadsheet();
    const locoNo = String(params.loco || params.locoNo || "").trim();
    const mapRes = readCoachIndicationMap(ss, locoNo, params.rake);
    return jsonOut({
      status: "success",
      rakeNo: mapRes.rakeNo,
      coachIndications: mapRes.byCoach,
      byRake: mapRes.byRake
    });
  }

  if (action === "sync_loconet_faults") {
    const locoNo = String(params.loco || params.locoNo || "235291").trim();
    const dt = normalizeDateToDashAndSlash(params.date);
    const syncInfo = syncLocoNetDateToSheet(locoNo, dt.dash, params.username, params.loconetPassword);
    const readRes = readFaultsFromSheet(Object.assign({}, params, { loco: locoNo, date: dt.dash }));
    readRes.syncInfo = syncInfo;
    return jsonOut(readRes);
  }

  if (action === "get_faults" || action === "get_loconet_faults") {
    const locoNo = String(params.loco || params.locoNo || "235291").trim();
    const dt = normalizeDateToDashAndSlash(params.date);
    const syncIfMissing = String(params.syncIfMissing || "").toLowerCase() === "true" || String(params.syncIfMissing || "") === "1";

    let res = readFaultsFromSheet(Object.assign({}, params, { loco: locoNo, date: dt.dash }));
    if (res.status === "not_found" && syncIfMissing) {
      const syncInfo = syncLocoNetDateToSheet(locoNo, dt.dash, params.username, params.loconetPassword);
      res = readFaultsFromSheet(Object.assign({}, params, { loco: locoNo, date: dt.dash }));
      res.syncInfo = syncInfo;
    }
    return jsonOut(res);
  }

  return jsonOut({ status: "error", message: "Unknown action: " + action });
}

// ============================================================================
// GOOGLE SHEET READERS & LISTERS (FAST PATH FOR APP)
// ============================================================================

function readCoachIndicationMap(ss, locoNo, rakeHint) {
  const result = { rakeNo: "", byCoach: {}, byRake: {} };
  const sheet = getSheetCaseInsensitive(ss, "coach indication");
  if (!sheet || sheet.getLastRow() <= 1) return result;

  const vals = sheet.getDataRange().getDisplayValues();
  const headers = vals[0].map(h => String(h || "").trim().toLowerCase());
  let idxRake = headers.findIndex(h => h.includes("rake"));
  let idxCoach = headers.findIndex(h => h.includes("coach"));
  let idxInd = headers.findIndex(h => h.includes("ind") || h.includes("pos"));
  if (idxRake === -1) idxRake = 0;
  if (idxCoach === -1) idxCoach = 1;
  if (idxInd === -1) idxInd = 2;

  const cleanLoco = String(locoNo || "").trim();
  const cleanRakeHint = String(rakeHint || "").trim().toUpperCase();
  let inferredRake = "";

  for (let i = 1; i < vals.length; i++) {
    const row = vals[i] || [];
    const rRake = String(row[idxRake] || "").trim().toUpperCase();
    const rCoach = String(row[idxCoach] || "").replace(/_x0000_/g, "").replace(/\u0000/g, "").trim();
    const rInd = String(row[idxInd] || "").trim().toUpperCase();
    if (!rCoach || !rInd) continue;

    if (!result.byCoach[rCoach]) result.byCoach[rCoach] = rInd;
    if (rRake) {
      if (!result.byRake[rRake]) result.byRake[rRake] = {};
      result.byRake[rRake][rCoach] = rInd;
      if (cleanLoco && rCoach === cleanLoco && !inferredRake) {
        inferredRake = rRake;
      }
    }
  }

  const activeRake = (cleanRakeHint && result.byRake[cleanRakeHint])
    ? cleanRakeHint
    : (inferredRake || "");
  result.rakeNo = activeRake;

  if (activeRake && result.byRake[activeRake]) {
    Object.keys(result.byRake[activeRake]).forEach(c => {
      result.byCoach[c] = result.byRake[activeRake][c];
    });
  }
  return result;
}

function listAvailableFaultSheets() {
  const ss = getFaultSpreadsheet();
  const sheets = ss.getSheets();
  const available = [];

  sheets.forEach(sh => {
    const name = sh.getName();
    const m = name.match(/^(\d+)_(\d{2}-\d{2}-\d{4})$/);
    if (m) {
      available.push({
        sheetName: name,
        locoNo: m[1],
        date: m[2],
        rowCount: Math.max(0, sh.getLastRow() - 1)
      });
    }
  });

  available.sort((a, b) => {
    const da = a.date.split("-").reverse().join("-");
    const db = b.date.split("-").reverse().join("-");
    return db.localeCompare(da);
  });

  return {
    status: "success",
    locos: getConfiguredLocos(),
    sheets: available
  };
}

function readFaultsFromSheet(params) {
  const startTime = Date.now();
  const locoNo = String(params.loco || params.locoNo || "235291").trim();
  const dt = normalizeDateToDashAndSlash(params.date);
  const targetSheetName = locoNo + "_" + dt.dash;

  const ss = getFaultSpreadsheet();
  const sheet = getSheetCaseInsensitive(ss, targetSheetName);
  const coachIndMap = readCoachIndicationMap(ss, locoNo, params.rake);

  if (!sheet) {
    return {
      status: "not_found",
      sheetName: targetSheetName,
      locoNo: locoNo,
      date: dt.dash,
      message: "No sheet named '" + targetSheetName + "' found in VB fault code yet."
    };
  }

  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow <= 1 || lastCol < 7) {
    return {
      status: "success",
      sheetName: sheet.getName(),
      coachIndications: coachIndMap.byCoach,
      meta: {
        sheetName: sheet.getName(),
        locoNo: locoNo,
        date: dt.dash,
        zone: FAULT_CONFIG.DEFAULT_ZONE,
        shed: "",
        totalRawFaults: 0,
        totalFilteredFaults: 0,
        uniqueFaults: 0,
        categoryCounts: { A: 0, B: 0, C: 0, D: 0 },
        coaches: [],
        modules: [],
        coachIndications: coachIndMap.byCoach,
        elapsedMs: Date.now() - startTime
      },
      summary: [],
      columns: ["timestamp", "faultCode", "faultDescription", "basicUnit", "category", "moduleName", "coachNo", "location", "coachType"],
      rows: []
    };
  }

  const displayData = sheet.getRange(1, 1, lastRow, Math.min(lastCol, 9)).getDisplayValues();
  const headers = displayData[0].map(h => String(h || "").trim().toLowerCase());

  const idxTs = headers.findIndex(h => h.includes("time")) !== -1 ? headers.findIndex(h => h.includes("time")) : 0;
  const idxCode = headers.findIndex(h => h.includes("code")) !== -1 ? headers.findIndex(h => h.includes("code")) : 1;
  const idxDesc = headers.findIndex(h => h.includes("desc")) !== -1 ? headers.findIndex(h => h.includes("desc")) : 2;
  const idxUnit = headers.findIndex(h => h.includes("unit")) !== -1 ? headers.findIndex(h => h.includes("unit")) : 3;
  const idxCat = headers.findIndex(h => h.includes("cat")) !== -1 ? headers.findIndex(h => h.includes("cat")) : 4;
  const idxMod = headers.findIndex(h => h.includes("mod")) !== -1 ? headers.findIndex(h => h.includes("mod")) : 5;
  const idxCoach = headers.findIndex(h => h.includes("coach") && !h.includes("type")) !== -1 ? headers.findIndex(h => h.includes("coach") && !h.includes("type")) : 6;
  const idxLoc = headers.findIndex(h => h.includes("loc")) !== -1 ? headers.findIndex(h => h.includes("loc")) : 7;
  const idxType = headers.findIndex(h => h.includes("type")) !== -1 ? headers.findIndex(h => h.includes("type")) : 8;

  const filterCat = String(params.category || "").trim().toUpperCase();
  const filterCoach = String(params.coach || "").trim().toLowerCase();
  const filterModule = String(params.module || "").trim().toLowerCase();
  const searchQuery = String(params.search || "").trim().toLowerCase();
  const hideRecovered = String(params.hideRecovered || "").toLowerCase() === "true" || String(params.hideRecovered || "") === "1";

  const mode = String(params.mode || "compact").toLowerCase();
  const page = Math.max(1, parseInt(params.page || "1", 10) || 1);
  const pageSize = Math.min(2000, Math.max(10, parseInt(params.pageSize || "100", 10) || 100));

  const filteredRows = [];
  const summaryMap = {};
  const catCounts = { A: 0, B: 0, C: 0, D: 0 };
  const coachesSet = {};
  const modulesSet = {};
  const totalRaw = displayData.length - 1;

  for (let i = 1; i < displayData.length; i++) {
    const r = displayData[i];
    const ts = String(r[idxTs] || "").trim();
    const code = String(r[idxCode] || "").trim();
    const desc = String(r[idxDesc] || "").trim();
    const unit = String(r[idxUnit] || "").trim();
    const cat = String(r[idxCat] || "").trim();
    const mod = String(r[idxMod] || "").trim();
    const coach = String(r[idxCoach] || "").replace(/_x0000_/g, "").replace(/\u0000/g, "").trim();
    const loc = String(r[idxLoc] || "").trim();
    const cType = String(r[idxType] || "").trim();

    if (!ts && !code && !desc) continue;

    if (filterCat && filterCat !== "ALL" && cat.toUpperCase() !== filterCat) continue;
    if (filterCoach && filterCoach !== "all" && coach.toLowerCase() !== filterCoach) continue;
    if (filterModule && filterModule !== "all" && mod.toLowerCase() !== filterModule) continue;
    if (hideRecovered && /recovered/i.test(desc)) continue;
    if (searchQuery) {
      const hay = (ts + " " + code + " " + desc + " " + unit + " " + mod + " " + coach + " " + loc).toLowerCase();
      if (hay.indexOf(searchQuery) === -1) continue;
    }

    filteredRows.push([ts, code, desc, unit, cat, mod, coach, loc, cType]);
    if (cat && catCounts[cat] !== undefined) catCounts[cat]++;
    else if (cat) catCounts[cat] = 1;
    if (coach) coachesSet[coach] = true;
    if (mod) modulesSet[mod] = true;

    const key = coach + "|" + unit + "|" + mod + "|" + code + "|" + desc;
    if (!summaryMap[key]) {
      summaryMap[key] = {
        coachNo: coach,
        coachIndication: coachIndMap.byCoach[coach] || "",
        coachType: cType,
        basicUnit: unit,
        category: cat,
        moduleName: mod,
        faultCode: code,
        faultDescription: desc,
        count: 0,
        firstTime: ts,
        lastTime: ts,
        locations: []
      };
    }
    const sObj = summaryMap[key];
    sObj.count++;
    sObj.firstTime = ts;
    if (loc && sObj.locations.length < 5 && sObj.locations.indexOf(loc) === -1) {
      sObj.locations.push(loc);
    }
  }

  const catWeight = { A: 1, B: 2, C: 3, D: 4 };
  const summary = Object.keys(summaryMap).map(k => summaryMap[k]).sort((a, b) => {
    const wa = catWeight[a.category] || 9;
    const wb = catWeight[b.category] || 9;
    if (wa !== wb) return wa - wb;
    if (b.count !== a.count) return b.count - a.count;
    return String(a.coachNo).localeCompare(String(b.coachNo));
  });

  // Read metadata from Sync Log if available
  let zoneVal = FAULT_CONFIG.DEFAULT_ZONE;
  let shedVal = "";
  let locoTypeVal = "T18";
  let lastSyncedAt = "";
  const logSheet = getSheetCaseInsensitive(ss, "Sync Log");
  if (logSheet && logSheet.getLastRow() > 1) {
    const logVals = logSheet.getDataRange().getDisplayValues();
    for (let lr = 1; lr < logVals.length; lr++) {
      if (String(logVals[lr][0] || "").trim().toLowerCase() === sheet.getName().toLowerCase()) {
        zoneVal = String(logVals[lr][3] || zoneVal).trim();
        shedVal = String(logVals[lr][4] || "").trim();
        locoTypeVal = String(logVals[lr][6] || locoTypeVal).trim();
        lastSyncedAt = String(logVals[lr][9] || "").trim();
        break;
      }
    }
  }

  const meta = {
    sheetName: sheet.getName(),
    locoNo: locoNo,
    date: dt.dash,
    zone: zoneVal,
    shed: shedVal,
    locoType: locoTypeVal,
    fromDate: dt.slash + " 00:00:00",
    toDate: dt.slash + " 23:59:59",
    lastSyncedAt: lastSyncedAt,
    totalRawFaults: totalRaw,
    totalFilteredFaults: filteredRows.length,
    uniqueFaults: summary.length,
    categoryCounts: catCounts,
    coaches: Object.keys(coachesSet).sort(),
    modules: Object.keys(modulesSet).sort(),
    coachIndications: coachIndMap.byCoach,
    elapsedMs: Date.now() - startTime
  };

  const resp = {
    status: "success",
    sheetName: sheet.getName(),
    coachIndications: coachIndMap.byCoach,
    meta: meta,
    summary: summary
  };

  if (mode === "compact") {
    resp.columns = ["timestamp", "faultCode", "faultDescription", "basicUnit", "category", "moduleName", "coachNo", "location", "coachType"];
    resp.rows = filteredRows;
  } else if (mode === "summary") {
    resp.faults = [];
  } else if (mode === "all") {
    resp.faults = filteredRows.map(f => ({
      timestamp: f[0], faultCode: f[1], faultDescription: f[2], basicUnit: f[3],
      category: f[4], moduleName: f[5], coachNo: f[6], location: f[7], coachType: f[8]
    }));
  } else {
    const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * pageSize;
    const slice = filteredRows.slice(startIdx, startIdx + pageSize);
    resp.pagination = { page: safePage, pageSize: pageSize, totalPages: totalPages, totalRecords: filteredRows.length };
    resp.faults = slice.map(f => ({
      timestamp: f[0], faultCode: f[1], faultDescription: f[2], basicUnit: f[3],
      category: f[4], moduleName: f[5], coachNo: f[6], location: f[7], coachType: f[8]
    }));
  }

  return resp;
}

// ============================================================================
// LOCONET SCRAPER & SHEET WRITER (FOR TRIGGER & ON-DEMAND SYNC)
// ============================================================================

function loconetEncryptPwd(pwd) {
  const SBOX = [
    0x63, 0x7c, 0x77, 0x7b, 0xf2, 0x6b, 0x6f, 0xc5, 0x30, 0x01, 0x67, 0x2b, 0xfe, 0xd7, 0xab, 0x76,
    0xca, 0x82, 0xc9, 0x7d, 0xfa, 0x59, 0x47, 0xf0, 0xad, 0xd4, 0xa2, 0xaf, 0x9c, 0xa4, 0x72, 0xc0,
    0xb7, 0xfd, 0x93, 0x26, 0x36, 0x3f, 0xf7, 0xcc, 0x34, 0xa5, 0xe5, 0xf1, 0x71, 0xd8, 0x31, 0x15,
    0x04, 0xc7, 0x23, 0xc3, 0x18, 0x96, 0x05, 0x9a, 0x07, 0x12, 0x80, 0xe2, 0xeb, 0x27, 0xb2, 0x75,
    0x09, 0x83, 0x2c, 0x1a, 0x1b, 0x6e, 0x5a, 0xa0, 0x52, 0x3b, 0xd6, 0xb3, 0x29, 0xe3, 0x2f, 0x84,
    0x53, 0xd1, 0x00, 0xed, 0x20, 0xfc, 0xb1, 0x5b, 0x6a, 0xcb, 0xbe, 0x39, 0x4a, 0x4c, 0x58, 0xcf,
    0xd0, 0xef, 0xaa, 0xfb, 0x43, 0x4d, 0x33, 0x85, 0x45, 0xf9, 0x02, 0x7f, 0x50, 0x3c, 0x9f, 0xa8,
    0x51, 0xa3, 0x40, 0x8f, 0x92, 0x9d, 0x38, 0xf5, 0xbc, 0xb6, 0xda, 0x21, 0x10, 0xff, 0xf3, 0xd2,
    0xcd, 0x0c, 0x13, 0xec, 0x5f, 0x97, 0x44, 0x17, 0xc4, 0xa7, 0x7e, 0x3d, 0x64, 0x5d, 0x19, 0x73,
    0x60, 0x81, 0x4f, 0xdc, 0x22, 0x2a, 0x90, 0x88, 0x46, 0xee, 0xb8, 0x14, 0xde, 0x5e, 0x0b, 0xdb,
    0xe0, 0x32, 0x3a, 0x0a, 0x49, 0x06, 0x24, 0x5c, 0xc2, 0xd3, 0xac, 0x62, 0x91, 0x95, 0xe4, 0x79,
    0xe7, 0xc8, 0x37, 0x6d, 0x8d, 0xd5, 0x4e, 0xa9, 0x6c, 0x56, 0xf4, 0xea, 0x65, 0x7a, 0xae, 0x08,
    0xba, 0x78, 0x25, 0x2e, 0x1c, 0xa6, 0xb4, 0xc6, 0xe8, 0xdd, 0x74, 0x1f, 0x4b, 0xbd, 0x8b, 0x8a,
    0x70, 0x3e, 0xb5, 0x66, 0x48, 0x03, 0xf6, 0x0e, 0x61, 0x35, 0x57, 0xb9, 0x86, 0xc1, 0x1d, 0x9e,
    0xe1, 0xf8, 0x98, 0x11, 0x69, 0xd9, 0x8e, 0x94, 0x9b, 0x1e, 0x87, 0xe9, 0xce, 0x55, 0x28, 0xdf,
    0x8c, 0xa1, 0x89, 0x0d, 0xbf, 0xe6, 0x42, 0x68, 0x41, 0x99, 0x2d, 0x0f, 0xb0, 0x54, 0xbb, 0x16
  ];
  const RCON = [0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80, 0x1b, 0x36];
  function toUtf8Bytes(str) {
    const out = [];
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return out;
  }
  function xtime(a) { return ((a << 1) ^ ((a & 0x80) ? 0x1b : 0)) & 0xff; }
  function expandKey(keyBytes) {
    const w = keyBytes.slice();
    for (let i = 4; i < 44; i++) {
      let t = w.slice((i - 1) * 4, i * 4);
      if (i % 4 === 0) {
        t = [SBOX[t[1]] ^ RCON[i / 4 - 1], SBOX[t[2]], SBOX[t[3]], SBOX[t[0]]];
      }
      for (let j = 0; j < 4; j++) w.push(w[(i - 4) * 4 + j] ^ t[j]);
    }
    return w;
  }
  function encryptBlock(block, rk) {
    const s = block.slice();
    function addRoundKey(round) {
      const off = round * 16;
      for (let i = 0; i < 16; i++) s[i] ^= rk[off + i];
    }
    addRoundKey(0);
    for (let r = 1; r <= 10; r++) {
      for (let i = 0; i < 16; i++) s[i] = SBOX[s[i]];
      let t = s[1]; s[1] = s[5]; s[5] = s[9]; s[9] = s[13]; s[13] = t;
      t = s[2]; s[2] = s[10]; s[10] = t; t = s[6]; s[6] = s[14]; s[14] = t;
      t = s[15]; s[15] = s[11]; s[11] = s[7]; s[7] = s[3]; s[3] = t;
      if (r < 10) {
        for (let c = 0; c < 4; c++) {
          const i = c * 4;
          const a0 = s[i], a1 = s[i + 1], a2 = s[i + 2], a3 = s[i + 3];
          const xr = a0 ^ a1 ^ a2 ^ a3;
          s[i] ^= xr ^ xtime(a0 ^ a1);
          s[i + 1] ^= xr ^ xtime(a1 ^ a2);
          s[i + 2] ^= xr ^ xtime(a2 ^ a3);
          s[i + 3] ^= xr ^ xtime(a3 ^ a0);
        }
      }
      addRoundKey(r);
    }
    return s;
  }
  const key = toUtf8Bytes("JSwuIy0=JSwuIy0=");
  const iv = toUtf8Bytes("8080808080808080");
  const rk = expandKey(key);
  const pt = toUtf8Bytes(String(pwd || ""));
  const padLen = 16 - (pt.length % 16);
  for (let i = 0; i < padLen; i++) pt.push(padLen);

  let prev = iv.slice();
  const out = [];
  for (let i = 0; i < pt.length; i += 16) {
    const blk = new Array(16);
    for (let j = 0; j < 16; j++) blk[j] = pt[i + j] ^ prev[j];
    const enc = encryptBlock(blk, rk);
    prev = enc;
    for (let j = 0; j < 16; j++) out.push(enc[j]);
  }
  return Utilities.base64Encode(out);
}

function loconetExtractCookies(headers, existingCookie) {
  const map = {};
  if (existingCookie) {
    String(existingCookie).split(";").forEach(pair => {
      const eq = pair.indexOf("=");
      if (eq > 0) map[pair.slice(0, eq).trim()] = pair.slice(eq + 1).trim();
    });
  }
  const raw = headers["Set-Cookie"] || headers["set-cookie"];
  const list = Array.isArray(raw) ? raw : (raw ? [raw] : []);
  list.forEach(c => {
    const first = String(c).split(";")[0];
    const eq = first.indexOf("=");
    if (eq > 0) map[first.slice(0, eq).trim()] = first.slice(eq + 1).trim();
  });
  return Object.keys(map).map(k => k + "=" + map[k]).join("; ");
}

function loconetResolveUrl(location, fallbackBase) {
  if (!location) return fallbackBase;
  if (/^https?:\/\//i.test(location)) return location;
  if (location.startsWith("/")) return "https://loconet.in" + location;
  return fallbackBase.replace(/\/[^\/]*$/, "/") + location;
}

function loconetExtractFormFields(html) {
  const f = {};
  const inputMatches = html.match(/<input\b[^>]*>/gi) || [];
  for (let i = 0; i < inputMatches.length; i++) {
    const tag = inputMatches[i];
    const typeMatch = tag.match(/type=["']([^"']+)["']/i);
    const type = (typeMatch ? typeMatch[1] : "text").toLowerCase();
    const nameMatch = tag.match(/name=["']([^"']+)["']/i);
    if (!nameMatch) continue;
    const name = nameMatch[1];
    const valMatch = tag.match(/value=["']([^"']*)["']/i);
    const val = valMatch ? valMatch[1] : "";
    if (type === "hidden" || type === "text") {
      f[name] = val;
    } else if (type === "radio" && /checked/i.test(tag)) {
      f[name] = val;
    }
  }
  const selectMatches = html.match(/<select\b[^>]*name=["']([^"']+)["'][^>]*>[\s\S]*?<\/select>/gi) || [];
  for (let i = 0; i < selectMatches.length; i++) {
    const sBlock = selectMatches[i];
    const sName = (sBlock.match(/name=["']([^"']+)["']/i) || [])[1];
    if (!sName) continue;
    const selOpt = sBlock.match(/<option[^>]*selected[^>]*value=["']([^"']*)["']/i);
    if (selOpt) f[sName] = selOpt[1];
  }
  return f;
}

function loconetBuildUrlEncoded(obj) {
  return Object.keys(obj).map(k => encodeURIComponent(k) + "=" + encodeURIComponent(obj[k] !== undefined && obj[k] !== null ? String(obj[k]) : "")).join("&");
}

function loconetDecodeXmlEntities(str) {
  if (!str) return "";
  return String(str)
    .replace(/_x0000_/g, "")
    .replace(/\u0000/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function loconetParseSharedStrings(xml) {
  const arr = [];
  if (!xml) return arr;
  let pos = 0;
  while (true) {
    const start = xml.indexOf("<si", pos);
    if (start === -1) break;
    const tagEnd = xml.indexOf(">", start);
    if (tagEnd === -1) break;
    const end = xml.indexOf("</si>", tagEnd);
    if (end === -1) break;
    const inner = xml.substring(tagEnd + 1, end);
    let txt = "";
    let tPos = 0;
    while (true) {
      const ts = inner.indexOf("<t", tPos);
      if (ts === -1) break;
      const te = inner.indexOf(">", ts);
      if (te === -1) break;
      if (inner.charCodeAt(te - 1) === 47) {
        tPos = te + 1;
        continue;
      }
      const tc = inner.indexOf("</t>", te);
      if (tc === -1) break;
      txt += inner.substring(te + 1, tc);
      tPos = tc + 4;
    }
    arr.push(loconetDecodeXmlEntities(txt));
    pos = end + 5;
  }
  return arr;
}

function loconetColRefToIdx(cellRef) {
  let col = 0;
  for (let i = 0; i < cellRef.length; i++) {
    const ch = cellRef.charCodeAt(i);
    if (ch >= 65 && ch <= 90) col = col * 26 + (ch - 64);
    else break;
  }
  return col - 1;
}

function loconetParseSheetRows(sheetXml, sharedStrings) {
  const rows = [];
  let pos = 0;
  while (true) {
    const rs = sheetXml.indexOf("<row ", pos);
    if (rs === -1) break;
    const rTagEnd = sheetXml.indexOf(">", rs);
    if (rTagEnd === -1) break;
    const re = sheetXml.indexOf("</row>", rTagEnd);
    if (re === -1) break;
    const rowBody = sheetXml.substring(rTagEnd + 1, re);

    const rowArr = [];
    let cPos = 0;
    while (true) {
      const cs = rowBody.indexOf("<c ", cPos);
      if (cs === -1) break;
      const cTagEnd = rowBody.indexOf(">", cs);
      if (cTagEnd === -1) break;
      const cTag = rowBody.substring(cs, cTagEnd + 1);
      const isSelfClosing = rowBody.charCodeAt(cTagEnd - 1) === 47;
      let cEnd = cTagEnd + 1;
      let val = "";
      if (!isSelfClosing) {
        const cc = rowBody.indexOf("</c>", cTagEnd);
        if (cc === -1) break;
        const cInner = rowBody.substring(cTagEnd + 1, cc);
        cEnd = cc + 4;

        const rMatch = cTag.match(/\br="([A-Z]+)\d+"/);
        const colIdx = rMatch ? loconetColRefToIdx(rMatch[1]) : rowArr.length;
        const tMatch = cTag.match(/\bt="([^"]+)"/);
        const cellType = tMatch ? tMatch[1] : "";

        if (cellType === "inlineStr") {
          const ts = cInner.indexOf("<t");
          const te = ts !== -1 ? cInner.indexOf(">", ts) : -1;
          const tc = te !== -1 ? cInner.indexOf("</t>", te) : -1;
          if (tc !== -1) val = loconetDecodeXmlEntities(cInner.substring(te + 1, tc));
        } else {
          const vs = cInner.indexOf("<v>");
          const ve = vs !== -1 ? cInner.indexOf("</v>", vs) : -1;
          if (ve !== -1) {
            const rawV = cInner.substring(vs + 3, ve);
            if (cellType === "s") {
              const sIdx = parseInt(rawV, 10);
              val = (!isNaN(sIdx) && sIdx < sharedStrings.length) ? sharedStrings[sIdx] : rawV;
            } else {
              val = loconetDecodeXmlEntities(rawV);
            }
          }
        }
        rowArr[colIdx] = val;
      }
      cPos = cEnd;
    }
    rows.push(rowArr);
    pos = re + 6;
  }
  return rows;
}

function loconetCreateSession(locoNo, username, loconetPassword) {
  const r0 = UrlFetchApp.fetch("https://loconet.in/", {
    method: "get",
    followRedirects: false,
    muteHttpExceptions: true
  });
  const loc0 = r0.getHeaders()["Location"] || r0.getHeaders()["location"] || "";
  const signInUrl = loconetResolveUrl(loc0, "https://loconet.in/SignIn.aspx");
  const baseSessionUrl = signInUrl.replace(/SignIn\.aspx.*$/i, "");
  let cookie = loconetExtractCookies(r0.getAllHeaders(), "");

  const r1 = UrlFetchApp.fetch(signInUrl, {
    method: "get",
    headers: cookie ? { Cookie: cookie } : {},
    followRedirects: false,
    muteHttpExceptions: true
  });
  cookie = loconetExtractCookies(r1.getAllHeaders(), cookie);
  const signInFields = loconetExtractFormFields(r1.getContentText());

  signInFields["txtlogin"] = username;
  signInFields["txtpwd"] = loconetEncryptPwd(loconetPassword);
  signInFields["btnSubmit"] = "Log In";

  const r2 = UrlFetchApp.fetch(signInUrl, {
    method: "post",
    contentType: "application/x-www-form-urlencoded",
    payload: loconetBuildUrlEncoded(signInFields),
    headers: Object.assign({ Referer: signInUrl }, cookie ? { Cookie: cookie } : {}),
    followRedirects: false,
    muteHttpExceptions: true
  });
  cookie = loconetExtractCookies(r2.getAllHeaders(), cookie);
  const code2 = r2.getResponseCode();
  const loc2 = r2.getHeaders()["Location"] || r2.getHeaders()["location"] || "";
  if (code2 !== 302 || /SignIn\.aspx/i.test(loc2)) {
    const html2 = r2.getContentText();
    const errMatch = html2.match(/id="lblMessage"[^>]*>([\s\S]*?)<\/span>/i);
    throw new Error("LocoNet login failed: " + (errMatch ? errMatch[1].replace(/<[^>]+>/g, "").trim() : "Invalid credentials or session rejected"));
  }

  // Open Loc_Summary.aspx?Loco_ID=<locoNo> (activates Zone ER / Shed JHEEL / Loco in ASP.NET session)
  const sumUrl = baseSessionUrl + "Loc_Summary.aspx?Loco_ID=" + encodeURIComponent(locoNo);
  const rSum = UrlFetchApp.fetch(sumUrl, {
    method: "get",
    headers: cookie ? { Cookie: cookie } : {},
    followRedirects: false,
    muteHttpExceptions: true
  });
  cookie = loconetExtractCookies(rSum.getAllHeaders(), cookie);
  if (rSum.getResponseCode() === 302 && /SignIn|SessionExpire/i.test(rSum.getHeaders()["Location"] || "")) {
    throw new Error("LocoNet session expired immediately after login.");
  }

  return {
    baseSessionUrl: baseSessionUrl,
    cookie: cookie,
    locoNo: String(locoNo),
    createdAt: Date.now()
  };
}

/**
 * Downloads all faults for (locoNo, date) from https://loconet.in/ and writes them
 * into the sheet tab "<locoNo>_<dd-MM-yyyy>" (e.g. "235291_08-12-2026").
 */
function syncLocoNetDateToSheet(locoNo, dateInput, optUsername, optPassword) {
  const startTime = Date.now();
  const cleanLoco = String(locoNo || "235291").trim();
  const dt = normalizeDateToDashAndSlash(dateInput);
  const targetSheetName = cleanLoco + "_" + dt.dash;
  const username = String(optUsername || FAULT_CONFIG.LOCONET_USERNAME).trim();
  const loconetPassword = String(optPassword || FAULT_CONFIG.LOCONET_PASSWORD).trim();

  const sessionPropKey = "loconet_session_v1_" + cleanLoco;
  const props = PropertiesService.getScriptProperties();
  let session = null;
  try {
    const cachedStr = props.getProperty(sessionPropKey);
    if (cachedStr) {
      const parsed = JSON.parse(cachedStr);
      if (parsed && parsed.cookie && parsed.baseSessionUrl && parsed.locoNo === cleanLoco && (Date.now() - (parsed.createdAt || 0)) < 12 * 60 * 1000) {
        session = parsed;
      }
    }
  } catch (e) { }

  let faultUrl = "";
  let rFault = null;
  if (session) {
    faultUrl = session.baseSessionUrl + "FaultsPage.aspx?Rep=2012";
    rFault = UrlFetchApp.fetch(faultUrl, {
      method: "get",
      headers: session.cookie ? { Cookie: session.cookie } : {},
      followRedirects: false,
      muteHttpExceptions: true
    });
    const locCheck = rFault.getHeaders()["Location"] || rFault.getHeaders()["location"] || "";
    if (rFault.getResponseCode() !== 200 || /SignIn|SessionExpire/i.test(locCheck) || !/PagingFooter/i.test(rFault.getContentText())) {
      session = null;
    }
  }

  if (!session) {
    session = loconetCreateSession(cleanLoco, username, loconetPassword);
    try {
      props.setProperty(sessionPropKey, JSON.stringify(session));
    } catch (e) { }
    faultUrl = session.baseSessionUrl + "FaultsPage.aspx?Rep=2012";
    rFault = UrlFetchApp.fetch(faultUrl, {
      method: "get",
      headers: session.cookie ? { Cookie: session.cookie } : {},
      followRedirects: false,
      muteHttpExceptions: true
    });
    session.cookie = loconetExtractCookies(rFault.getAllHeaders(), session.cookie);
  }

  let htmlActive = rFault.getContentText();
  if (!/PagingFooter/i.test(htmlActive)) {
    throw new Error("Could not open FaultsPage.aspx on LocoNet.");
  }

  // First update the main "As On Date" (ctl00$LocoSrch$txtToDate) if it differs from requested date,
  // otherwise LocoNet rejects older dates with: "Selected Dates should be in between Main Dates".
  const initialFields = loconetExtractFormFields(htmlActive);
  const currentMainDate = String(initialFields["ctl00$LocoSrch$txtToDate"] || "").trim();
  if (currentMainDate.indexOf(dt.slash) !== 0) {
    const fGo = Object.assign({}, initialFields);
    fGo["__EVENTTARGET"] = "";
    fGo["__EVENTARGUMENT"] = "";
    fGo["ctl00$LocoSrch$txtToDate"] = dt.slash;
    fGo["ctl00$LocoSrch$btnGo"] = "Go";

    let rGo = UrlFetchApp.fetch(faultUrl, {
      method: "post",
      contentType: "application/x-www-form-urlencoded",
      payload: loconetBuildUrlEncoded(fGo),
      headers: Object.assign({ Referer: faultUrl }, session.cookie ? { Cookie: session.cookie } : {}),
      followRedirects: false,
      muteHttpExceptions: true
    });
    session.cookie = loconetExtractCookies(rGo.getAllHeaders(), session.cookie);
    if (rGo.getResponseCode() === 302) {
      const locGo = rGo.getHeaders()["Location"] || rGo.getHeaders()["location"] || "";
      const nextUrl = loconetResolveUrl(locGo, faultUrl);
      rGo = UrlFetchApp.fetch(nextUrl, {
        method: "get",
        headers: session.cookie ? { Cookie: session.cookie } : {},
        followRedirects: false,
        muteHttpExceptions: true
      });
      session.cookie = loconetExtractCookies(rGo.getAllHeaders(), session.cookie);
    }
    htmlActive = rGo.getContentText();
    if (!/PagingFooter/i.test(htmlActive)) {
      throw new Error("Could not apply As On Date (" + dt.slash + ") on LocoNet.");
    }
  }

  // Activate Date/Time range radio in Download To Excel dialog
  const fRdb = loconetExtractFormFields(htmlActive);
  fRdb["__EVENTTARGET"] = "ctl00$Contentplaceholder1$PagingFooter$rdbstartdate";
  fRdb["__EVENTARGUMENT"] = "";
  delete fRdb["ctl00$Contentplaceholder1$PagingFooter$rdbsel"];
  fRdb["ctl00$Contentplaceholder1$PagingFooter$rdbstartdate"] = "rdbstartdate";

  const rRdb = UrlFetchApp.fetch(faultUrl, {
    method: "post",
    contentType: "application/x-www-form-urlencoded",
    payload: loconetBuildUrlEncoded(fRdb),
    headers: Object.assign({ Referer: faultUrl }, session.cookie ? { Cookie: session.cookie } : {}),
    followRedirects: false,
    muteHttpExceptions: true
  });
  session.cookie = loconetExtractCookies(rRdb.getAllHeaders(), session.cookie);

  // Download full day Excel ZIP (00:00:00 to 23:59:59, up to 40,000 records per file)
  const fDl = loconetExtractFormFields(rRdb.getContentText());
  fDl["__EVENTTARGET"] = "";
  fDl["__EVENTARGUMENT"] = "";
  fDl["ctl00$Contentplaceholder1$PagingFooter$txtFromDate"] = dt.slash;
  fDl["ctl00$Contentplaceholder1$PagingFooter$txtFromTime"] = "00:00:00";
  fDl["ctl00$Contentplaceholder1$PagingFooter$txtToDate"] = dt.slash;
  fDl["ctl00$Contentplaceholder1$PagingFooter$txtToTime"] = "23:59:59";
  fDl["ctl00$Contentplaceholder1$PagingFooter$ddlRecordsForFile"] = "40000";
  fDl["ctl00$Contentplaceholder1$PagingFooter$btnDwnld"] = "Download";

  const rDl = UrlFetchApp.fetch(faultUrl, {
    method: "post",
    contentType: "application/x-www-form-urlencoded",
    payload: loconetBuildUrlEncoded(fDl),
    headers: Object.assign({ Referer: faultUrl }, session.cookie ? { Cookie: session.cookie } : {}),
    followRedirects: false,
    muteHttpExceptions: true
  });

  const dlHeaders = rDl.getHeaders();
  const dlContentType = String(dlHeaders["Content-Type"] || dlHeaders["content-type"] || "");

  const faultRows = [];
  const metaInfo = {
    zone: FAULT_CONFIG.DEFAULT_ZONE,
    shed: "",
    product: "",
    locoType: "T18",
    locoNo: cleanLoco
  };

  if (dlContentType.toLowerCase().includes("text/html")) {
    const htmlErr = rDl.getContentText();
    const alertMatch = htmlErr.match(/alert\s*\(\s*['"]([^'"]+)['"]\s*\)/i);
    if (alertMatch && !/no\s*(record|data|fault)/i.test(alertMatch[1])) {
      throw new Error("LocoNet download rejected for " + dt.slash + ": " + alertMatch[1]);
    }
  } else {
    const outerBlob = rDl.getBlob().setContentType("application/zip");
    const outerEntries = Utilities.unzip(outerBlob);
    for (let eIdx = 0; eIdx < outerEntries.length; eIdx++) {
      const entryBlob = outerEntries[eIdx];
      if (!/\.xlsx$/i.test(entryBlob.getName())) continue;
      entryBlob.setContentType("application/zip");
      const xlsxEntries = Utilities.unzip(entryBlob);

      let ssXml = "";
      const sheetXmls = [];
      for (let xIdx = 0; xIdx < xlsxEntries.length; xIdx++) {
        const xBlob = xlsxEntries[xIdx];
        const xName = xBlob.getName();
        if (xName === "xl/sharedStrings.xml") {
          ssXml = xBlob.getDataAsString("UTF-8");
        } else if (/^xl\/worksheets\/sheet\d+\.xml$/i.test(xName)) {
          sheetXmls.push({ name: xName, xml: xBlob.getDataAsString("UTF-8") });
        }
      }

      const sharedStrings = loconetParseSharedStrings(ssXml);
      sheetXmls.sort((a, b) => a.name.localeCompare(b.name));

      for (let sIdx = 0; sIdx < sheetXmls.length; sIdx++) {
        const parsedRows = loconetParseSheetRows(sheetXmls[sIdx].xml, sharedStrings);
        let headerRowIdx = -1;
        for (let r = 0; r < Math.min(10, parsedRows.length); r++) {
          const rRow = parsedRows[r] || [];
          const firstCell = String(rRow[0] || "").trim().toLowerCase();
          if (firstCell.includes("zone:") && rRow.length >= 10) {
            metaInfo.zone = String(rRow[1] || FAULT_CONFIG.DEFAULT_ZONE).trim();
            metaInfo.shed = String(rRow[3] || "").trim();
            metaInfo.product = String(rRow[5] || "").trim();
            metaInfo.locoType = String(rRow[7] || "T18").trim();
            metaInfo.locoNo = String(rRow[9] || cleanLoco).trim();
          }
          if (firstCell.includes("logged_timestamp") || firstCell.includes("timestamp")) {
            headerRowIdx = r;
            break;
          }
        }

        if (headerRowIdx !== -1) {
          for (let r = headerRowIdx + 1; r < parsedRows.length; r++) {
            const row = parsedRows[r];
            if (!row || row.length < 7) continue;
            const ts = String(row[0] || "").trim();
            if (!ts) continue;
            faultRows.push([
              ts,
              String(row[1] || "").trim(),
              String(row[2] || "").trim(),
              String(row[3] || "").trim(),
              String(row[4] || "").trim(),
              String(row[5] || "").trim(),
              String(row[6] || "").trim(),
              String(row[7] || "").trim(),
              String(row[8] || "").trim()
            ]);
          }
        }
      }
    }
  }

  // Write to Google Sheet "<locoNo>_<dd-MM-yyyy>" cleanly in batches
  const ss = getFaultSpreadsheet();
  let targetSheet = getSheetCaseInsensitive(ss, targetSheetName);
  if (!targetSheet) {
    targetSheet = ss.insertSheet(targetSheetName);
  } else {
    targetSheet.clearContents();
  }

  const sheetHeaders = [
    "Logged_TimeStamp", "Fault_Code", "Fault_Description",
    "Basic Unit", "Category", "Module Name", "Coach Number", "Location", "Coach Type"
  ];
  targetSheet.getRange(1, 1, 1, sheetHeaders.length).setValues([sheetHeaders]).setFontWeight("bold");
  targetSheet.setFrozenRows(1);

  if (faultRows.length > 0) {
    const batchSize = FAULT_CONFIG.BATCH_WRITE_SIZE || 5000;
    for (let start = 0; start < faultRows.length; start += batchSize) {
      const chunk = faultRows.slice(start, start + batchSize);
      const startRowNum = 2 + start;
      // Format timestamp & fault code as plain text cleanly
      const range = targetSheet.getRange(startRowNum, 1, chunk.length, sheetHeaders.length);
      range.setNumberFormat("@");
      range.setValues(chunk);
    }
  }

  // Count unique fault groups for Sync Log
  const uniqSet = {};
  faultRows.forEach(f => {
    uniqSet[f[6] + "|" + f[3] + "|" + f[5] + "|" + f[1] + "|" + f[2]] = true;
  });
  const uniqueCount = Object.keys(uniqSet).length;
  const syncTimestamp = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss");

  // Update "Sync Log" tab
  let logSheet = getSheetCaseInsensitive(ss, "Sync Log");
  if (!logSheet) {
    logSheet = ss.insertSheet("Sync Log");
    logSheet.appendRow(["Sheet Name", "Loco No", "Fault Date", "Zone", "Shed", "Product", "LocoType", "Total Faults", "Unique Groups", "Last Synced At"]);
    logSheet.getRange(1, 1, 1, 10).setFontWeight("bold");
  }
  const logData = logSheet.getDataRange().getDisplayValues();
  let logRowIdx = -1;
  for (let i = 1; i < logData.length; i++) {
    if (String(logData[i][0] || "").trim().toLowerCase() === targetSheetName.toLowerCase()) {
      logRowIdx = i + 1;
      break;
    }
  }
  const logRow = [
    targetSheetName, cleanLoco, dt.dash, metaInfo.zone, metaInfo.shed,
    metaInfo.product, metaInfo.locoType, faultRows.length, uniqueCount, syncTimestamp
  ];
  if (logRowIdx !== -1) {
    logSheet.getRange(logRowIdx, 1, 1, logRow.length).setValues([logRow]);
  } else {
    logSheet.appendRow(logRow);
  }
  SpreadsheetApp.flush();

  return {
    status: "success",
    sheetName: targetSheetName,
    locoNo: cleanLoco,
    date: dt.dash,
    totalFaults: faultRows.length,
    uniqueFaults: uniqueCount,
    elapsedMs: Date.now() - startTime
  };
}
