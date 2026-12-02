/**
 * Google Apps Script — Penyimpanan Otomatis Jawaban Siswa
 * Aplikasi SAS Bahasa Lampung Kelas 9 (Anti-Curang)
 *
 * Cara pakai singkat:
 * 1. Buka Google Spreadsheet baru -> Ekstensi -> Apps Script
 * 2. Hapus kode lama, tempel seluruh kode ini, lalu Simpan (Ctrl/Cmd + S)
 * 3. Klik Terapkan (Deploy) -> Deployment baru -> Jenis: Aplikasi web
 *    - Jalankan sebagai: Saya (Me)
 *    - Yang memiliki akses: Siapa saja (Anyone)
 * 4. Salin URL Web App (/exec) yang muncul, lalu tempel di Panel Pengawas aplikasi.
 */

const SHEET_REKAP = "Rekap_Nilai";
const SHEET_DETAIL = "Detail_Jawaban_50_Soal";
const CAMERA_FOLDER_NAME = "SAS_Bukti_Kamera_Lampung9";
const TOTAL_SOAL = 50;

function getCameraFolder() {
  const folders = DriveApp.getFoldersByName(CAMERA_FOLDER_NAME);
  if (folders.hasNext()) {
    return folders.next();
  }
  return DriveApp.createFolder(CAMERA_FOLDER_NAME);
}

function aktifkanIzinGoogleDrive() {
  const folder = getCameraFolder();
  return "Izin Google Drive aktif! Folder bukti kamera: " + folder.getName();
}

function saveCameraToCache(id, snapshots) {
  try {
    const cache = CacheService.getScriptCache();
    const raw = JSON.stringify(snapshots || []);
    const chunkSize = 75000;
    const totalChunks = Math.ceil(raw.length / chunkSize);
    if (totalChunks > 10) return false;
    const batch = {};
    batch["cam_meta_" + id] = String(totalChunks);
    for (let i = 0; i < totalChunks; i++) {
      batch["cam_chunk_" + id + "_" + i] = raw.slice(i * chunkSize, (i + 1) * chunkSize);
    }
    cache.putAll(batch, 21600);
    return true;
  } catch (_) {
    return false;
  }
}

function loadCameraFromCache(id) {
  try {
    const cache = CacheService.getScriptCache();
    const countStr = cache.get("cam_meta_" + id);
    const totalChunks = parseInt(countStr || "0", 10);
    if (!totalChunks || totalChunks < 1) return [];
    const keys = [];
    for (let i = 0; i < totalChunks; i++) {
      keys.push("cam_chunk_" + id + "_" + i);
    }
    const map = cache.getAll(keys);
    let raw = "";
    for (let i = 0; i < totalChunks; i++) {
      const part = map["cam_chunk_" + id + "_" + i];
      if (!part) return [];
      raw += part;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function getOrCreateSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  let rekap = ss.getSheetByName(SHEET_REKAP);
  if (!rekap) {
    rekap = ss.insertSheet(SHEET_REKAP);
  }
  if (rekap.getLastRow() === 0) {
    const rekapHeaders = [
      "ID Pengiriman",
      "Waktu Selesai",
      "Nama Siswa",
      "Kelas",
      "Kode Masuk",
      "Skor",
      "Benar",
      "Terjawab",
      "Durasi (Detik)",
      "Pelanggaran Keluar",
      "Status Kirim",
      "Alasan Submit",
      "Ringkasan Pelanggaran",
      "Jawaban JSON"
    ];
    rekap.appendRow(rekapHeaders);
    rekap.getRange(1, 1, 1, rekapHeaders.length).setFontWeight("bold").setBackground("#0f4c5c").setFontColor("#ffffff");
    rekap.setFrozenRows(1);
  }

  let detail = ss.getSheetByName(SHEET_DETAIL);
  if (!detail) {
    detail = ss.insertSheet(SHEET_DETAIL);
  }
  if (detail.getLastRow() === 0) {
    const detailHeaders = ["ID Pengiriman", "Waktu Selesai", "Nama Siswa", "Kelas", "Skor"];
    for (let i = 1; i <= TOTAL_SOAL; i++) {
      detailHeaders.push("No. " + i);
    }
    detail.appendRow(detailHeaders);
    detail.getRange(1, 1, 1, detailHeaders.length).setFontWeight("bold").setBackground("#0f4c5c").setFontColor("#ffffff");
    detail.setFrozenRows(1);
  }

  return { ss, rekap, detail };
}

function buildIdRowMap(sheet) {
  const map = {};
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return map;
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    const id = String(ids[i][0] || "").trim();
    if (id) map[id] = i + 2;
  }
  return map;
}

function upsertSubmission(sheets, data, rekapMap, detailMap) {
  const { rekap, detail } = sheets;
  const id = String(data.id || "sub_" + Date.now() + "_" + Math.floor(Math.random() * 10000));
  const submittedAt = data.submittedAt || new Date().toISOString();
  const vCount = Number(data.exitViolationCount || 0);
  const statusLabel = data.autoSubmitted
    ? vCount >= 3
      ? "Auto-Submit (3x Pelanggaran)"
      : "Auto-Submit (Waktu Habis)"
    : "Normal";

  const violations = Array.isArray(data.violations) ? data.violations : [];
  const violationText =
    violations.length === 0
      ? "Bersih (0 pelanggaran)"
      : violations
          .map((v) => `[${v.timestamp || ""}] ${v.type === "exit" ? "Pelanggaran #" + v.strike : "Kamera"}: ${v.reason || ""}`)
          .join(" | ");

  const answersObj = data.answers && typeof data.answers === "object" ? data.answers : {};
  let jsonPayload = JSON.stringify({ answers: answersObj, violations: violations });
  if (jsonPayload.length > 48000) {
    jsonPayload = JSON.stringify({ answers: answersObj, violations: violations.slice(0, 20) });
  }

  const rekapRow = [
    id,
    submittedAt,
    data.studentName || "",
    data.studentClass || "",
    data.accessCode || "",
    Number(data.score || 0),
    Number(data.correctCount || 0),
    Number(data.answeredCount || 0),
    Number(data.durationUsedSeconds || 0),
    vCount,
    statusLabel,
    data.submitReason || "",
    violationText,
    jsonPayload
  ];

  const existingRekapRow = rekapMap[id] || -1;
  if (existingRekapRow > 0) {
    rekap.getRange(existingRekapRow, 1, 1, rekapRow.length).setValues([rekapRow]);
  } else {
    rekap.appendRow(rekapRow);
    rekapMap[id] = rekap.getLastRow();
  }

  const detailRow = [
    id,
    submittedAt,
    data.studentName || "",
    data.studentClass || "",
    Number(data.score || 0)
  ];
  for (let i = 1; i <= TOTAL_SOAL; i++) {
    detailRow.push(answersObj[String(i)] || answersObj[i] || "-");
  }

  const existingDetailRow = detailMap[id] || -1;
  if (existingDetailRow > 0) {
    detail.getRange(existingDetailRow, 1, 1, detailRow.length).setValues([detailRow]);
  } else {
    detail.appendRow(detailRow);
    detailMap[id] = detail.getLastRow();
  }

  if (Array.isArray(data.cameraSnapshots) && data.cameraSnapshots.length > 0) {
    saveCameraToCache(id, data.cameraSnapshots);
    try {
      const folder = getCameraFolder();
      const fileName = id + ".json";
      const content = JSON.stringify({
        id: id,
        studentName: data.studentName || "",
        studentClass: data.studentClass || "",
        submittedAt: submittedAt,
        snapshots: data.cameraSnapshots
      });
      const existingFiles = folder.getFilesByName(fileName);
      if (existingFiles.hasNext()) {
        existingFiles.next().setContent(content);
      } else {
        folder.createFile(fileName, content, MimeType.PLAIN_TEXT);
      }
    } catch (_) {}
  }

  return id;
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    let raw = "{}";
    if (e && e.postData && e.postData.contents) {
      raw = e.postData.contents;
    } else if (e && e.parameter && e.parameter.payload) {
      raw = e.parameter.payload;
    }
    const data = JSON.parse(raw);

    if (data.action === "ping") {
      const ss = SpreadsheetApp.getActiveSpreadsheet();
      return jsonResponse({
        ok: true,
        message: "Koneksi Google Spreadsheet SAS Bahasa Lampung Kelas 9 berhasil!",
        spreadsheetName: ss.getName(),
        spreadsheetUrl: ss.getUrl()
      });
    }

    const sheets = getOrCreateSheets();
    const rekapMap = buildIdRowMap(sheets.rekap);
    const detailMap = buildIdRowMap(sheets.detail);

    if (Array.isArray(data.submissions)) {
      const savedIds = [];
      for (let i = 0; i < data.submissions.length; i++) {
        savedIds.push(upsertSubmission(sheets, data.submissions[i], rekapMap, detailMap));
      }
      SpreadsheetApp.flush();
      return jsonResponse({
        ok: true,
        synced: savedIds.length,
        ids: savedIds,
        spreadsheetUrl: sheets.ss.getUrl()
      });
    }

    const savedId = upsertSubmission(sheets, data, rekapMap, detailMap);
    SpreadsheetApp.flush();
    return jsonResponse({
      ok: true,
      id: savedId,
      spreadsheetUrl: sheets.ss.getUrl()
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  try {
    const action = e && e.parameter && e.parameter.action ? e.parameter.action : "list";
    const sheets = getOrCreateSheets();
    const ssUrl = sheets.ss.getUrl();

    if (action === "ping") {
      let hasDriveAccess = false;
      try {
        DriveApp.getRootFolder();
        hasDriveAccess = true;
      } catch (_) {}
      return jsonResponse({
        ok: true,
        hasDriveAccess: hasDriveAccess,
        message: hasDriveAccess
          ? "Koneksi Google Spreadsheet & Penyimpanan Foto Permanen (Drive) aktif!"
          : "Koneksi Google Spreadsheet SAS Bahasa Lampung Kelas 9 aktif!",
        spreadsheetName: sheets.ss.getName(),
        spreadsheetUrl: ssUrl
      });
    }

    if (action === "snapshots") {
      const targetId = String(e && e.parameter && e.parameter.id ? e.parameter.id : "").trim();
      if (!targetId) {
        return jsonResponse({ ok: false, snapshots: [] });
      }
      let snaps = [];
      try {
        const folder = getCameraFolder();
        const files = folder.getFilesByName(targetId + ".json");
        if (files.hasNext()) {
          const parsed = JSON.parse(files.next().getBlob().getDataAsString() || "{}");
          if (Array.isArray(parsed.snapshots)) snaps = parsed.snapshots;
        }
      } catch (_) {}
      if (snaps.length === 0) {
        snaps = loadCameraFromCache(targetId);
      }
      return jsonResponse({ ok: true, id: targetId, snapshots: snaps });
    }

    const detailAnswersById = {};
    const detailLastRow = sheets.detail.getLastRow();
    if (detailLastRow >= 2) {
      const detailValues = sheets.detail.getRange(2, 1, detailLastRow - 1, 5 + TOTAL_SOAL).getValues();
      for (let i = 0; i < detailValues.length; i++) {
        const row = detailValues[i];
        const rowId = String(row[0] || "").trim();
        if (!rowId) continue;
        const ans = {};
        for (let q = 1; q <= TOTAL_SOAL; q++) {
          const val = String(row[4 + q] || "").trim();
          if (val && val !== "-") {
            ans[String(q)] = val;
          }
        }
        detailAnswersById[rowId] = ans;
      }
    }

    const lastRow = sheets.rekap.getLastRow();
    if (lastRow < 2) {
      return jsonResponse({ ok: true, submissions: [], spreadsheetUrl: ssUrl });
    }

    const numCols = Math.max(sheets.rekap.getLastColumn(), 14);
    const values = sheets.rekap.getRange(2, 1, lastRow - 1, numCols).getValues();
    const submissions = values
      .filter((r) => r[0])
      .map((r) => {
        const sid = String(r[0]);
        let extra = {};
        try {
          extra = JSON.parse(r[13] || "{}");
        } catch (_) {}
        const answersObj =
          extra.answers && Object.keys(extra.answers).length > 0
            ? extra.answers
            : detailAnswersById[sid] || {};
        const vCount = Number(r[9] || 0);
        const statusStr = String(r[10] || "");
        return {
          id: sid,
          submittedAt: r[1] instanceof Date ? r[1].toISOString() : String(r[1]),
          studentName: String(r[2] || ""),
          studentClass: String(r[3] || ""),
          accessCode: String(r[4] || ""),
          score: Number(r[5] || 0),
          correctCount: Number(r[6] || 0),
          totalQuestions: TOTAL_SOAL,
          answeredCount: Number(r[7] || 0),
          durationUsedSeconds: Number(r[8] || 0),
          exitViolationCount: vCount,
          autoSubmitted: statusStr.indexOf("Auto-Submit") !== -1,
          submitReason: String(r[11] || statusStr),
          violations: Array.isArray(extra.violations) ? extra.violations : [],
          answers: answersObj,
          snapshots: [],
          fromSpreadsheet: true
        };
      });

    return jsonResponse({ ok: true, submissions: submissions, spreadsheetUrl: ssUrl });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}
