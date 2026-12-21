// Run this function ONCE inside the Apps Script editor to authorize Google Drive access
function authorizeDriveAccess() {
  const folder = DriveApp.getFolderById("12Sm9fR3NZ1D61RtqSidMoFPhyn0HT7PH");
  Logger.log("Drive access authorized! Root folder: " + folder.getName());
}

function checkPassword(providedPassword) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const passSheet = getSheetCaseInsensitive(ss, "pass");
  if (!passSheet) return false;

  const actualPassword = passSheet.getRange("A2").getValue();
  return String(providedPassword).trim() === String(actualPassword).trim();
}

function checkSettingsPassword(providedPassword) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const passSheet = getSheetCaseInsensitive(ss, "pass");
  if (!passSheet) return false;

  const actualPassword = passSheet.getRange("A3").getValue();
  return String(providedPassword).trim() === String(actualPassword).trim();
}

function checkAmcPassword(providedPassword) {
  const provided = String(providedPassword || "").trim();
  if (!provided) return false;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const passSheet = getSheetCaseInsensitive(ss, "pass");
  let expected = "1111";
  if (passSheet) {
    const a4Val = String(passSheet.getRange("A4").getValue() || "").trim();
    if (a4Val) expected = a4Val;
  }
  return provided === expected;
}

function checkBeforeAfterLoginPassword(providedPassword) {
  const provided = String(providedPassword || "").trim();
  if (!provided) return false;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const passSheet = getSheetCaseInsensitive(ss, "pass");
  let expected = "2222";
  if (passSheet) {
    const a5Val = String(passSheet.getRange("A5").getValue() || "").trim();
    if (a5Val) expected = a5Val;
  }
  return provided === expected;
}

function normalizeAmcRakeKey(val) {
  const s = String(val || "").trim().toUpperCase().replace(/\s+/g, "");
  if (s === "RAKE21" || s === "21" || s === "IC2021") return "IC2021";
  if (s === "RAKE15" || s === "15" || s === "IC2015") return "IC2015";
  return s;
}

function getSheetCaseInsensitive(ss, targetName) {
  let sheet = ss.getSheetByName(targetName);
  if (!sheet) {
    const sheets = ss.getSheets();
    for (let i = 0; i < sheets.length; i++) {
      if (sheets[i].getName().trim().toLowerCase() === String(targetName).trim().toLowerCase()) {
        return sheets[i];
      }
    }
  }
  return sheet;
}

// Convert any date value/string to DD-MM-YYYY format reliably without timezone distortion
function formatDateCell(val, ss) {
  if (!val) return "";
  if (val instanceof Date) {
    try {
      const tz = (ss && typeof ss.getSpreadsheetTimeZone === 'function') ? ss.getSpreadsheetTimeZone() : "Asia/Kolkata";
      return Utilities.formatDate(val, tz, "dd-MM-yyyy");
    } catch (e) {
      const y = val.getFullYear();
      const m = String(val.getMonth() + 1).padStart(2, '0');
      const d = String(val.getDate()).padStart(2, '0');
      return `${d}-${m}-${y}`;
    }
  }
  const s = String(val).trim();
  // YYYY-MM-DD -> DD-MM-YYYY
  const ymd = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (ymd) {
    return `${String(ymd[3]).padStart(2, '0')}-${String(ymd[2]).padStart(2, '0')}-${ymd[1]}`;
  }
  // DD-MM-YYYY
  const dmy = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
  if (dmy) {
    return `${String(dmy[1]).padStart(2, '0')}-${String(dmy[2]).padStart(2, '0')}-${dmy[3]}`;
  }
  return s;
}

// Convert any time value/string to HH:MM format
function formatTimeCell(val) {
  if (!val) return "";
  if (val instanceof Date) {
    return Utilities.formatDate(val, Session.getScriptTimeZone(), "HH:mm");
  }
  return String(val || "").trim();
}

function doGet(e) {
  // =========================================================================
  // 0. VERIFY SETTINGS PASSWORD: Check against cell A3 in "pass" sheet
  // =========================================================================
  if (e && e.parameter && e.parameter.action === "verify_settings_password") {
    const settingsPass = e.parameter.settings_password || e.parameter.password || "";
    if (checkSettingsPassword(settingsPass)) {
      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        message: "Settings password verified"
      })).setMimeType(ContentService.MimeType.JSON);
    } else {
      return ContentService.createTextOutput(JSON.stringify({
        status: "unauthorized",
        message: "Incorrect Settings password"
      })).setMimeType(ContentService.MimeType.JSON);
    }
  }

  // =========================================================================
  // DRIVE: LIST FOLDER CONTENTS (no password needed — access via Drive sharing)
  // =========================================================================
  if (e && e.parameter && e.parameter.action === "list_drive_folder") {
    try {
      const folderId = e.parameter.folderId;
      if (!folderId) {
        return ContentService.createTextOutput(JSON.stringify({
          status: "error", message: "folderId parameter required"
        })).setMimeType(ContentService.MimeType.JSON);
      }
      const folder = DriveApp.getFolderById(folderId);
      const result = {
        status: "success",
        id: folderId,
        name: folder.getName(),
        folders: [],
        files: []
      };
      const subFolders = folder.getFolders();
      while (subFolders.hasNext()) {
        const f = subFolders.next();
        result.folders.push({ id: f.getId(), name: f.getName() });
      }
      const files = folder.getFiles();
      while (files.hasNext()) {
        const f = files.next();
        const mime = f.getMimeType();
        // Only include viewable files (PDFs + Google Docs/Slides/etc.)
        result.files.push({
          id: f.getId(),
          name: f.getName(),
          mimeType: mime
        });
      }
      result.folders.sort(function (a, b) { return a.name.localeCompare(b.name); });
      result.files.sort(function (a, b) { return a.name.localeCompare(b.name); });
      return ContentService.createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
    } catch (err) {
      return ContentService.createTextOutput(JSON.stringify({
        status: "error", message: err.toString()
      })).setMimeType(ContentService.MimeType.JSON);
    }
  }

  // =========================================================================
  // DRIVE: SEARCH FILES RECURSIVELY WITHIN ROOT FOLDER
  // =========================================================================
  if (e && e.parameter && e.parameter.action === "search_drive") {
    try {
      const rootId = e.parameter.folderId;
      const query = (e.parameter.query || "").toLowerCase().trim();
      if (!rootId || !query) {
        return ContentService.createTextOutput(JSON.stringify({
          status: "error", message: "folderId and query required"
        })).setMimeType(ContentService.MimeType.JSON);
      }
      const results = [];
      function searchFolder(folderId, path) {
        var folder = DriveApp.getFolderById(folderId);
        // Search files
        var files = folder.getFiles();
        while (files.hasNext()) {
          var f = files.next();
          if (f.getName().toLowerCase().indexOf(query) !== -1) {
            results.push({
              id: f.getId(),
              name: f.getName(),
              mimeType: f.getMimeType(),
              path: path
            });
          }
        }
        // Recurse into subfolders
        var subs = folder.getFolders();
        while (subs.hasNext()) {
          var sub = subs.next();
          searchFolder(sub.getId(), path + " › " + sub.getName());
        }
      }
      var root = DriveApp.getFolderById(rootId);
      searchFolder(rootId, root.getName());
      results.sort(function (a, b) { return a.name.localeCompare(b.name); });
      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        query: query,
        results: results
      })).setMimeType(ContentService.MimeType.JSON);
    } catch (err) {
      return ContentService.createTextOutput(JSON.stringify({
        status: "error", message: err.toString()
      })).setMimeType(ContentService.MimeType.JSON);
    }
  }

  // =========================================================================
  // DRIVE: FETCH PDF BYTES (BASE64) FOR INLINE PDF.JS VIEWER & TEXT SEARCH
  // =========================================================================
  if (e && e.parameter && e.parameter.action === "get_drive_file") {
    try {
      const fileId = e.parameter.fileId;
      if (!fileId) {
        return ContentService.createTextOutput(JSON.stringify({
          status: "error", message: "fileId parameter required"
        })).setMimeType(ContentService.MimeType.JSON);
      }
      const file = DriveApp.getFileById(fileId);
      const size = file.getSize();
      const maxSize = 20 * 1024 * 1024; // 20 MB safety threshold for Apps Script response
      if (size > maxSize) {
        return ContentService.createTextOutput(JSON.stringify({
          status: "too_large",
          size: size,
          message: "File exceeds 20 MB threshold; use preview fallback."
        })).setMimeType(ContentService.MimeType.JSON);
      }
      const bytes = file.getBlob().getBytes();
      const base64 = Utilities.base64Encode(bytes);
      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        name: file.getName(),
        mimeType: file.getMimeType(),
        size: size,
        data: base64
      })).setMimeType(ContentService.MimeType.JSON);
    } catch (err) {
      return ContentService.createTextOutput(JSON.stringify({
        status: "error", message: err.toString()
      })).setMimeType(ContentService.MimeType.JSON);
    }
  }

  // =========================================================================
  // 1. GET DROPDOWN DATA: Reads columns from "drop down data" sheet (Public read)
  // =========================================================================
  if (e && e.parameter && e.parameter.action === "get_dropdown_data") {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = getSheetCaseInsensitive(ss, "drop down data");

    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify({
        status: "error",
        message: "Sheet 'drop down data' not found"
      })).setMimeType(ContentService.MimeType.JSON);
    }

    const data = sheet.getDataRange().getValues();
    if (data.length <= 1) {
      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        trainNos: [],
        rakeNos: [],
        mainCategories: [],
        subCategories: []
      })).setMimeType(ContentService.MimeType.JSON);
    }

    const headers = data[0].map(h => String(h || "").trim().toLowerCase());

    // Find column indexes
    let trainCol = headers.findIndex(h => h.includes("train"));
    let rakeCol = headers.findIndex(h => h.includes("rake"));
    let mainCatCol = headers.findIndex(h => h.includes("rm") || h.includes("main"));
    let subCatCol = headers.findIndex(h => h.includes("sub"));
    let defectCatCol = headers.findIndex(h => h.includes("defect"));
    let detentionCatCol = headers.findIndex(h => h.includes("detention"));
    let staffTokenCol = headers.findIndex(h => h.includes("token") || h.includes("staff"));

    if (trainCol === -1) trainCol = 0;
    if (rakeCol === -1) rakeCol = 1;
    if (mainCatCol === -1) mainCatCol = 2;
    if (subCatCol === -1) subCatCol = 3;
    if (defectCatCol === -1) defectCatCol = 4;
    if (detentionCatCol === -1) detentionCatCol = 5;

    const trainNos = [];
    const rakeNos = [];
    const mainCategories = [];
    const subCategories = [];
    const defectCategories = [];
    const detentionCategories = [];
    const staffTokens = [];

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (trainCol < row.length) {
        const val = String(row[trainCol] || "").trim();
        if (val && !trainNos.includes(val)) trainNos.push(val);
      }
      if (rakeCol < row.length) {
        const val = String(row[rakeCol] || "").trim();
        if (val && !rakeNos.includes(val)) rakeNos.push(val);
      }
      if (mainCatCol < row.length) {
        const val = String(row[mainCatCol] || "").trim();
        if (val && !mainCategories.includes(val)) mainCategories.push(val);
      }
      if (subCatCol < row.length) {
        const val = String(row[subCatCol] || "").trim();
        if (val && !subCategories.includes(val)) subCategories.push(val);
      }
      if (defectCatCol < row.length) {
        const val = String(row[defectCatCol] || "").trim();
        if (val && !defectCategories.includes(val)) defectCategories.push(val);
      }
      if (detentionCatCol < row.length) {
        const val = String(row[detentionCatCol] || "").trim();
        if (val && !detentionCategories.includes(val)) detentionCategories.push(val);
      }
      if (staffTokenCol !== -1 && staffTokenCol < row.length) {
        const val = String(row[staffTokenCol] || "").trim();
        if (val && !staffTokens.includes(val)) staffTokens.push(val);
      }
    }

    const defaultStaffTokens = [
      "921", "305", "935", "958", "733", "464", "792", "384", "705", "924",
      "269", "758", "858", "591", "638", "485", "412", "981", "973", "534",
      "992", "334", "261", "878", "429", "446", "295", "990", "941", "490",
      "796", "909", "294", "755", "839", "314", "274", "980", "469", "330",
      "744", "2005", "407", "222", "361", "272"
    ];
    const finalStaffTokens = staffTokens.length > 0 ? staffTokens : defaultStaffTokens;

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      trainNos: trainNos,
      rakeNos: rakeNos,
      mainCategories: mainCategories,
      subCategories: subCategories,
      defectCategories: defectCategories,
      detentionCategories: detentionCategories,
      staffTokens: finalStaffTokens
    })).setMimeType(ContentService.MimeType.JSON);
  }

  // =========================================================================
  // 2. GET MAINTENANCE CATEGORIES: Reads from "drop down data" (Columns G, H, I, J...)
  // =========================================================================
  if (e && e.parameter && e.parameter.action === "get_maintenance_categories") {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const defaultCategories = {
      "UG- Air": [
        "Damper", "Wheel", "Spring", "Drain Pipe", "Traction centre",
        "CTRB", "Control arm", "Nose Cone", "Others"
      ],
      "Interior": [
        "Roller Blinder", "IC door", "Seat recliner", "Seat snack table",
        "Seat accessory-other", "Plug door", "Vaccum toilet", "PVC floor",
        "Window glass", "Toilet door/lock", "Toilet- shower gun/tap",
        "Commode lid cover", "Mirror", "PAPIS", "FDS", "ICD", "Others"
      ],
      "Propulsion": [
        "Panto- carbon strip", "Panto-Other", "Transformer- Breather",
        "Transformer-Other", "Driver cab buttons/ accessories", "Horn",
        "Wiper", "Driver - sunviser", "Had light", "Flasher light",
        "Marker light, red, green", "Signal exchange light",
        "Traction motor", "LTC", "CT/PT", "Others"
      ]
    };

    let categories = {};

    // 1. Read from "drop down data" sheet (Columns G, H, I, J...)
    const dropSheet = getSheetCaseInsensitive(ss, "drop down data");
    if (dropSheet) {
      const dropData = dropSheet.getDataRange().getValues();
      if (dropData.length > 1) {
        const row0 = dropData[0].map(h => String(h || "").trim());
        const row0Lower = row0.map(h => h.toLowerCase());

        let maintDefectCol = row0Lower.findIndex(h => h.includes("maint") && h.includes("defect"));
        if (maintDefectCol === -1 && row0.length > 6) {
          maintDefectCol = 6; // Column G
        }

        if (maintDefectCol !== -1 && maintDefectCol < row0.length) {
          // Collect valid main categories from Column G rows 2..
          const isNumericTokenBucket = (key, items) => {
            if (!/^\d+$/.test(String(key || "").trim())) return false;
            if (!Array.isArray(items) || items.length === 0) return true;
            return items.every(x => /^\d+$/.test(String(x || "").trim()));
          };

          for (let r = 1; r < dropData.length; r++) {
            const mCat = String(dropData[r][maintDefectCol] || "").trim();
            if (mCat && !/^\d+$/.test(mCat) && !categories[mCat]) {
              categories[mCat] = [];
            }
          }

          // Read subcategories ONLY from maintenance subcategory columns to the right of maintDefectCol
          // (Explicitly skip "Staff Token No" or any other unrelated dropdown columns)
          for (let c = maintDefectCol + 1; c < dropData[0].length; c++) {
            const colHeader = row0Lower[c] || "";
            if (colHeader.includes("token") || colHeader.includes("staff") || colHeader.includes("train") || colHeader.includes("rake") || colHeader.includes("detention") || colHeader.includes("rm ")) {
              continue;
            }
            if (colHeader && !colHeader.includes("maint") && !colHeader.includes("sub")) {
              continue;
            }

            const mainCatName = String(dropData[1] ? dropData[1][c] : "").trim();
            if (!mainCatName) continue;

            // If column header is blank, only accept columns matching a known main category name
            if (!colHeader && !categories[mainCatName] && /^\d+$/.test(mainCatName)) {
              continue;
            }

            const subItems = [];
            for (let r = 2; r < dropData.length; r++) {
              const subItem = String(dropData[r][c] || "").trim();
              if (subItem && !subItems.includes(subItem)) {
                subItems.push(subItem);
              }
            }

            if (isNumericTokenBucket(mainCatName, subItems)) {
              continue;
            }

            if (!categories[mainCatName]) {
              categories[mainCatName] = [];
            }
            subItems.forEach(subItem => {
              if (!categories[mainCatName].includes(subItem)) {
                categories[mainCatName].push(subItem);
              }
            });
          }
        }
      }
    }

    // 2. Fallback to "Maintenance Categories" sheet if drop down data had no categories
    if (Object.keys(categories).length === 0) {
      const maintSheet = getSheetCaseInsensitive(ss, "Maintenance Categories");
      if (maintSheet) {
        const mData = maintSheet.getDataRange().getValues();
        for (let i = 1; i < mData.length; i++) {
          const mainCat = String(mData[i][0] || "").trim();
          const subCat = String(mData[i][1] || "").trim();
          if (!mainCat || /^\d+$/.test(mainCat)) continue;
          if (!categories[mainCat]) categories[mainCat] = [];
          if (subCat && !categories[mainCat].includes(subCat)) {
            categories[mainCat].push(subCat);
          }
        }
      }
    }

    if (Object.keys(categories).length === 0) {
      categories = defaultCategories;
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      categories: categories
    })).setMimeType(ContentService.MimeType.JSON);
  }

  // =========================================================================
  // RAKE MAKE LIST GET: Load component makes for rakes
  // =========================================================================
  if (e && e.parameter && e.parameter.action === "get_rake_makes") {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = getSheetCaseInsensitive(ss, "Rake Make List");
    let makes = {};

    if (sheet) {
      const data = sheet.getDataRange().getValues();
      if (data.length > 1) {
        const headRow = data[0].map(h => String(h || "").trim().toLowerCase());
        const rakeColIdx = headRow.findIndex(h => h.includes("rake"));
        const mainColIdx = headRow.findIndex(h => h.includes("main") || h.includes("assembly"));
        const subColIdx = headRow.findIndex(h => h.includes("sub"));
        const makeColIdx = headRow.findIndex(h => h.includes("make"));

        for (let r = 1; r < data.length; r++) {
          const row = data[r];
          const rRake = rakeColIdx !== -1 ? String(row[rakeColIdx] || "").trim() : "";
          const rMain = mainColIdx !== -1 ? String(row[mainColIdx] || "").trim() : "";
          const rSub = subColIdx !== -1 ? String(row[subColIdx] || "").trim() : "";
          const rMake = makeColIdx !== -1 ? String(row[makeColIdx] || "").trim() : "";

          if (rRake && rSub && rMake) {
            if (!makes[rRake]) makes[rRake] = {};
            if (!makes[rRake][rMain]) makes[rRake][rMain] = {};
            makes[rRake][rMain][rSub] = rMake;
          }
        }
      }
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      makes: makes
    })).setMimeType(ContentService.MimeType.JSON);
  }

  const providedPassword = (e && e.parameter) ? e.parameter.password : "";
  const isMainAuth = checkPassword(providedPassword);
  const isAmcAuth = !isMainAuth && checkAmcPassword(providedPassword);
  const isBeforeAfterAuth = !isMainAuth && !isAmcAuth && checkBeforeAfterLoginPassword(providedPassword);

  if (e && e.parameter && e.parameter.action === "verify_login") {
    if (isMainAuth) {
      return ContentService.createTextOutput(JSON.stringify({ status: "success", role: "main" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    if (isAmcAuth) {
      return ContentService.createTextOutput(JSON.stringify({ status: "success", role: "amc" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    if (isBeforeAfterAuth) {
      return ContentService.createTextOutput(JSON.stringify({ status: "success", role: "before_after" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    return ContentService.createTextOutput(JSON.stringify({ status: "unauthorized", message: "Incorrect password" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  // Backward-compatible login call when password=1111 is sent without action param
  if (isAmcAuth && (!e.parameter.action || e.parameter.action === "") && e.parameter.train === "IC2021") {
    return ContentService.createTextOutput(JSON.stringify({ status: "success", role: "amc", data: [] }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  // =========================================================================
  // AMC DATA GET: Load existing AMC defects from "AMC data" sheet
  // =========================================================================
  if (e && e.parameter && e.parameter.action === "get_amc_data") {
    if (!isMainAuth && !isAmcAuth) {
      return ContentService.createTextOutput(JSON.stringify({ status: "unauthorized", message: "Incorrect password" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const queryAmc = String(e.parameter.amc || "").trim().toUpperCase();
    const queryDate = formatDateCell(e.parameter.date, ss);
    const queryRakeRaw = String(e.parameter.rake || "").trim();
    const queryRakeKey = normalizeAmcRakeKey(queryRakeRaw);

    let found = false;
    const basic = { AMC: queryAmc, Date: queryDate, RakeNo: queryRakeRaw, SseName: "", StaffName: "" };
    const defects = [];

    const sheet = getSheetCaseInsensitive(ss, "AMC data");
    if (sheet) {
      const data = sheet.getDataRange().getValues();
      const displayData = sheet.getDataRange().getDisplayValues();
      if (data.length > 1) {
        const headers = data[0].map(h => String(h || "").trim().toLowerCase());
        const amcIdx = headers.findIndex(h => h === "amc" || h.includes("amc"));
        const dateIdx = headers.findIndex(h => h === "date");
        const rakeIdx = headers.findIndex(h => h.includes("rake"));
        const sseIdx = headers.findIndex(h => h.includes("sse"));
        const staffIdx = headers.findIndex(h => h.includes("staff"));
        const coachIdx = headers.findIndex(h => h.includes("coach"));
        const catIdx = headers.findIndex(h => h.includes("main") || h.includes("category"));
        const issueIdx = headers.findIndex(h => h.includes("issue"));
        const workIdx = headers.findIndex(h => h.includes("work") || h.includes("attended"));
        const idIdx = headers.findIndex(h => h.includes("defect id") || h === "id");

        for (let i = 1; i < data.length; i++) {
          const row = data[i];
          const disp = displayData[i] || [];
          const rowAmc = String((amcIdx !== -1 ? (disp[amcIdx] || row[amcIdx]) : "") || "").trim().toUpperCase();
          const rowDate = (dateIdx !== -1 && disp[dateIdx] ? formatDateCell(disp[dateIdx], ss) : "") || (dateIdx !== -1 ? formatDateCell(row[dateIdx], ss) : "");
          const rowRake = String((rakeIdx !== -1 ? (disp[rakeIdx] || row[rakeIdx]) : "") || "").trim();

          if (rowAmc === queryAmc && rowDate === queryDate && normalizeAmcRakeKey(rowRake) === queryRakeKey) {
            found = true;
            const sseVal = sseIdx !== -1 ? String(disp[sseIdx] || row[sseIdx] || "").trim() : "";
            const staffVal = staffIdx !== -1 ? String(disp[staffIdx] || row[staffIdx] || "").trim() : "";
            if (!basic.SseName && sseVal) basic.SseName = sseVal;
            if (!basic.StaffName && staffVal) basic.StaffName = staffVal;

            const coachNo = coachIdx !== -1 ? String(disp[coachIdx] || row[coachIdx] || "").trim() : "";
            const mainCat = catIdx !== -1 ? String(disp[catIdx] || row[catIdx] || "").trim() : "";
            const issueDesc = issueIdx !== -1 ? String(disp[issueIdx] || row[issueIdx] || "").trim() : "";
            const workDesc = workIdx !== -1 ? String(disp[workIdx] || row[workIdx] || "").trim() : "";
            const defectId = idIdx !== -1 ? String(disp[idIdx] || row[idIdx] || "").trim() : ("AMC_" + (i + 1));

            if (coachNo || mainCat || issueDesc || workDesc) {
              defects.push({
                CoachNo: coachNo,
                MainCategory: mainCat,
                IssueDescription: issueDesc,
                WorkAttended: workDesc,
                DefectId: defectId,
                RowNumber: i + 1
              });
            }
          }
        }
      }
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      found: found,
      basic: basic,
      defects: defects
    })).setMimeType(ContentService.MimeType.JSON);
  }

  // =========================================================================
  // AMC CATEGORIES GET: Load main categories per AMC ("AMC Categories" sheet)
  // =========================================================================
  if (e && e.parameter && e.parameter.action === "get_amc_categories") {
    if (!isMainAuth && !isAmcAuth) {
      return ContentService.createTextOutput(JSON.stringify({ status: "unauthorized", message: "Incorrect password" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = getSheetCaseInsensitive(ss, "AMC Categories");
    const categoriesByAmc = { MEDHA: [], KB: [], AMIT: [] };
    const configuredAmcs = { MEDHA: false, KB: false, AMIT: false };

    if (sheet && sheet.getLastRow() > 1) {
      const data = sheet.getDataRange().getValues();
      const displayData = sheet.getDataRange().getDisplayValues();
      const headers = data[0].map(h => String(h || "").trim().toLowerCase());
      const amcIdx = headers.findIndex(h => h === "amc" || h.includes("amc"));
      const catIdx = headers.findIndex(h => h.includes("main") || h.includes("category"));

      if (amcIdx !== -1 && catIdx !== -1) {
        for (let i = 1; i < data.length; i++) {
          const row = data[i];
          const disp = displayData[i] || [];
          const amcVal = String(disp[amcIdx] || row[amcIdx] || "").trim().toUpperCase();
          const catVal = String(disp[catIdx] || row[catIdx] || "").trim();
          if (!amcVal) continue;
          if (!categoriesByAmc[amcVal]) categoriesByAmc[amcVal] = [];
          configuredAmcs[amcVal] = true;
          if (catVal && !categoriesByAmc[amcVal].some(c => c.toLowerCase() === catVal.toLowerCase())) {
            categoriesByAmc[amcVal].push(catVal);
          }
        }
      }
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      categories: categoriesByAmc,
      configuredAmcs: configuredAmcs
    })).setMimeType(ContentService.MimeType.JSON);
  }

  if (!isMainAuth) {
    return ContentService.createTextOutput(JSON.stringify({ status: "unauthorized", message: "Incorrect password" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  // =========================================================================
  // 1. ARRIVAL REPORT GET: Load existing reports across 3 sheets
  // =========================================================================
  if (e.parameter.action === "get_arrival_report") {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const queryDate = formatDateCell(e.parameter.date, ss);
    const queryRake = String(e.parameter.rake || "").trim();

    let found = false;
    let basic = { Date: queryDate, RakeNo: queryRake, TrainNo: "", DataEnteredBy: "" };
    let defects = [];
    let railMadad = [];
    let detentions = [];

    // 1) Arrival Report (Defects)
    const sheet1 = getSheetCaseInsensitive(ss, "Arrival Report");
    if (sheet1) {
      const data1 = sheet1.getDataRange().getValues();
      const displayData1 = sheet1.getDataRange().getDisplayValues();
      if (data1.length > 1) {
        const headers = data1[0].map(h => String(h || "").trim());
        let dateIdx = headers.findIndex(h => h.toLowerCase() === "date");
        if (dateIdx === -1) dateIdx = 1; // Column B
        let rakeIdx = headers.findIndex(h => h.toLowerCase() === "rake no" || h.toLowerCase() === "rake");
        if (rakeIdx === -1) rakeIdx = 2; // Column C
        const trainIdx = headers.indexOf("Train No");
        const userIdx = headers.indexOf("Data Entered By");
        const coachIdx = headers.indexOf("Coach No");
        const catIdx = headers.indexOf("Category") !== -1 ? headers.indexOf("Category") : headers.indexOf("Defect Category");
        const issueIdx = headers.indexOf("Issue Description");

        for (let i = 1; i < data1.length; i++) {
          const row = data1[i];
          const displayRow = displayData1[i] || [];
          const rowDate = (displayRow[dateIdx] ? formatDateCell(displayRow[dateIdx], ss) : "") || formatDateCell(row[dateIdx], ss);
          const rowRake = String(row[rakeIdx] || displayRow[rakeIdx] || "").trim();
          const cleanRowRake = rowRake.replace(/\s+/g, "").toLowerCase();
          const cleanQueryRake = queryRake.replace(/\s+/g, "").toLowerCase();

          if (rowDate === queryDate && (!queryRake || cleanRowRake === cleanQueryRake)) {
            found = true;
            if (!basic.TrainNo && trainIdx !== -1) basic.TrainNo = String(row[trainIdx] || displayRow[trainIdx] || "").trim();
            if (!basic.DataEnteredBy && userIdx !== -1) basic.DataEnteredBy = String(row[userIdx] || displayRow[userIdx] || "").trim();
            const coachVal = coachIdx !== -1 ? String(row[coachIdx] || "").trim() : "";
            const catVal = catIdx !== -1 ? String(row[catIdx] || "").trim() : "";
            const issueVal = issueIdx !== -1 ? String(row[issueIdx] || "").trim() : "";
            if (coachVal && coachVal !== "NIL") {
              defects.push({ CoachNo: coachVal, Category: catVal, IssueDescription: issueVal });
            }
          }
        }
      }
    }

    // 2) Rail Madad
    const sheet2 = getSheetCaseInsensitive(ss, "Rail Madad");
    if (sheet2) {
      const data2 = sheet2.getDataRange().getValues();
      const displayData2 = sheet2.getDataRange().getDisplayValues();
      if (data2.length > 1) {
        const headers = data2[0].map(h => String(h || "").trim());
        let dateIdx = headers.findIndex(h => h.toLowerCase() === "date");
        if (dateIdx === -1) dateIdx = 1; // Column B
        let rakeIdx = headers.findIndex(h => h.toLowerCase() === "rake no" || h.toLowerCase() === "rake");
        if (rakeIdx === -1) rakeIdx = 2; // Column C
        const trainIdx = headers.indexOf("Train No");
        const userIdx = headers.indexOf("Data Entered By");
        const coachIdx = headers.indexOf("Coach No");
        const seatIdx = headers.findIndex(h => h.toLowerCase().includes("seat"));
        const refIdx = headers.findIndex(h => h.toLowerCase().includes("rm reference") || h.toLowerCase() === "rm ref");
        const mainCatIdx = headers.indexOf("Main Category");
        const subCatIdx = headers.indexOf("Sub Category");
        const descIdx = headers.indexOf("Complaint Description");
        const actIdx = headers.findIndex(h => h.toLowerCase().includes("action taken"));
        const depotIdx = headers.findIndex(h => String(h || "").toLowerCase().includes("depot"));
        const sseIdx = headers.findIndex(h => String(h || "").toLowerCase().includes("sse"));

        const seenRmRefs = new Set();
        for (let i = 1; i < data2.length; i++) {
          const row = data2[i];
          const displayRow = displayData2[i] || [];
          const rowDate = (displayRow[dateIdx] ? formatDateCell(displayRow[dateIdx], ss) : "") || formatDateCell(row[dateIdx], ss);
          const rowRake = String(row[rakeIdx] || displayRow[rakeIdx] || "").trim();
          const cleanRowRake = rowRake.replace(/\s+/g, "").toLowerCase();
          const cleanQueryRake = queryRake.replace(/\s+/g, "").toLowerCase();

          if (rowDate === queryDate && (!queryRake || cleanRowRake === cleanQueryRake)) {
            found = true;
            if (!basic.RakeNo && rowRake) basic.RakeNo = rowRake;
            if (!basic.TrainNo && trainIdx !== -1) basic.TrainNo = String(row[trainIdx] || displayRow[trainIdx] || "").trim();
            if (!basic.DataEnteredBy && userIdx !== -1) basic.DataEnteredBy = String(row[userIdx] || displayRow[userIdx] || "").trim();
            if (!basic.SSEName && sseIdx !== -1) basic.SSEName = String(row[sseIdx] || displayRow[sseIdx] || "").trim();

            const curRef = refIdx !== -1 ? String(row[refIdx] || displayRow[refIdx] || "").trim() : "";
            const cleanCurRef = curRef ? curRef.replace(/\.0$/, "").replace(/\s+/g, "").toLowerCase() : "";
            if (cleanCurRef) {
              if (seenRmRefs.has(cleanCurRef)) {
                // If already encountered this RM reference, merge depot attention if available
                const existingItem = railMadad.find(item => item.RMReferenceNo && item.RMReferenceNo.replace(/\.0$/, "").replace(/\s+/g, "").toLowerCase() === cleanCurRef);
                if (existingItem) {
                  const dAtt = depotIdx !== -1 ? String(row[depotIdx] || displayRow[depotIdx] || "").trim() : "";
                  if (dAtt && !existingItem.DepotAttention) {
                    existingItem.DepotAttention = dAtt;
                    existingItem.PitlineAttention = dAtt;
                  }
                }
                continue;
              }
              seenRmRefs.add(cleanCurRef);
            }

            railMadad.push({
              CoachNo: coachIdx !== -1 ? String(row[coachIdx] || displayRow[coachIdx] || "").trim() : "",
              SeatNo: seatIdx !== -1 ? String(row[seatIdx] || displayRow[seatIdx] || "").trim() : "",
              RMReferenceNo: curRef,
              MainCategory: mainCatIdx !== -1 ? String(row[mainCatIdx] || displayRow[mainCatIdx] || "").trim() : "",
              SubCategory: subCatIdx !== -1 ? String(row[subCatIdx] || displayRow[subCatIdx] || "").trim() : "",
              ComplaintDescription: descIdx !== -1 ? String(row[descIdx] || displayRow[descIdx] || "").trim() : "",
              ActionTaken: actIdx !== -1 ? String(row[actIdx] || displayRow[actIdx] || "").trim() : "",
              DepotAttention: depotIdx !== -1 ? String(row[depotIdx] || displayRow[depotIdx] || "").trim() : "",
              PitlineAttention: depotIdx !== -1 ? String(row[depotIdx] || displayRow[depotIdx] || "").trim() : ""
            });
          }
        }
      }
    }

    // 3) Detentions
    const sheet3 = getSheetCaseInsensitive(ss, "Detentions");
    if (sheet3) {
      const data3 = sheet3.getDataRange().getValues();
      const displayData3 = sheet3.getDataRange().getDisplayValues();
      if (data3.length > 1) {
        const headers = data3[0].map(h => String(h || "").trim());
        let dateIdx = headers.findIndex(h => h.toLowerCase() === "date");
        if (dateIdx === -1) dateIdx = 1; // Column B
        let rakeIdx = headers.findIndex(h => h.toLowerCase() === "rake no" || h.toLowerCase() === "rake");
        if (rakeIdx === -1) rakeIdx = 2; // Column C
        const trainIdx = headers.indexOf("Train No");
        const userIdx = headers.indexOf("Data Entered By");
        const coachIdx = headers.indexOf("Coach No");
        const stnIdx = headers.indexOf("Station");
        const fromIdx = headers.indexOf("Time From");
        const toIdx = headers.indexOf("Time To");
        const totalIdx = headers.indexOf("Total Detention");
        const catIdx = headers.findIndex(h => h.toLowerCase().includes("category"));
        const descIdx = headers.findIndex(h => h.toLowerCase().includes("issue") || h.toLowerCase().includes("description"));
        const actIdx = headers.findIndex(h => h.toLowerCase().includes("action"));

        for (let i = 1; i < data3.length; i++) {
          const row = data3[i];
          const displayRow = displayData3[i] || [];
          const rowDate = (displayRow[dateIdx] ? formatDateCell(displayRow[dateIdx], ss) : "") || formatDateCell(row[dateIdx], ss);
          const rowRake = String(row[rakeIdx] || displayRow[rakeIdx] || "").trim();
          const cleanRowRake = rowRake.replace(/\s+/g, "").toLowerCase();
          const cleanQueryRake = queryRake.replace(/\s+/g, "").toLowerCase();

          if (rowDate === queryDate && (!cleanQueryRake || cleanRowRake === cleanQueryRake)) {
            found = true;
            if (!basic.RakeNo && rowRake) basic.RakeNo = rowRake;
            if (!basic.TrainNo && trainIdx !== -1) basic.TrainNo = String(row[trainIdx] || displayRow[trainIdx] || "").trim();
            if (!basic.DataEnteredBy && userIdx !== -1) basic.DataEnteredBy = String(row[userIdx] || displayRow[userIdx] || "").trim();

            detentions.push({
              CoachNo: coachIdx !== -1 ? String(row[coachIdx] || displayRow[coachIdx] || "").trim() : "",
              Station: stnIdx !== -1 ? String(row[stnIdx] || displayRow[stnIdx] || "").trim() : "",
              TimeFrom: fromIdx !== -1 ? formatTimeCell(row[fromIdx]) : "",
              TimeTo: toIdx !== -1 ? formatTimeCell(row[toIdx]) : "",
              TotalDetention: totalIdx !== -1 ? String(row[totalIdx] || displayRow[totalIdx] || "").trim() : "",
              Category: catIdx !== -1 ? String(row[catIdx] || displayRow[catIdx] || "").trim() : "",
              IssueDescription: descIdx !== -1 ? String(row[descIdx] || displayRow[descIdx] || "").trim() : "",
              ActionTaken: actIdx !== -1 ? String(row[actIdx] || displayRow[actIdx] || "").trim() : ""
            });
          }
        }
      }
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      found: found,
      basic: basic,
      defects: defects,
      railMadad: railMadad,
      detentions: detentions
    })).setMimeType(ContentService.MimeType.JSON);
  }

  // =========================================================================
  // 2. MAINTENANCE REMARKS GET: Load existing records for Date + Rake & Pending defects
  // =========================================================================
  if (e.parameter.action === "get_maintenance_remarks") {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const queryDate = formatDateCell(e.parameter.date);
    const queryRake = String(e.parameter.rake || "").trim();

    let found = false;
    let basic = { Date: queryDate, RakeNo: queryRake, TrainNo: "", SseName: "" };
    let remarks = [];
    let pendingRemarks = [];

    function parseDateToTs(dStr) {
      if (!dStr) return null;
      const parts = String(dStr).trim().split(/[-/]/);
      if (parts.length === 3) {
        let d = parseInt(parts[0], 10);
        let m = parseInt(parts[1], 10);
        let y = parseInt(parts[2], 10);
        if (d > 1000) { const temp = d; d = y; y = temp; }
        return new Date(y, m - 1, d).getTime();
      }
      const p = new Date(dStr).getTime();
      return isNaN(p) ? null : p;
    }

    const queryTs = parseDateToTs(queryDate);

    const sheet = getSheetCaseInsensitive(ss, "Maintenance Remarks");
    if (sheet) {
      const data = sheet.getDataRange().getValues();
      if (data.length > 1) {
        const headers = data[0].map(h => String(h || "").trim().toLowerCase());
        const dateIdx = headers.findIndex(h => h === "date");
        const rakeIdx = headers.findIndex(h => h.includes("rake"));
        const trainIdx = headers.findIndex(h => h.includes("train"));
        const sseIdx = headers.findIndex(h => h.includes("sse") || (h.includes("name") && !h.includes("cat")));
        const coachIdx = headers.findIndex(h => h.includes("coach"));
        const mainCatIdx = headers.findIndex(h => h.includes("main"));
        const subCatIdx = headers.findIndex(h => h.includes("sub"));
        const makeIdx = headers.findIndex(h => h.includes("make"));
        const descIdx = headers.findIndex(h => h.includes("desc"));
        const actionIdx = headers.findIndex(h => h.includes("attention given") || (h.includes("attention") && !h.includes("status")) || h.includes("action"));
        const statusIdx = headers.findIndex(h => h.includes("status"));
        const attendedDateIdx = headers.findIndex(h => h.includes("attended date") || (h.includes("attended") && h.includes("date")));
        const idIdx = headers.findIndex(h => h.includes("defect id") || h === "id");

        for (let i = 1; i < data.length; i++) {
          const row = data[i];
          const rowDate = formatDateCell(row[dateIdx]);
          const rowRake = String(row[rakeIdx] || "").trim();
          const coachVal = coachIdx !== -1 ? String(row[coachIdx] || "").trim() : "";
          const mainVal = mainCatIdx !== -1 ? String(row[mainCatIdx] || "").trim() : "";
          const subVal = subCatIdx !== -1 ? String(row[subCatIdx] || "").trim() : "";
          const makeVal = makeIdx !== -1 ? String(row[makeIdx] || "").trim() : "";
          const descVal = descIdx !== -1 ? String(row[descIdx] || "").trim() : "";
          const actVal = actionIdx !== -1 ? String(row[actionIdx] || "").trim() : "";
          const statusVal = statusIdx !== -1 ? String(row[statusIdx] || "").trim() : "Attended";
          const attDateVal = attendedDateIdx !== -1 ? formatDateCell(row[attendedDateIdx]) : "";
          const rowTrain = trainIdx !== -1 ? String(row[trainIdx] || "").trim() : "";
          const rowSse = sseIdx !== -1 ? String(row[sseIdx] || "").trim() : "";
          const defectId = idIdx !== -1 ? String(row[idIdx] || "").trim() : ("ROW_" + (i + 1));

          const rowTs = parseDateToTs(rowDate);

          if (!queryRake || rowRake.toLowerCase() === queryRake.toLowerCase()) {
            if (coachVal && coachVal !== "NIL") {
              const isPending = (statusVal.toLowerCase() === "pending");
              const isSameDate = (rowDate === queryDate) || (rowTs !== null && queryTs !== null && rowTs === queryTs);

              if (isSameDate) {
                // Defect reported on THIS DATE: Always kept in Section 1 for this date
                found = true;
                if (!basic.TrainNo && rowTrain) basic.TrainNo = rowTrain;
                if (!basic.SseName && rowSse) basic.SseName = rowSse;

                remarks.push({
                  CoachNo: coachVal,
                  MainCategory: mainVal,
                  SubCategory: subVal,
                  Make: makeVal,
                  DefectDescription: descVal,
                  AttentionGiven: actVal,
                  AttentionStatus: isPending ? "Pending" : "Attended",
                  AttendedDate: isPending ? "" : rowDate,
                  DefectId: defectId,
                  RowNumber: i + 1
                });
              } else if (isPending && rowTs !== null && queryTs !== null && rowTs < queryTs) {
                // ONLY defects reported on an EARLIER date (rowTs < queryTs) and still Pending show in Section 2
                pendingRemarks.push({
                  RowNumber: i + 1,
                  DefectId: defectId,
                  OriginalDate: rowDate,
                  TrainNo: rowTrain,
                  SseName: rowSse,
                  CoachNo: coachVal,
                  MainCategory: mainVal,
                  SubCategory: subVal,
                  Make: makeVal,
                  DefectDescription: descVal,
                  AttentionGiven: actVal,
                  AttentionStatus: "Pending",
                  AttendedDate: ""
                });
              }
            }
          }
        }
      }
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      found: found,
      basic: basic,
      remarks: remarks,
      pendingRemarks: pendingRemarks
    })).setMimeType(ContentService.MimeType.JSON);
  }

  // =========================================================================
  // 3. STANDARD TEMPERATURE DATA GET
  // =========================================================================
  const trainName = e.parameter.train;
  if (!trainName) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "Train not specified" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(trainName);

  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ status: "success", data: [] }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) {
    return ContentService.createTextOutput(JSON.stringify({ status: "success", data: [] }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const headers = data[0];
  const rows = data.slice(1);

  const result = rows.map(row => {
    let obj = {};
    headers.forEach((header, index) => {
      let value = row[index];
      if (value instanceof Date) {
        value = Utilities.formatDate(value, Session.getScriptTimeZone(), "yyyy-MM-dd");
      }
      obj[header] = value !== undefined ? value : "";
    });
    return obj;
  });

  return ContentService.createTextOutput(JSON.stringify({ status: "success", data: result }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    let request;
    try {
      request = JSON.parse(e.postData.contents);
    } catch (parseError) {
      return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "Invalid JSON format" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // =========================================================================
    // 0. SETTINGS ACTIONS (Password stored in A3 cell in "pass" sheet)
    // =========================================================================
    if (request.action === "verify_settings_password") {
      const settingsPass = request.settingsPassword || request.password || "";
      if (checkSettingsPassword(settingsPass)) {
        return ContentService.createTextOutput(JSON.stringify({
          status: "success",
          message: "Settings password verified"
        })).setMimeType(ContentService.MimeType.JSON);
      } else {
        return ContentService.createTextOutput(JSON.stringify({
          status: "unauthorized",
          message: "Incorrect Settings password"
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }

    // =========================================================================
    // SAVE MAINTENANCE CATEGORIES: Admin save to "drop down data" (Col G, H, I...) & sync
    // =========================================================================
    if (request.action === "save_maintenance_categories") {
      const settingsPass = request.settingsPassword || request.password || "";
      if (!checkSettingsPassword(settingsPass)) {
        return ContentService.createTextOutput(JSON.stringify({
          status: "unauthorized",
          message: "Incorrect Settings password (from cell A3 in 'pass' sheet)"
        })).setMimeType(ContentService.MimeType.JSON);
      }

      const ss = SpreadsheetApp.getActiveSpreadsheet();
      const rawCategories = request.categories || {};
      const categories = {};
      Object.keys(rawCategories).forEach(k => {
        const key = String(k || "").trim();
        if (!key) return;
        const items = Array.isArray(rawCategories[k]) ? rawCategories[k] : [];
        // Guard against staff tokens accidentally captured as a numeric category (e.g. "222": ["261", ...])
        if (/^\d+$/.test(key) && (items.length === 0 || items.every(x => /^\d+$/.test(String(x || "").trim())))) {
          return;
        }
        categories[key] = items;
      });
      const mainCatNames = Object.keys(categories);

      // 1. Update "drop down data" sheet columns G, H, I, J...
      let dropSheet = getSheetCaseInsensitive(ss, "drop down data");
      if (dropSheet) {
        let dropData = dropSheet.getDataRange().getValues();
        let headers = dropData.length > 0 ? dropData[0].map(h => String(h || "").trim()) : [];
        let headersLower = headers.map(h => h.toLowerCase());

        let maintDefectCol = headersLower.findIndex(h => h.includes("maint") && h.includes("defect"));
        if (maintDefectCol === -1) {
          maintDefectCol = Math.max(headers.length, 6);
          dropSheet.getRange(1, maintDefectCol + 1).setValue("Maintenance defect category");
        }

        // Identify all protected non-maintenance columns to the right of maintDefectCol (e.g. Staff Token No)
        const isProtectedCol = (colIdx) => {
          if (colIdx >= headersLower.length) return false;
          const h = headersLower[colIdx] || "";
          if (!h) return false;
          return !(h.includes("maint") || h.includes("sub"));
        };

        const rowsToClear = Math.max(dropSheet.getLastRow(), dropSheet.getMaxRows(), 40);
        const scanEndCol = Math.max(dropSheet.getLastColumn(), maintDefectCol + mainCatNames.length + 5);
        const availableSubCols = [];

        for (let c = maintDefectCol; c < scanEndCol; c++) {
          if (c === maintDefectCol) {
            dropSheet.getRange(2, c + 1, rowsToClear - 1, 1).clearContent();
          } else if (!isProtectedCol(c)) {
            dropSheet.getRange(2, c + 1, rowsToClear - 1, 1).clearContent();
            availableSubCols.push(c);
          }
        }
        // Guarantee enough target columns even if protected columns sit nearby
        let nextExtraCol = scanEndCol;
        while (availableSubCols.length < mainCatNames.length) {
          if (!isProtectedCol(nextExtraCol)) {
            availableSubCols.push(nextExtraCol);
          }
          nextExtraCol++;
        }

        // Set Main Category Column (Col G)
        dropSheet.getRange(1, maintDefectCol + 1).setValue("Maintenance defect category");
        if (mainCatNames.length > 0) {
          const colMatrix = mainCatNames.map(name => [name]);
          dropSheet.getRange(2, maintDefectCol + 1, colMatrix.length, 1).setValues(colMatrix);
        }

        // Set Subcategory Columns (skipping Staff Token No or other protected columns)
        mainCatNames.forEach((mainName, idx) => {
          const targetCol = availableSubCols[idx];
          dropSheet.getRange(1, targetCol + 1).setValue("Maintenence sub category");
          dropSheet.getRange(2, targetCol + 1).setValue(mainName);

          const subList = categories[mainName] || [];
          if (subList.length > 0) {
            const subMatrix = subList.map(item => [item]);
            dropSheet.getRange(3, targetCol + 1, subMatrix.length, 1).setValues(subMatrix);
          }
        });
        SpreadsheetApp.flush();
      }

      // 2. Also keep "Maintenance Categories" sheet synced as secondary table (batch write)
      let maintSheet = getSheetCaseInsensitive(ss, "Maintenance Categories");
      if (!maintSheet) {
        maintSheet = ss.insertSheet("Maintenance Categories");
      }
      maintSheet.clearContents();
      const maintRows = [["Main Category", "Sub Category"]];
      mainCatNames.forEach(mainName => {
        const subList = categories[mainName] || [];
        subList.forEach(subItem => {
          maintRows.push([mainName, subItem]);
        });
      });
      maintSheet.getRange(1, 1, maintRows.length, 2).setValues(maintRows);
      SpreadsheetApp.flush();

      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        message: "Maintenance categories updated successfully in 'drop down data' sheet",
        categories: categories
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // =========================================================================
    // SAVE RAKE MAKES: Save component makes for a Rake No
    // =========================================================================
    if (request.action === "save_rake_makes") {
      const settingsPass = request.settingsPassword || request.password || "";
      if (!checkSettingsPassword(settingsPass)) {
        return ContentService.createTextOutput(JSON.stringify({
          status: "unauthorized",
          message: "Incorrect Settings password (from cell A3 in 'pass' sheet)"
        })).setMimeType(ContentService.MimeType.JSON);
      }

      const ss = SpreadsheetApp.getActiveSpreadsheet();
      let sheet = getSheetCaseInsensitive(ss, "Rake Make List");
      const headers = ["Rake No", "Main Category", "Sub Category", "Make", "Last Updated"];

      if (!sheet) {
        sheet = ss.insertSheet("Rake Make List");
        sheet.appendRow(headers);
        SpreadsheetApp.flush();
      } else if (sheet.getDataRange().getValues().length === 0) {
        sheet.appendRow(headers);
        SpreadsheetApp.flush();
      }

      const rakeNo = String(request.rakeNo || "").trim();
      const makes = request.makes || {};
      const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");

      if (rakeNo) {
        const fullData = sheet.getDataRange().getValues();
        if (fullData.length > 1) {
          const headRow = fullData[0].map(h => String(h || "").trim().toLowerCase());
          const rakeColIdx = headRow.findIndex(h => h.includes("rake"));
          if (rakeColIdx !== -1) {
            for (let r = fullData.length - 1; r >= 1; r--) {
              if (String(fullData[r][rakeColIdx] || "").trim().toLowerCase() === rakeNo.toLowerCase()) {
                sheet.deleteRow(r + 1);
              }
            }
          }
        }

        // Append all makes for this rake
        Object.keys(makes).forEach(mainCat => {
          const subObj = makes[mainCat] || {};
          Object.keys(subObj).forEach(subCat => {
            const makeVal = String(subObj[subCat] || "").trim();
            if (makeVal) {
              sheet.appendRow([rakeNo, mainCat, subCat, makeVal, timestamp]);
            }
          });
        });
        SpreadsheetApp.flush();
      }

      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        message: "Make list for " + rakeNo + " saved successfully to 'Rake Make List' sheet",
        rakeNo: rakeNo,
        makes: makes
      })).setMimeType(ContentService.MimeType.JSON);
    }

    if (request.action === "save_dropdown_categories") {
      const settingsPass = request.settingsPassword || request.password || "";
      if (!checkSettingsPassword(settingsPass)) {
        return ContentService.createTextOutput(JSON.stringify({
          status: "unauthorized",
          message: "Incorrect Settings password (from cell A3 in 'pass' sheet)"
        })).setMimeType(ContentService.MimeType.JSON);
      }

      const ss = SpreadsheetApp.getActiveSpreadsheet();
      let sheet = getSheetCaseInsensitive(ss, "drop down data");
      if (!sheet) {
        sheet = ss.insertSheet("drop down data");
      }

      let allData = sheet.getDataRange().getValues();
      let headers = allData.length > 0 ? allData[0].map(h => String(h || "").trim()) : [];

      if (headers.length === 0) {
        headers = ["Train Nos", "Rake No", "RM complaint main category", "Sub category", "defect category", "Detention category"];
        sheet.appendRow(headers);
        SpreadsheetApp.flush();
        allData = sheet.getDataRange().getValues();
        headers = allData[0].map(h => String(h || "").trim());
      }

      const lowerHeaders = headers.map(h => h.toLowerCase());
      let mainCatCol = lowerHeaders.findIndex(h => h.includes("rm") || (h.includes("main") && h.includes("cat")));
      let subCatCol = lowerHeaders.findIndex(h => h.includes("sub"));
      let defectCatCol = lowerHeaders.findIndex(h => h.includes("defect"));
      let detentionCatCol = lowerHeaders.findIndex(h => h.includes("detention"));
      let staffTokenCol = lowerHeaders.findIndex(h => h.includes("token") || h.includes("staff"));

      if (mainCatCol === -1) mainCatCol = 2;
      if (subCatCol === -1) subCatCol = 3;
      if (defectCatCol === -1) defectCatCol = 4;
      if (detentionCatCol === -1) detentionCatCol = 5;
      if (staffTokenCol === -1) {
        staffTokenCol = Math.max(headers.length, 12);
        sheet.getRange(1, staffTokenCol + 1).setValue("Staff Token No");
        headers[staffTokenCol] = "Staff Token No";
        lowerHeaders[staffTokenCol] = "staff token no";
      }

      // Ensure headers exist at row 1 for these category columns
      const headerDefs = [
        { col: mainCatCol, name: "RM complaint main category" },
        { col: subCatCol, name: "Sub category" },
        { col: defectCatCol, name: "defect category" },
        { col: detentionCatCol, name: "Detention category" },
        { col: staffTokenCol, name: "Staff Token No" }
      ];
      headerDefs.forEach(def => {
        if (!headers[def.col] || headers[def.col].trim() === "") {
          sheet.getRange(1, def.col + 1).setValue(def.name);
        }
      });
      SpreadsheetApp.flush();

      const mainCats = Array.isArray(request.mainCategories) ? request.mainCategories.map(s => String(s || "").trim()).filter(Boolean) : [];
      const subCats = Array.isArray(request.subCategories) ? request.subCategories.map(s => String(s || "").trim()).filter(Boolean) : [];
      const defectCats = Array.isArray(request.defectCategories) ? request.defectCategories.map(s => String(s || "").trim()).filter(Boolean) : [];
      const detentionCats = Array.isArray(request.detentionCategories) ? request.detentionCategories.map(s => String(s || "").trim()).filter(Boolean) : [];
      const staffTokens = Array.isArray(request.staffTokens) ? request.staffTokens.map(s => String(s || "").trim()).filter(Boolean) : null;

      const lastRow = sheet.getLastRow();

      const updateColumnData = (colIndex, items) => {
        if (lastRow > 1) {
          sheet.getRange(2, colIndex + 1, lastRow - 1, 1).clearContent();
        }
        if (items.length > 0) {
          const matrix = items.map(item => [item]);
          sheet.getRange(2, colIndex + 1, matrix.length, 1).setValues(matrix);
        }
      };

      updateColumnData(mainCatCol, mainCats);
      updateColumnData(subCatCol, subCats);
      updateColumnData(defectCatCol, defectCats);
      updateColumnData(detentionCatCol, detentionCats);
      if (staffTokens !== null) {
        updateColumnData(staffTokenCol, staffTokens);
      }

      SpreadsheetApp.flush();

      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        message: "Categories updated successfully in 'drop down data' sheet",
        mainCategories: mainCats,
        subCategories: subCats,
        defectCategories: defectCats,
        detentionCategories: detentionCats,
        staffTokens: staffTokens !== null ? staffTokens : []
      })).setMimeType(ContentService.MimeType.JSON);
    }

    const isMainPostAuth = checkPassword(request.password);
    const isAmcPostAuth = !isMainPostAuth && checkAmcPassword(request.password);
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    // =========================================================================
    // AMC DATA SAVE: Sync AMC defects to "AMC data" sheet (accessible via 1111 or main password)
    // =========================================================================
    if (request.action === "save_amc_data") {
      if (!isMainPostAuth && !isAmcPostAuth) {
        return ContentService.createTextOutput(JSON.stringify({ status: "unauthorized", message: "Incorrect password" }))
          .setMimeType(ContentService.MimeType.JSON);
      }

      const basic = request.basic || {};
      const amcStr = String(basic.AMC || "").trim().toUpperCase();
      const dateStr = formatDateCell(basic.Date, ss);
      const rakeStr = String(basic.RakeNo || "").trim();
      const rakeKey = normalizeAmcRakeKey(rakeStr);
      const sseStr = String(basic.SseName || "").trim();
      const staffStr = String(basic.StaffName || "").trim();
      const timestamp = String(basic.Timestamp || Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss"));

      if (!amcStr || !dateStr || !rakeStr) {
        return ContentService.createTextOutput(JSON.stringify({
          status: "error",
          message: "AMC, Date, and Rake No are required"
        })).setMimeType(ContentService.MimeType.JSON);
      }

      const rawDefects = Array.isArray(request.defects) ? request.defects : [];
      const defects = rawDefects.filter(d => {
        if (!d) return false;
        return Boolean(String(d.CoachNo || "").trim() || String(d.MainCategory || "").trim() || String(d.IssueDescription || "").trim() || String(d.WorkAttended || "").trim());
      });

      let sheet = getSheetCaseInsensitive(ss, "AMC data");
      const requiredHeaders = [
        "Timestamp", "AMC", "Date", "Rake No", "SSE Name", "Staff Name",
        "Coach No", "Main Category", "Issue Description", "Work Attended Description", "Defect Id"
      ];
      if (!sheet) {
        sheet = ss.insertSheet("AMC data");
        sheet.appendRow(requiredHeaders);
        sheet.getRange(1, 1, 1, requiredHeaders.length).setFontWeight("bold");
        sheet.setFrozenRows(1);
        SpreadsheetApp.flush();
      } else if (sheet.getLastRow() === 0) {
        sheet.appendRow(requiredHeaders);
        sheet.getRange(1, 1, 1, requiredHeaders.length).setFontWeight("bold");
        sheet.setFrozenRows(1);
        SpreadsheetApp.flush();
      } else {
        const existingCols = Math.max(sheet.getLastColumn(), 1);
        const existingHeaders = sheet.getRange(1, 1, 1, existingCols).getValues()[0].map(h => String(h || "").trim().toLowerCase());
        if (!existingHeaders.some(h => h.includes("coach"))) {
          const newCol = existingCols + 1;
          sheet.getRange(1, newCol).setValue("Coach No").setFontWeight("bold");
          SpreadsheetApp.flush();
        }
      }

      // Delete existing rows matching (AMC, Date, Rake No)
      const fullData = sheet.getDataRange().getValues();
      const fullDisplay = sheet.getDataRange().getDisplayValues();
      if (fullData.length > 1) {
        const sHeaders = fullData[0].map(h => String(h || "").trim().toLowerCase());
        const amcIdx = sHeaders.findIndex(h => h === "amc" || h.includes("amc"));
        const dateIdx = sHeaders.findIndex(h => h === "date");
        const rakeIdx = sHeaders.findIndex(h => h.includes("rake"));
        if (amcIdx !== -1 && dateIdx !== -1 && rakeIdx !== -1) {
          for (let i = fullData.length - 1; i >= 1; i--) {
            const rowAmc = String(fullDisplay[i][amcIdx] || fullData[i][amcIdx] || "").trim().toUpperCase();
            const rowDate = (fullDisplay[i][dateIdx] ? formatDateCell(fullDisplay[i][dateIdx], ss) : "") || formatDateCell(fullData[i][dateIdx], ss);
            const rowRake = String(fullDisplay[i][rakeIdx] || fullData[i][rakeIdx] || "").trim();
            if (rowAmc === amcStr && rowDate === dateStr && normalizeAmcRakeKey(rowRake) === rakeKey) {
              sheet.deleteRow(i + 1);
            }
          }
        }
      }

      // Append updated rows cleanly
      const finalHeaders = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0].map(h => String(h || "").trim().toLowerCase());
      defects.forEach((d, idx) => {
        const genId = d.DefectId || ("AMC_" + new Date().getTime() + "_" + idx);
        const row = new Array(finalHeaders.length).fill("");
        finalHeaders.forEach((h, col) => {
          if (h.includes("time")) row[col] = timestamp;
          else if (h === "amc" || h.includes("amc")) row[col] = amcStr;
          else if (h === "date") row[col] = dateStr;
          else if (h.includes("rake")) row[col] = rakeStr;
          else if (h.includes("sse")) row[col] = sseStr;
          else if (h.includes("staff")) row[col] = staffStr;
          else if (h.includes("coach")) row[col] = String(d.CoachNo || "").trim();
          else if (h.includes("main") || h.includes("category")) row[col] = String(d.MainCategory || "").trim();
          else if (h.includes("issue")) row[col] = String(d.IssueDescription || "").trim();
          else if (h.includes("work") || h.includes("attended")) row[col] = String(d.WorkAttended || "").trim();
          else if (h.includes("defect id") || h === "id") row[col] = genId;
        });
        sheet.appendRow(row);
      });
      SpreadsheetApp.flush();

      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        message: defects.length > 0
          ? `Saved ${defects.length} defect(s) to "AMC data" for ${amcStr} (${rakeStr} on ${dateStr})`
          : `Cleared existing records in "AMC data" for ${amcStr} (${rakeStr} on ${dateStr})`,
        count: defects.length
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // =========================================================================
    // AMC CATEGORIES SAVE: Save main categories per AMC to "AMC Categories" sheet
    // =========================================================================
    if (request.action === "save_amc_categories") {
      if (!isMainPostAuth && !isAmcPostAuth) {
        return ContentService.createTextOutput(JSON.stringify({ status: "unauthorized", message: "Incorrect password" }))
          .setMimeType(ContentService.MimeType.JSON);
      }

      const amcStr = String(request.amc || "").trim().toUpperCase();
      if (!amcStr) {
        return ContentService.createTextOutput(JSON.stringify({
          status: "error",
          message: "AMC name is required"
        })).setMimeType(ContentService.MimeType.JSON);
      }

      const rawCats = Array.isArray(request.categories) ? request.categories : [];
      const cleanCats = [];
      rawCats.forEach(c => {
        const val = String(c || "").trim();
        if (val && !cleanCats.some(x => x.toLowerCase() === val.toLowerCase())) {
          cleanCats.push(val);
        }
      });

      const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");
      let sheet = getSheetCaseInsensitive(ss, "AMC Categories");
      const requiredHeaders = ["Timestamp", "AMC", "Main Category"];
      if (!sheet) {
        sheet = ss.insertSheet("AMC Categories");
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

      // Delete existing rows for this AMC
      const fullData = sheet.getDataRange().getValues();
      const fullDisplay = sheet.getDataRange().getDisplayValues();
      if (fullData.length > 1) {
        const sHeaders = fullData[0].map(h => String(h || "").trim().toLowerCase());
        const amcIdx = sHeaders.findIndex(h => h === "amc" || h.includes("amc"));
        if (amcIdx !== -1) {
          for (let i = fullData.length - 1; i >= 1; i--) {
            const rowAmc = String(fullDisplay[i][amcIdx] || fullData[i][amcIdx] || "").trim().toUpperCase();
            if (rowAmc === amcStr) {
              sheet.deleteRow(i + 1);
            }
          }
        }
      }

      // Append updated rows for this AMC
      const finalHeaders = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0].map(h => String(h || "").trim().toLowerCase());
      if (cleanCats.length > 0) {
        cleanCats.forEach(cat => {
          const row = new Array(finalHeaders.length).fill("");
          finalHeaders.forEach((h, col) => {
            if (h.includes("time")) row[col] = timestamp;
            else if (h === "amc" || h.includes("amc")) row[col] = amcStr;
            else if (h.includes("main") || h.includes("category")) row[col] = cat;
          });
          sheet.appendRow(row);
        });
      }
      SpreadsheetApp.flush();

      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        message: `Saved ${cleanCats.length} main categor${cleanCats.length === 1 ? 'y' : 'ies'} for ${amcStr}`,
        amc: amcStr,
        categories: cleanCats
      })).setMimeType(ContentService.MimeType.JSON);
    }

    if (!isMainPostAuth) {
      return ContentService.createTextOutput(JSON.stringify({ status: "unauthorized", message: "Incorrect password" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // =========================================================================
    // 1. SAVE ARRIVAL REPORT: Sync 3 sheets ("Arrival Report", "Rail Madad", "Detentions")
    // =========================================================================
    if (request.action === "save_arrival_report") {
      const basic = request.basic || {};
      const dateStr = formatDateCell(basic.Date);
      const rakeStr = String(basic.RakeNo || "").trim();
      const trainStr = String(basic.TrainNo || "").trim();
      const enteredBy = String(basic.DataEnteredBy || "").trim();
      const timestamp = String(basic.Timestamp || Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss"));

      const defects = request.defects || [];
      const railMadad = request.railMadad || [];
      const detentions = request.detentions || [];

      // Helper to clear existing rows for Date + Rake
      const clearExistingRows = (sheet) => {
        const data = sheet.getDataRange().getValues();
        if (data.length <= 1) return;
        const headers = data[0];
        const dateIdx = headers.indexOf("Date");
        const rakeIdx = headers.indexOf("Rake No");
        if (dateIdx === -1 || rakeIdx === -1) return;

        for (let i = data.length - 1; i >= 1; i--) {
          const rowDate = formatDateCell(data[i][dateIdx]);
          const rowRake = String(data[i][rakeIdx] || "").trim();
          if (rowDate === dateStr && rowRake.toLowerCase() === rakeStr.toLowerCase()) {
            sheet.deleteRow(i + 1);
          }
        }
      };

      // 1) Sheet: "Arrival Report" (Defects)
      let sheet1 = getSheetCaseInsensitive(ss, "Arrival Report");
      if (!sheet1) {
        sheet1 = ss.insertSheet("Arrival Report");
        sheet1.appendRow(["Timestamp", "Date", "Rake No", "Train No", "Data Entered By", "Coach No", "Category", "Issue Description"]);
      }
      let headers1 = (sheet1.getLastColumn() > 0) ? sheet1.getRange(1, 1, 1, sheet1.getLastColumn()).getValues()[0] : [];
      if (headers1.length === 0) {
        headers1 = ["Timestamp", "Date", "Rake No", "Train No", "Data Entered By", "Coach No", "Category", "Issue Description"];
        sheet1.appendRow(headers1);
      } else {
        let catCol1 = headers1.indexOf("Category") !== -1 ? headers1.indexOf("Category") : headers1.indexOf("Defect Category");
        if (catCol1 === -1) {
          const issueColIdx = headers1.indexOf("Issue Description");
          if (issueColIdx !== -1) {
            // Insert column at position 7 so Category sits between Coach No and Issue Description
            sheet1.insertColumnBefore(issueColIdx + 1);
            sheet1.getRange(1, issueColIdx + 1).setValue("Category");
          } else {
            sheet1.getRange(1, headers1.length + 1).setValue("Category");
          }
          SpreadsheetApp.flush();
          headers1 = sheet1.getRange(1, 1, 1, sheet1.getLastColumn()).getValues()[0];
        }
      }
      clearExistingRows(sheet1);

      const dTsIdx = headers1.indexOf("Timestamp");
      const dDateIdx = headers1.indexOf("Date");
      const dRakeIdx = headers1.indexOf("Rake No");
      const dTrainIdx = headers1.indexOf("Train No");
      const dUserIdx = headers1.indexOf("Data Entered By");
      const dCoachIdx = headers1.indexOf("Coach No");
      const dCatIdx = headers1.indexOf("Category") !== -1 ? headers1.indexOf("Category") : headers1.indexOf("Defect Category");
      const dIssueIdx = headers1.indexOf("Issue Description");

      if (defects.length > 0) {
        defects.forEach(d => {
          let row = new Array(headers1.length).fill("");
          if (dTsIdx !== -1) row[dTsIdx] = timestamp;
          if (dDateIdx !== -1) row[dDateIdx] = dateStr;
          if (dRakeIdx !== -1) row[dRakeIdx] = rakeStr;
          if (dTrainIdx !== -1) row[dTrainIdx] = trainStr;
          if (dUserIdx !== -1) row[dUserIdx] = enteredBy;
          if (dCoachIdx !== -1) row[dCoachIdx] = d.CoachNo || "";
          if (dCatIdx !== -1) row[dCatIdx] = d.Category || "";
          if (dIssueIdx !== -1) row[dIssueIdx] = d.IssueDescription || "";
          sheet1.appendRow(row);
        });
      } else {
        let row = new Array(headers1.length).fill("");
        if (dTsIdx !== -1) row[dTsIdx] = timestamp;
        if (dDateIdx !== -1) row[dDateIdx] = dateStr;
        if (dRakeIdx !== -1) row[dRakeIdx] = rakeStr;
        if (dTrainIdx !== -1) row[dTrainIdx] = trainStr;
        if (dUserIdx !== -1) row[dUserIdx] = enteredBy;
        if (dCoachIdx !== -1) row[dCoachIdx] = "NIL";
        if (dIssueIdx !== -1) row[dIssueIdx] = "No Defects Reported";
        sheet1.appendRow(row);
      }

      // 2) Sheet: "Rail Madad"
      let sheet2 = getSheetCaseInsensitive(ss, "Rail Madad");
      if (!sheet2) {
        sheet2 = ss.insertSheet("Rail Madad");
        sheet2.appendRow(["Timestamp", "Date", "Rake No", "Train No", "Data Entered By", "Coach No", "Seat No", "RM Reference No", "Main Category", "Sub Category", "Complaint Description", "Action Taken Enroute"]);
      }
      let headers2 = (sheet2.getLastColumn() > 0) ? sheet2.getRange(1, 1, 1, sheet2.getLastColumn()).getValues()[0] : [];
      if (headers2.length === 0) {
        headers2 = ["Timestamp", "Date", "Rake No", "Train No", "Data Entered By", "Coach No", "Seat No", "RM Reference No", "Main Category", "Sub Category", "Complaint Description", "Action Taken Enroute"];
        sheet2.appendRow(headers2);
      } else {
        let seatCol = headers2.indexOf("Seat No") !== -1 ? headers2.indexOf("Seat No") : headers2.indexOf("Seat Number");
        if (seatCol === -1) {
          const coachColIdx = headers2.indexOf("Coach No");
          if (coachColIdx !== -1) {
            sheet2.insertColumnAfter(coachColIdx + 1);
            sheet2.getRange(1, coachColIdx + 2).setValue("Seat No");
          } else {
            sheet2.getRange(1, headers2.length + 1).setValue("Seat No");
          }
          SpreadsheetApp.flush();
          headers2 = sheet2.getRange(1, 1, 1, sheet2.getLastColumn()).getValues()[0];
        }
      }
      clearExistingRows(sheet2);

      const rmTsIdx = headers2.indexOf("Timestamp");
      const rmDateIdx = headers2.indexOf("Date");
      const rmRakeIdx = headers2.indexOf("Rake No");
      const rmTrainIdx = headers2.indexOf("Train No");
      const rmUserIdx = headers2.indexOf("Data Entered By");
      const rmCoachIdx = headers2.indexOf("Coach No");
      const rmSeatIdx = headers2.indexOf("Seat No") !== -1 ? headers2.indexOf("Seat No") : headers2.indexOf("Seat Number");
      const rmRefIdx = headers2.indexOf("RM Reference No");
      const rmMainCatIdx = headers2.indexOf("Main Category");
      const rmSubCatIdx = headers2.indexOf("Sub Category");
      const rmDescIdx = headers2.indexOf("Complaint Description");
      const rmActIdx = headers2.indexOf("Action Taken Enroute");

      if (railMadad.length > 0) {
        railMadad.forEach(rm => {
          const rowData = new Array(headers2.length).fill("");
          if (rmTsIdx !== -1) rowData[rmTsIdx] = timestamp;
          if (rmDateIdx !== -1) rowData[rmDateIdx] = dateStr;
          if (rmRakeIdx !== -1) rowData[rmRakeIdx] = rakeStr;
          if (rmTrainIdx !== -1) rowData[rmTrainIdx] = trainStr;
          if (rmUserIdx !== -1) rowData[rmUserIdx] = enteredBy;
          if (rmCoachIdx !== -1) rowData[rmCoachIdx] = rm.CoachNo || "";
          if (rmSeatIdx !== -1) rowData[rmSeatIdx] = rm.SeatNo || "";
          if (rmRefIdx !== -1) rowData[rmRefIdx] = rm.RMReferenceNo || "";
          if (rmMainCatIdx !== -1) rowData[rmMainCatIdx] = rm.MainCategory || "";
          if (rmSubCatIdx !== -1) rowData[rmSubCatIdx] = rm.SubCategory || "";
          if (rmDescIdx !== -1) rowData[rmDescIdx] = rm.ComplaintDescription || "";
          if (rmActIdx !== -1) rowData[rmActIdx] = rm.ActionTaken || "";
          sheet2.appendRow(rowData);
        });
      }

      // 3) Sheet: "Detentions"
      let sheet3 = getSheetCaseInsensitive(ss, "Detentions");
      if (!sheet3) {
        sheet3 = ss.insertSheet("Detentions");
        sheet3.appendRow(["Timestamp", "Date", "Rake No", "Train No", "Data Entered By", "Coach No", "Station", "Time From", "Time To", "Total Detention", "Category", "Issue Description", "Action Taken"]);
      }
      let headers3 = (sheet3.getLastColumn() > 0) ? sheet3.getRange(1, 1, 1, sheet3.getLastColumn()).getValues()[0] : [];
      if (headers3.length === 0) {
        headers3 = ["Timestamp", "Date", "Rake No", "Train No", "Data Entered By", "Coach No", "Station", "Time From", "Time To", "Total Detention", "Category", "Issue Description", "Action Taken"];
        sheet3.appendRow(headers3);
      } else {
        let dtCatCol = headers3.indexOf("Category") !== -1 ? headers3.indexOf("Category") : headers3.indexOf("Detention Category");
        if (dtCatCol === -1) {
          const issueColIdx = headers3.indexOf("Issue Description");
          if (issueColIdx !== -1) {
            sheet3.insertColumnBefore(issueColIdx + 1);
            sheet3.getRange(1, issueColIdx + 1).setValue("Category");
          } else {
            sheet3.getRange(1, headers3.length + 1).setValue("Category");
          }
          SpreadsheetApp.flush();
          headers3 = sheet3.getRange(1, 1, 1, sheet3.getLastColumn()).getValues()[0];
        }
      }
      clearExistingRows(sheet3);

      const dtTsIdx = headers3.indexOf("Timestamp");
      const dtDateIdx = headers3.indexOf("Date");
      const dtRakeIdx = headers3.indexOf("Rake No");
      const dtTrainIdx = headers3.indexOf("Train No");
      const dtUserIdx = headers3.indexOf("Data Entered By");
      const dtCoachIdx = headers3.indexOf("Coach No");
      const dtStnIdx = headers3.indexOf("Station");
      const dtFromIdx = headers3.indexOf("Time From");
      const dtToIdx = headers3.indexOf("Time To");
      const dtTotalIdx = headers3.indexOf("Total Detention");
      const dtCatIdx = headers3.indexOf("Category") !== -1 ? headers3.indexOf("Category") : headers3.indexOf("Detention Category");
      const dtDescIdx = headers3.indexOf("Issue Description");
      const dtActIdx = headers3.indexOf("Action Taken");

      if (detentions.length > 0) {
        detentions.forEach(dt => {
          let row = new Array(headers3.length).fill("");
          if (dtTsIdx !== -1) row[dtTsIdx] = timestamp;
          if (dtDateIdx !== -1) row[dtDateIdx] = dateStr;
          if (dtRakeIdx !== -1) row[dtRakeIdx] = rakeStr;
          if (dtTrainIdx !== -1) row[dtTrainIdx] = trainStr;
          if (dtUserIdx !== -1) row[dtUserIdx] = enteredBy;
          if (dtCoachIdx !== -1) row[dtCoachIdx] = dt.CoachNo || "";
          if (dtStnIdx !== -1) row[dtStnIdx] = dt.Station || "";
          if (dtFromIdx !== -1) row[dtFromIdx] = dt.TimeFrom || "";
          if (dtToIdx !== -1) row[dtToIdx] = dt.TimeTo || "";
          if (dtTotalIdx !== -1) row[dtTotalIdx] = dt.TotalDetention || "";
          if (dtCatIdx !== -1) row[dtCatIdx] = dt.Category || "";
          if (dtDescIdx !== -1) row[dtDescIdx] = dt.IssueDescription || "";
          if (dtActIdx !== -1) row[dtActIdx] = dt.ActionTaken || "";
          sheet3.appendRow(row);
        });
      }

      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        message: "Saved successfully to 3 Google Sheets (Arrival Report, Rail Madad, Detentions)"
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // =========================================================================
    // 2. SAVE MAINTENANCE REMARKS: Saves new remarks & updates pending defects
    // =========================================================================
    if (request.action === "save_maintenance_remarks") {
      const basic = request.basic || {};
      const dateStr = formatDateCell(basic.Date);
      const rakeStr = String(basic.RakeNo || "").trim();
      const trainStr = String(basic.TrainNo || "").trim();
      const sseStr = String(basic.SseName || "").trim();
      const timestamp = String(basic.Timestamp || Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss"));
      const rawRemarks = request.remarks || [];
      const remarks = rawRemarks.filter(rem => {
        if (!rem) return false;
        const c = String(rem.CoachNo || "").trim().toLowerCase();
        const d = String(rem.DefectDescription || "").trim().toLowerCase();
        const mc = String(rem.MainCategory || "").trim();
        const sc = String(rem.SubCategory || "").trim();
        if (c === "nil" || c === "none" || c === "-") return false;
        if (!mc && !sc && (!d || d === "nil" || d === "no maintenance remarks reported")) return false;
        return true;
      });
      const pendingUpdates = request.pendingUpdates || [];

      let sheet = getSheetCaseInsensitive(ss, "Maintenance Remarks");
      const requiredHeaders = [
        "Timestamp", "Date", "Rake No", "Train No", "SSE Name",
        "Coach No", "Defect Main Category", "Defect Sub Category", "Make",
        "Defect Description", "Attention Given", "Attention Status", "Attended Date", "Defect Id"
      ];

      if (!sheet) {
        sheet = ss.insertSheet("Maintenance Remarks");
        sheet.appendRow(requiredHeaders);
        SpreadsheetApp.flush();
      } else if (sheet.getDataRange().getValues().length === 0) {
        sheet.appendRow(requiredHeaders);
        SpreadsheetApp.flush();
      } else {
        // Ensure "Make", "Attention Status", "Attended Date" and "Defect Id" exist in headers
        let currentHeaders = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0].map(h => String(h || "").trim());
        let currentHeadersLower = currentHeaders.map(h => h.toLowerCase());
        if (currentHeadersLower.findIndex(h => h.includes("make")) === -1) {
          sheet.getRange(1, currentHeaders.length + 1).setValue("Make");
          currentHeaders.push("Make");
          currentHeadersLower.push("make");
        }
        if (currentHeadersLower.findIndex(h => h.includes("status")) === -1) {
          sheet.getRange(1, currentHeaders.length + 1).setValue("Attention Status");
          currentHeaders.push("Attention Status");
          currentHeadersLower.push("attention status");
        }
        if (currentHeadersLower.findIndex(h => h.includes("attended date") || (h.includes("attended") && h.includes("date"))) === -1) {
          sheet.getRange(1, currentHeaders.length + 1).setValue("Attended Date");
          currentHeaders.push("Attended Date");
          currentHeadersLower.push("attended date");
        }
        if (currentHeadersLower.findIndex(h => h.includes("defect id") || h === "id") === -1) {
          sheet.getRange(1, currentHeaders.length + 1).setValue("Defect Id");
          currentHeaders.push("Defect Id");
          currentHeadersLower.push("defect id");
        }
        SpreadsheetApp.flush();
      }

      // 1. Process Pending Updates (updates fields, status & attended date)
      if (pendingUpdates.length > 0) {
        const fullData = sheet.getDataRange().getValues();
        const headerRow = fullData[0].map(h => String(h || "").trim().toLowerCase());
        const coachColIdx = headerRow.findIndex(h => h.includes("coach"));
        const mainCatColIdx = headerRow.findIndex(h => h.includes("main"));
        const subCatColIdx = headerRow.findIndex(h => h.includes("sub"));
        const makeColIdx = headerRow.findIndex(h => h.includes("make"));
        const descColIdx = headerRow.findIndex(h => h.includes("desc"));
        const actionColIdx = headerRow.findIndex(h => h.includes("attention given") || (h.includes("attention") && !h.includes("status")) || h.includes("action"));
        const statusColIdx = headerRow.findIndex(h => h.includes("status"));
        const attendedDateColIdx = headerRow.findIndex(h => h.includes("attended date") || (h.includes("attended") && h.includes("date")));
        const idColIdx = headerRow.findIndex(h => h.includes("defect id") || h === "id");

        pendingUpdates.forEach(upd => {
          let targetRowIndex = -1;

          // Check by RowNumber if valid
          if (upd.RowNumber && upd.RowNumber > 1 && upd.RowNumber <= fullData.length) {
            targetRowIndex = upd.RowNumber;
          }

          // Fallback search by DefectId
          if (targetRowIndex === -1 && upd.DefectId) {
            for (let r = 1; r < fullData.length; r++) {
              const rId = idColIdx !== -1 ? String(fullData[r][idColIdx] || "").trim() : "";
              if (rId === upd.DefectId) {
                targetRowIndex = r + 1;
                break;
              }
            }
          }

          if (targetRowIndex !== -1) {
            if (coachColIdx !== -1 && upd.CoachNo !== undefined) {
              sheet.getRange(targetRowIndex, coachColIdx + 1).setValue(upd.CoachNo);
            }
            if (mainCatColIdx !== -1 && upd.MainCategory !== undefined) {
              sheet.getRange(targetRowIndex, mainCatColIdx + 1).setValue(upd.MainCategory);
            }
            if (subCatColIdx !== -1 && upd.SubCategory !== undefined) {
              sheet.getRange(targetRowIndex, subCatColIdx + 1).setValue(upd.SubCategory);
            }
            if (makeColIdx !== -1 && upd.Make !== undefined) {
              sheet.getRange(targetRowIndex, makeColIdx + 1).setValue(upd.Make);
            }
            if (descColIdx !== -1 && upd.DefectDescription !== undefined) {
              sheet.getRange(targetRowIndex, descColIdx + 1).setValue(upd.DefectDescription);
            }
            if (actionColIdx !== -1 && upd.AttentionGiven !== undefined) {
              sheet.getRange(targetRowIndex, actionColIdx + 1).setValue(upd.AttentionGiven);
            }
            if (statusColIdx !== -1 && upd.AttentionStatus !== undefined) {
              sheet.getRange(targetRowIndex, statusColIdx + 1).setValue(upd.AttentionStatus);
            }
            if (attendedDateColIdx !== -1) {
              if (upd.AttentionStatus === "Attended") {
                sheet.getRange(targetRowIndex, attendedDateColIdx + 1).setValue(upd.AttendedDate || dateStr);
              } else {
                sheet.getRange(targetRowIndex, attendedDateColIdx + 1).setValue("");
              }
            }
          }
        });
        SpreadsheetApp.flush();
      }

      // 2. Clear existing records for this Date + Rake
      const dataAfter = sheet.getDataRange().getValues();
      if (dataAfter.length > 1) {
        const sheetHeaders = dataAfter[0].map(h => String(h || "").trim().toLowerCase());
        const dateIdx = sheetHeaders.findIndex(h => h === "date");
        const rakeIdx = sheetHeaders.findIndex(h => h.includes("rake"));
        if (dateIdx !== -1 && rakeIdx !== -1) {
          for (let i = dataAfter.length - 1; i >= 1; i--) {
            const rowDate = formatDateCell(dataAfter[i][dateIdx]);
            const rowRake = String(dataAfter[i][rakeIdx] || "").trim();
            if (rowDate === dateStr && rowRake.toLowerCase() === rakeStr.toLowerCase()) {
              sheet.deleteRow(i + 1);
            }
          }
        }
      }

      // 3. Append new remarks for this Date + Rake
      const finalHeaders = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0].map(h => String(h || "").trim().toLowerCase());

      function buildMaintRow(item, genId) {
        if (finalHeaders.length === 0) {
          const isPend = (item.AttentionStatus === "Pending");
          const attDate = isPend ? "" : dateStr;
          return [
            timestamp, dateStr, rakeStr, trainStr, sseStr,
            item.CoachNo || "", item.MainCategory || "", item.SubCategory || "", item.Make || "",
            item.DefectDescription || "", item.AttentionGiven || "", item.AttentionStatus || "Attended",
            attDate, genId
          ];
        }
        const row = new Array(finalHeaders.length).fill("");
        finalHeaders.forEach((h, col) => {
          if (h.includes("time")) row[col] = timestamp;
          else if (h === "date" || h === "defect date" || (h.includes("date") && !h.includes("attended"))) row[col] = dateStr;
          else if (h.includes("rake")) row[col] = rakeStr;
          else if (h.includes("train")) row[col] = trainStr;
          else if (h.includes("sse") || (h.includes("name") && !h.includes("cat"))) row[col] = sseStr;
          else if (h.includes("coach")) row[col] = item.CoachNo || "";
          else if (h.includes("main")) row[col] = item.MainCategory || "";
          else if (h.includes("sub")) row[col] = item.SubCategory || "";
          else if (h.includes("make")) row[col] = item.Make || "";
          else if (h.includes("desc")) row[col] = item.DefectDescription || "";
          else if (h.includes("attention given") || (h.includes("attention") && !h.includes("status")) || h.includes("action")) row[col] = item.AttentionGiven || "";
          else if (h.includes("status")) row[col] = item.AttentionStatus || "Attended";
          else if (h.includes("attended") && h.includes("date")) {
            row[col] = (item.AttentionStatus === "Pending") ? "" : dateStr;
          }
          else if (h.includes("defect id") || h === "id") row[col] = genId;
        });
        return row;
      }

      if (remarks.length > 0) {
        remarks.forEach((rem, rIdx) => {
          const genId = rem.DefectId || ("DEF_" + new Date().getTime() + "_" + rIdx);
          sheet.appendRow(buildMaintRow(rem, genId));
        });
      }

      const msgText = remarks.length > 0
        ? `Saved ${remarks.length} remark(s) and updated ${pendingUpdates.length} pending defect(s) for ${rakeStr} on ${dateStr}`
        : (pendingUpdates.length > 0
          ? `Updated ${pendingUpdates.length} pending defect(s) for ${rakeStr} on ${dateStr} (no new NIL entry added)`
          : `Maintenance remarks are NIL — no entry added to Google Sheet for ${rakeStr} on ${dateStr}`);

      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        message: msgText,
        count: remarks.length,
        pendingUpdated: pendingUpdates.length
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // =========================================================================
    // 5. SAVE RAIL MADAD FEEDBACK: Sync feedback/depot remarks to "Rail Madad" sheet
    // =========================================================================
    if (request.action === "save_rail_madad_feedback") {
      const basic = request.basic || {};
      const dateStr = formatDateCell(basic.Date);
      const rakeStr = String(basic.RakeNo || "").trim();
      const trainStr = String(basic.TrainNo || "").trim();
      const staffName = String(basic.StaffName || "").trim();
      const sseStr = String(basic.SseName || "").trim();
      const timestamp = String(basic.Timestamp || Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss"));
      const railMadad = request.railMadad || [];

      let sheet = getSheetCaseInsensitive(ss, "Rail Madad");
      if (!sheet) {
        sheet = ss.insertSheet("Rail Madad");
        sheet.appendRow([
          "Timestamp", "Date", "Rake No", "Train No", "Data Entered By",
          "Coach No", "Seat No", "RM Reference No", "Main Category", "Sub Category",
          "Complaint Description", "Action Taken Enroute", "Depot Attention Remarks", "Name of the SSE"
        ]);
        SpreadsheetApp.flush();
      }

      // Check and add columns to headers if not present
      let currentHeaders = (sheet.getLastColumn() > 0) ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(h => String(h || "").trim()) : [];
      let currentHeadersLower = currentHeaders.map(h => h.toLowerCase());

      if (currentHeaders.length === 0) {
        currentHeaders = [
          "Timestamp", "Date", "Rake No", "Train No", "Data Entered By",
          "Coach No", "Seat No", "RM Reference No", "Main Category", "Sub Category",
          "Complaint Description", "Action Taken Enroute", "Depot Attention Remarks", "Name of the SSE"
        ];
        sheet.appendRow(currentHeaders);
        SpreadsheetApp.flush();
      } else {
        let changed = false;
        if (currentHeadersLower.indexOf("seat no") === -1 && currentHeadersLower.indexOf("seat number") === -1) {
          const coachColIdx = currentHeadersLower.indexOf("coach no");
          if (coachColIdx !== -1) {
            sheet.insertColumnAfter(coachColIdx + 1);
            sheet.getRange(1, coachColIdx + 2).setValue("Seat No");
          } else {
            sheet.getRange(1, currentHeaders.length + 1).setValue("Seat No");
          }
          changed = true;
        }
        if (changed) {
          SpreadsheetApp.flush();
          currentHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(h => String(h || "").trim());
          currentHeadersLower = currentHeaders.map(h => h.toLowerCase());
        }

        if (currentHeadersLower.findIndex(h => h.includes("depot")) === -1) {
          sheet.getRange(1, currentHeaders.length + 1).setValue("Depot Attention Remarks");
          currentHeaders.push("Depot Attention Remarks");
          currentHeadersLower.push("depot attention remarks");
        }
        if (currentHeadersLower.findIndex(h => h.includes("sse")) === -1) {
          sheet.getRange(1, currentHeaders.length + 1).setValue("Name of the SSE");
          currentHeaders.push("Name of the SSE");
          currentHeadersLower.push("name of the sse");
        }
        SpreadsheetApp.flush();
      }

      // Re-read headers and indices
      const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(h => String(h || "").trim());
      const tsIdx = headers.indexOf("Timestamp");
      const dateIdx = headers.indexOf("Date");
      const rakeIdx = headers.indexOf("Rake No");
      const trainIdx = headers.indexOf("Train No");
      const userIdx = headers.indexOf("Data Entered By");
      const coachIdx = headers.indexOf("Coach No");
      const seatIdx = headers.findIndex(h => h.toLowerCase().includes("seat"));
      const refIdx = headers.findIndex(h => h.toLowerCase().includes("rm reference") || h.toLowerCase() === "rm ref");
      const mainCatIdx = headers.indexOf("Main Category");
      const subCatIdx = headers.indexOf("Sub Category");
      const descIdx = headers.indexOf("Complaint Description");
      const actIdx = headers.indexOf("Action Taken Enroute");
      const depotIdx = headers.findIndex(h => h.toLowerCase().includes("depot"));
      const sseIdx = headers.findIndex(h => h.toLowerCase().includes("sse"));

      const allData = sheet.getDataRange().getValues();
      const allDisplayData = sheet.getDataRange().getDisplayValues();
      let updatedCount = 0;
      let addedCount = 0;
      const matchedRowIndices = new Set();
      const duplicateRowIndices = [];

      function normalizeRef(val) {
        if (val === null || val === undefined) return "";
        let s = String(val).trim();
        if (s.endsWith(".0")) s = s.slice(0, -2);
        return s.replace(/\s+/g, "").toLowerCase();
      }

      // Build instant O(1) hash map of RM Reference No -> row indices in a single memory pass
      const refRowMap = new Map();
      if (refIdx !== -1) {
        for (let r = 1; r < allData.length; r++) {
          const rowRef = normalizeRef(allData[r][refIdx]);
          if (rowRef) {
            if (!refRowMap.has(rowRef)) {
              refRowMap.set(rowRef, []);
            }
            refRowMap.get(rowRef).push(r);
          }
        }
      }

      railMadad.forEach(rm => {
        const rmRef = String(rm.RMReferenceNo || "").trim();
        const cleanRmRef = normalizeRef(rmRef);
        const rmCoach = String(rm.CoachNo || "").trim();
        const rmDesc = String(rm.ComplaintDescription || "").trim();
        const rmDepot = String(rm.DepotAttention || rm.PitlineAttention || "").trim();

        let matchedRowIdx = -1;

        // 1. PRIMARY MATCH: Instant O(1) Map lookup by unique RM Reference No
        if (cleanRmRef && refRowMap.has(cleanRmRef)) {
          const rowList = refRowMap.get(cleanRmRef);
          for (let k = 0; k < rowList.length; k++) {
            const r = rowList[k];
            if (matchedRowIdx === -1 && !matchedRowIndices.has(r)) {
              matchedRowIdx = r;
            } else {
              duplicateRowIndices.push(r);
            }
          }
        }

        // 2. FALLBACK MATCH: If RM Reference No was empty, match by Date + Rake + Coach + Description
        if (matchedRowIdx === -1 && !cleanRmRef) {
          for (let r = 1; r < allData.length; r++) {
            if (matchedRowIndices.has(r)) continue;

            const row = allData[r];
            const displayRow = allDisplayData[r] || [];
            const rowDate = (displayRow[dateIdx] ? formatDateCell(displayRow[dateIdx], ss) : "") || formatDateCell(row[dateIdx], ss);
            const rowRake = String(row[rakeIdx] || displayRow[rakeIdx] || "").trim();

            if (rowDate === dateStr && (!rakeStr || rowRake.toLowerCase() === rakeStr.toLowerCase())) {
              const rowCoach = coachIdx !== -1 ? String(row[coachIdx] || "").trim() : "";
              const rowDesc = descIdx !== -1 ? String(row[descIdx] || "").trim() : "";

              if (rmCoach && rowCoach && rmCoach.toLowerCase() === rowCoach.toLowerCase()) {
                if (rmDesc && rowDesc && (rmDesc.toLowerCase() === rowDesc.toLowerCase() || rowDesc.toLowerCase().includes(rmDesc.toLowerCase()) || rmDesc.toLowerCase().includes(rowDesc.toLowerCase()))) {
                  matchedRowIdx = r;
                  break;
                }
              }
            }
          }
        }

        if (matchedRowIdx !== -1) {
          // Entry ALREADY SAVED in sheet: Overwrite any changes using 1 single batch write!
          matchedRowIndices.add(matchedRowIdx);
          const sheetRowNum = matchedRowIdx + 1;

          const targetRow = allData[matchedRowIdx].slice();
          while (targetRow.length < headers.length) targetRow.push("");

          if (dateIdx !== -1 && dateStr) targetRow[dateIdx] = dateStr;
          if (rakeIdx !== -1 && rakeStr) targetRow[rakeIdx] = rakeStr;
          if (trainIdx !== -1 && trainStr) targetRow[trainIdx] = trainStr;
          if (userIdx !== -1 && (staffName || sseStr)) targetRow[userIdx] = staffName || sseStr;
          if (coachIdx !== -1 && rm.CoachNo) targetRow[coachIdx] = rm.CoachNo;
          if (seatIdx !== -1 && rm.SeatNo !== undefined) targetRow[seatIdx] = rm.SeatNo || "";
          if (refIdx !== -1 && rm.RMReferenceNo) targetRow[refIdx] = rm.RMReferenceNo;
          if (mainCatIdx !== -1 && rm.MainCategory) targetRow[mainCatIdx] = rm.MainCategory;
          if (subCatIdx !== -1 && rm.SubCategory) targetRow[subCatIdx] = rm.SubCategory;
          if (descIdx !== -1 && rm.ComplaintDescription) targetRow[descIdx] = rm.ComplaintDescription;
          if (actIdx !== -1 && rm.ActionTaken) targetRow[actIdx] = rm.ActionTaken;
          if (depotIdx !== -1) targetRow[depotIdx] = rmDepot;
          if (sseIdx !== -1 && sseStr) targetRow[sseIdx] = sseStr;
          if (tsIdx !== -1 && timestamp) targetRow[tsIdx] = timestamp;

          // Single batch update for the entire row instead of multiple individual cell calls
          sheet.getRange(sheetRowNum, 1, 1, targetRow.length).setValues([targetRow]);

          updatedCount++;
        } else {
          // New entry not available in sheet: append new row
          const newRow = new Array(headers.length).fill("");
          if (tsIdx !== -1) newRow[tsIdx] = timestamp;
          if (dateIdx !== -1) newRow[dateIdx] = dateStr;
          if (rakeIdx !== -1) newRow[rakeIdx] = rakeStr;
          if (trainIdx !== -1) newRow[trainIdx] = trainStr;
          if (userIdx !== -1) newRow[userIdx] = staffName || sseStr;
          if (coachIdx !== -1) newRow[coachIdx] = rm.CoachNo || "";
          if (seatIdx !== -1) newRow[seatIdx] = rm.SeatNo || "";
          if (refIdx !== -1) newRow[refIdx] = rm.RMReferenceNo || "";
          if (mainCatIdx !== -1) newRow[mainCatIdx] = rm.MainCategory || "";
          if (subCatIdx !== -1) newRow[subCatIdx] = rm.SubCategory || "";
          if (descIdx !== -1) newRow[descIdx] = rm.ComplaintDescription || "";
          if (actIdx !== -1) newRow[actIdx] = rm.ActionTaken || "";
          if (depotIdx !== -1) newRow[depotIdx] = rmDepot;
          if (sseIdx !== -1) newRow[sseIdx] = sseStr;

          sheet.appendRow(newRow);
          addedCount++;
        }
      });

      // Purge any preexisting duplicate rows for the same RM Reference No (from bottom to top)
      let purgedCount = 0;
      if (duplicateRowIndices.length > 0) {
        const uniqueDups = Array.from(new Set(duplicateRowIndices)).sort((a, b) => b - a);
        uniqueDups.forEach(rIdx => {
          sheet.deleteRow(rIdx + 1);
          purgedCount++;
        });
      }

      SpreadsheetApp.flush();

      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        message: `Rail Madad feedback synced to sheet successfully (${updatedCount} updated, ${addedCount} added${purgedCount > 0 ? `, ${purgedCount} duplicate(s) purged` : ''}).`,
        updated: updatedCount,
        added: addedCount,
        purged: purgedCount
      })).setMimeType(ContentService.MimeType.JSON);
    }
    // =========================================================================
    // 2. STANDARD TEMPERATURE DATA POST
    // =========================================================================
    const trainName = request.train;
    const rowData = request.rowData;

    if (!trainName) {
      return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "Train not specified" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    let sheet = getSheetCaseInsensitive(ss, trainName);
    if (!sheet) {
      sheet = ss.insertSheet(trainName);
    }

    const allData = sheet.getDataRange().getValues();
    const headers = allData.length > 0 ? allData[0] : [];

    let dateIndex = headers.indexOf("Date");
    let stationIndex = headers.indexOf("Station");
    let rowIndexToUpdate = -1;

    // Check if a record already exists for this Date and Station
    if (dateIndex !== -1 && stationIndex !== -1 && allData.length > 1) {
      for (let i = 1; i < allData.length; i++) {
        let sheetDateStr = formatDateCell(allData[i][dateIndex]);
        if (sheetDateStr === String(rowData["Date"]).trim() &&
          String(allData[i][stationIndex]).trim() === String(rowData["Station"]).trim()) {
          rowIndexToUpdate = i + 1;
          break;
        }
      }
    }

    let newRow = [];
    if (headers.length > 0) {
      let updatedHeaders = [...headers];
      let headersChanged = false;

      Object.keys(rowData).forEach(key => {
        if (!updatedHeaders.includes(key)) {
          updatedHeaders.push(key);
          headersChanged = true;
        }
      });

      if (headersChanged) {
        sheet.getRange(1, 1, 1, updatedHeaders.length).setValues([updatedHeaders]);
      }

      newRow = updatedHeaders.map(header => rowData[header] !== undefined ? rowData[header] : "");
    } else {
      const newHeaders = Object.keys(rowData);
      sheet.appendRow(newHeaders);
      newRow = Object.values(rowData);
    }

    if (rowIndexToUpdate !== -1) {
      sheet.getRange(rowIndexToUpdate, 1, 1, newRow.length).setValues([newRow]);
      return ContentService.createTextOutput(JSON.stringify({ status: "success", message: "Record updated successfully" }))
        .setMimeType(ContentService.MimeType.JSON);
    } else {
      sheet.appendRow(newRow);
      return ContentService.createTextOutput(JSON.stringify({ status: "success", message: "New record added successfully" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Handles CORS preflight requests
function doOptions(e) {
  return ContentService.createTextOutput("")
    .setMimeType(ContentService.MimeType.JSON);
}

// ============================================================================
// AUTOMATED DAILY FULL-SPREADSHEET BACKUP TO GOOGLE DRIVE FOLDER
// ============================================================================
const MASTER_BACKUP_CONFIG = {
  FOLDER_ID: "14M_5CCCeBDPqWwL5frJjiE1NigGGMT0F",
  FOLDER_NAME: "back up VB master data app",
  TIMEZONE: "Asia/Kolkata",
  BACKUP_HOUR_IST: 23 // Runs daily between 11:00 PM - 12:00 AM IST
};

function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu("💾 Master Backup")
      .addItem("Take Backup Copy Now", "backupMasterSpreadsheetManual")
      .addSeparator()
      .addItem("Install Daily Auto-Backup Trigger", "setupMasterBackupTriggerMenu")
      .addItem("Remove Daily Auto-Backup Trigger", "removeMasterBackupTriggerMenu")
      .addToUi();
  } catch (e) { }
}

function getOrCreateMasterBackupFolder_() {
  if (MASTER_BACKUP_CONFIG.FOLDER_ID) {
    try {
      const folder = DriveApp.getFolderById(MASTER_BACKUP_CONFIG.FOLDER_ID);
      if (folder && !folder.isTrashed()) {
        return folder;
      }
    } catch (err) {
      Logger.log("Backup folder lookup by ID failed, falling back to folder name: " + err);
    }
  }

  const folders = DriveApp.getFoldersByName(MASTER_BACKUP_CONFIG.FOLDER_NAME);
  while (folders.hasNext()) {
    const f = folders.next();
    if (!f.isTrashed()) return f;
  }

  return DriveApp.createFolder(MASTER_BACKUP_CONFIG.FOLDER_NAME);
}

/**
 * Creates a full copy of the entire spreadsheet inside the Drive backup folder,
 * named "<Original Spreadsheet Name>_<DD-MM-YYYY>".
 * Replaces any earlier copy from the same date so each day has one clean backup.
 */
function backupMasterSpreadsheetNow() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error("No active spreadsheet bound to this Apps Script project.");
  }

  SpreadsheetApp.flush();

  const sourceFile = DriveApp.getFileById(ss.getId());
  const originalName = String(ss.getName() || "VB master data APP").trim();
  const dateStamp = Utilities.formatDate(new Date(), MASTER_BACKUP_CONFIG.TIMEZONE, "dd-MM-yyyy");
  const backupName = originalName + "_" + dateStamp;
  const backupFolder = getOrCreateMasterBackupFolder_();

  // If a backup for today already exists in the folder, trash the older same-day copy first
  const existingFiles = backupFolder.getFilesByName(backupName);
  while (existingFiles.hasNext()) {
    const oldFile = existingFiles.next();
    if (!oldFile.isTrashed()) {
      oldFile.setTrashed(true);
    }
  }

  const copiedFile = sourceFile.makeCopy(backupName, backupFolder);
  Logger.log("Backup created: " + copiedFile.getName() + " in folder: " + backupFolder.getName() + " (" + copiedFile.getUrl() + ")");

  return {
    status: "success",
    fileName: copiedFile.getName(),
    fileId: copiedFile.getId(),
    fileUrl: copiedFile.getUrl(),
    folderName: backupFolder.getName(),
    folderUrl: backupFolder.getUrl()
  };
}

/**
 * Time-driven trigger target — runs automatically every day.
 */
function triggerDailyMasterBackup() {
  return backupMasterSpreadsheetNow();
}

/**
 * Run this ONCE from Apps Script Editor (or via Sheet Menu -> "💾 Master Backup")
 * to install the daily automatic backup trigger.
 */
function setupDailyMasterBackupTrigger() {
  removeDailyMasterBackupTrigger(true);

  ScriptApp.newTrigger("triggerDailyMasterBackup")
    .timeBased()
    .atHour(MASTER_BACKUP_CONFIG.BACKUP_HOUR_IST)
    .everyDays(1)
    .inTimezone(MASTER_BACKUP_CONFIG.TIMEZONE)
    .create();

  Logger.log("Daily auto-backup trigger installed for " + MASTER_BACKUP_CONFIG.BACKUP_HOUR_IST + ":00 IST.");
  return "Daily auto-backup trigger installed (" + MASTER_BACKUP_CONFIG.BACKUP_HOUR_IST + ":00 IST)";
}

function removeDailyMasterBackupTrigger(silent) {
  const triggers = ScriptApp.getProjectTriggers();
  let removed = 0;
  triggers.forEach(t => {
    if (t.getHandlerFunction() === "triggerDailyMasterBackup") {
      ScriptApp.deleteTrigger(t);
      removed++;
    }
  });
  if (!silent) {
    Logger.log("Removed " + removed + " backup trigger(s).");
  }
  return removed;
}

function backupMasterSpreadsheetManual() {
  const res = backupMasterSpreadsheetNow();
  SpreadsheetApp.getUi().alert(
    "Backup Created!\n\n" +
    "File: " + res.fileName + "\n" +
    "Folder: " + res.folderName + "\n\n" +
    res.fileUrl
  );
}

function setupMasterBackupTriggerMenu() {
  const msg = setupDailyMasterBackupTrigger();
  SpreadsheetApp.getUi().alert(
    msg + "\n\nFolder: " + MASTER_BACKUP_CONFIG.FOLDER_NAME + "\n" +
    "Daily copies will be saved as:\n<Spreadsheet Name>_<DD-MM-YYYY>"
  );
}

function removeMasterBackupTriggerMenu() {
  const removed = removeDailyMasterBackupTrigger(false);
  SpreadsheetApp.getUi().alert("Removed " + removed + " daily auto-backup trigger(s).");
}
