function checkPassword(providedPassword) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const passSheet = ss.getSheetByName("pass");
  if (!passSheet) return false;
  
  const actualPassword = passSheet.getRange("A2").getValue();
  return String(providedPassword) === String(actualPassword);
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

function doGet(e) {
  const providedPassword = e.parameter.password;
  
  if (!checkPassword(providedPassword)) {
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
    let basic = { Date: queryDate, RakeNo: queryRake, TrainNo: "", DataEnteredBy: "", SSEName: "" };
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
        const catIdx = headers.indexOf("Category");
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
        const descIdx = headers.indexOf("Issue Description");
        const actIdx = headers.indexOf("Action Taken");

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
              TimeFrom: fromIdx !== -1 ? String(row[fromIdx] || "").trim() : "",
              TimeTo: toIdx !== -1 ? String(row[toIdx] || "").trim() : "",
              TotalDetention: totalIdx !== -1 ? String(row[totalIdx] || "").trim() : "",
              IssueDescription: descIdx !== -1 ? String(row[descIdx] || "").trim() : "",
              ActionTaken: actIdx !== -1 ? String(row[actIdx] || "").trim() : ""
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
  // 2. GET DROPDOWN DATA: Reads columns from "drop down data" sheet
  // =========================================================================
  if (e.parameter.action === "get_dropdown_data") {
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
    let mainCatCol = headers.findIndex(h => h.includes("main") || h.includes("category"));
    let subCatCol = headers.findIndex(h => h.includes("sub"));

    if (trainCol === -1) trainCol = 0;
    if (rakeCol === -1) rakeCol = 1;
    if (mainCatCol === -1) mainCatCol = 2;
    if (subCatCol === -1) subCatCol = 3;

    const trainNos = [];
    const rakeNos = [];
    const mainCategories = [];
    const subCategories = [];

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
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      trainNos: trainNos,
      rakeNos: rakeNos,
      mainCategories: mainCategories,
      subCategories: subCategories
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
    
    if (!checkPassword(request.password)) {
      return ContentService.createTextOutput(JSON.stringify({ status: "unauthorized", message: "Incorrect password" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();

    const formatDateCell = (val) => {
      if (val instanceof Date) {
        return Utilities.formatDate(val, Session.getScriptTimeZone(), "yyyy-MM-dd");
      }
      return String(val || "").trim();
    };

    // =========================================================================
    // 1. SAVE ARRIVAL REPORT: Sync 3 sheets ("Arrival Report", "Rail Madad", "Detentions")
    // =========================================================================
    if (request.action === "save_arrival_report") {
      const basic = request.basic || {};
      const dateStr = String(basic.Date || "").trim();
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
      const headers1 = ["Timestamp", "Date", "Rake No", "Train No", "Data Entered By", "Coach No", "Issue Description"];
      let sheet1 = getSheetCaseInsensitive(ss, "Arrival Report");
      if (!sheet1) {
        sheet1 = ss.insertSheet("Arrival Report");
        sheet1.appendRow(headers1);
      } else if (sheet1.getDataRange().getValues().length === 0) {
        sheet1.appendRow(headers1);
      }
      clearExistingRows(sheet1);

      if (defects.length > 0) {
        defects.forEach(d => {
          sheet1.appendRow([timestamp, dateStr, rakeStr, trainStr, enteredBy, d.CoachNo || "", d.IssueDescription || ""]);
        });
      } else {
        sheet1.appendRow([timestamp, dateStr, rakeStr, trainStr, enteredBy, "NIL", "No Defects Reported"]);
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
      const headers3 = ["Timestamp", "Date", "Rake No", "Train No", "Data Entered By", "Coach No", "Station", "Time From", "Time To", "Total Detention", "Issue Description", "Action Taken"];
      let sheet3 = getSheetCaseInsensitive(ss, "Detentions");
      if (!sheet3) {
        sheet3 = ss.insertSheet("Detentions");
        sheet3.appendRow(headers3);
      } else if (sheet3.getDataRange().getValues().length === 0) {
        sheet3.appendRow(headers3);
      }
      clearExistingRows(sheet3);

      if (detentions.length > 0) {
        detentions.forEach(dt => {
          sheet3.appendRow([timestamp, dateStr, rakeStr, trainStr, enteredBy, dt.CoachNo || "", dt.Station || "", dt.TimeFrom || "", dt.TimeTo || "", dt.TotalDetention || "", dt.IssueDescription || "", dt.ActionTaken || ""]);
        });
      }

      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        message: "Saved successfully to 3 Google Sheets (Arrival Report, Rail Madad, Detentions)"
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
