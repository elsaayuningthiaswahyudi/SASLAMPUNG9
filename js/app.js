// Main Student Exam Application Controller — SAS Bahasa Lampung Kelas 9
(function () {
  const STORAGE_SUBMISSIONS_KEY = "sas_lampung9_submissions";
  const STORAGE_CONFIG_KEY = "sas_lampung9_config";
  const STORAGE_SESSION_KEY = "sas_lampung9_active_session";
  const STORAGE_PENDING_SHEET_KEY = "sas_lampung9_pending_sheet_sync";

  const state = {
    studentName: "",
    studentClass: "",
    accessCode: "",
    currentIndex: 0,
    answers: {}, // { questionId: "A"|"B"|"C"|"D" }
    flagged: {}, // { questionId: true }
    remainingSeconds: (window.EXAM_METADATA?.durationMinutes || 90) * 60,
    timerInterval: null,
    submitted: false,
    startedAt: null,
    config: {
      accessCode: window.EXAM_METADATA?.defaultAccessCode || "SASLAMPUNG9",
      durationMinutes: window.EXAM_METADATA?.durationMinutes || 90,
      showScoreToStudent: true,
      spreadsheetUrl: window.EXAM_METADATA?.spreadsheetWebhookUrl || ""
    }
  };

  // DOM References
  const loginScreen = document.getElementById("loginScreen");
  const examScreen = document.getElementById("examScreen");
  const resultScreen = document.getElementById("resultScreen");

  const loginForm = document.getElementById("loginForm");
  const studentNameInput = document.getElementById("studentName");
  const studentClassSelect = document.getElementById("studentClass");
  const accessCodeInput = document.getElementById("accessCode");
  const loginError = document.getElementById("loginError");

  const loginCameraVideo = document.getElementById("loginCameraVideo");
  const loginCamPlaceholder = document.getElementById("loginCamPlaceholder");
  const loginCamBadge = document.getElementById("loginCamBadge");
  const cameraMsg = document.getElementById("cameraMsg");
  const btnEnableCamera = document.getElementById("btnEnableCamera");
  const btnTestAlarm = document.getElementById("btnTestAlarm");

  const topStudentName = document.getElementById("topStudentName");
  const topStudentClass = document.getElementById("topStudentClass");
  const avatarInitial = document.getElementById("avatarInitial");
  const timerPill = document.getElementById("timerPill");
  const timerText = document.getElementById("timerText");
  const strikePill = document.getElementById("strikePill");
  const strikeCountText = document.getElementById("strikeCountText");

  const qNumberTitle = document.getElementById("qNumberTitle");
  const qBabBadge = document.getElementById("qBabBadge");
  const btnFlagQuestion = document.getElementById("btnFlagQuestion");
  const passageContainer = document.getElementById("passageContainer");
  const questionImageWrap = document.getElementById("questionImageWrap");
  const questionImage = document.getElementById("questionImage");
  const questionImageCaption = document.getElementById("questionImageCaption");
  const btnZoomImage = document.getElementById("btnZoomImage");
  const questionText = document.getElementById("questionText");
  const optionsContainer = document.getElementById("optionsContainer");
  const btnPrevQ = document.getElementById("btnPrevQ");
  const btnNextQ = document.getElementById("btnNextQ");
  const progressSummary = document.getElementById("progressSummary");

  const examCameraVideo = document.getElementById("examCameraVideo");
  const examVideoWrap = document.getElementById("examVideoWrap");
  const examCamStatus = document.getElementById("examCamStatus");
  const examCamDot = document.getElementById("examCamDot");
  const liveSnapCount = document.getElementById("liveSnapCount");
  const questionNavGrid = document.getElementById("questionNavGrid");
  const navAnsweredBadge = document.getElementById("navAnsweredBadge");

  const violationModal = document.getElementById("violationModal");
  const modalViolationTitle = document.getElementById("modalViolationTitle");
  const modalViolationReason = document.getElementById("modalViolationReason");
  const modalViolationWarn = document.getElementById("modalViolationWarn");
  const btnAckViolation = document.getElementById("btnAckViolation");

  const imageZoomModal = document.getElementById("imageZoomModal");
  const zoomModalTitle = document.getElementById("zoomModalTitle");
  const zoomedQuestionImg = document.getElementById("zoomedQuestionImg");
  const btnCloseZoom = document.getElementById("btnCloseZoom");

  const confirmSubmitModal = document.getElementById("confirmSubmitModal");
  const confirmSubmitText = document.getElementById("confirmSubmitText");
  const btnCancelSubmit = document.getElementById("btnCancelSubmit");
  const btnConfirmSubmit = document.getElementById("btnConfirmSubmit");
  const btnFinishTop = document.getElementById("btnFinishTop");

  const resultStatusBadge = document.getElementById("resultStatusBadge");
  const resultHeading = document.getElementById("resultHeading");
  const resultSubheading = document.getElementById("resultSubheading");
  const resultScore = document.getElementById("resultScore");
  const resStudentInfo = document.getElementById("resStudentInfo");
  const resCorrectCount = document.getElementById("resCorrectCount");
  const resViolationCount = document.getElementById("resViolationCount");
  const resSyncStatus = document.getElementById("resSyncStatus");
  const btnBackLogin = document.getElementById("btnBackLogin");

  const cameraBridge = window.CameraBridge
    ? new window.CameraBridge.StudentCameraBridge(
        () => state.config.accessCode || window.EXAM_METADATA?.defaultAccessCode || "SASLAMPUNG9"
      )
    : null;

  const proctor = new window.ExamProctor({
    maxViolations: window.EXAM_METADATA?.maxViolations || 3,
    onCameraStatus: (status, message) => {
      if (status === "active") {
        loginCamPlaceholder.classList.add("hidden");
        loginCamBadge.classList.remove("hidden");
        cameraMsg.className = "alert-box alert-success";
        cameraMsg.innerHTML = `<span>✅</span><span>${message}</span>`;

        examVideoWrap.classList.remove("alert-cam");
        examCamStatus.className = "cam-status-text";
        examCamStatus.textContent = "● " + message;
        examCamDot.className = "dot-live";
      } else if (status === "dark") {
        examVideoWrap.classList.add("alert-cam");
        examCamStatus.className = "cam-status-text warn";
        examCamStatus.textContent = "⚠️ " + message;
        examCamDot.className = "dot-live dot-warn";
      } else if (status === "error") {
        loginCamBadge.classList.add("hidden");
        cameraMsg.className = "alert-box alert-danger";
        cameraMsg.innerHTML = `<span>❌</span><span>${message}</span>`;

        examVideoWrap.classList.add("alert-cam");
        examCamStatus.className = "cam-status-text warn";
        examCamStatus.textContent = "❌ " + message;
        examCamDot.className = "dot-live dot-warn";
      }
    },
    onSnapshotCaptured: (entry) => {
      liveSnapCount.textContent = `Snapshot: ${proctor.snapshots.length}`;
      if (cameraBridge && state.studentName && entry) {
        cameraBridge.sendBundle(
          {
            submissionId: "",
            studentName: state.studentName,
            studentClass: state.studentClass,
            snapshots: [entry]
          },
          { waitPeer: false }
        );
      }
    },
    onViolation: (strike, maxStrikes, reason) => {
      updateStrikeBadge(strike);
      saveActiveSession();

      if (strike < maxStrikes) {
        modalViolationTitle.textContent = `PERINGATAN PELANGGARAN ${strike}/${maxStrikes}`;
        modalViolationReason.textContent = `Terdeteksi: ${reason}.`;
        modalViolationWarn.innerHTML =
          strike === maxStrikes - 1
            ? `<span>🚨</span><span><strong>PERINGATAN TERAKHIR!</strong> 1 kali lagi Anda keluar dari aplikasi, jawaban ujian akan <strong>OTOMATIS TERKIRIM</strong>!</span>`
            : `<span>⚠️</span><span>Alarm berbunyi otomatis. Jika pelanggaran mencapai <strong>${maxStrikes}x</strong>, jawaban Anda otomatis terkirim.</span>`;
        violationModal.classList.remove("hidden");
      }
    },
    onAutoSubmit: (reason) => {
      violationModal.classList.add("hidden");
      confirmSubmitModal.classList.add("hidden");
      imageZoomModal.classList.add("hidden");
      submitExam(true, reason);
    }
  });

  function mergeConfigSafely(target, incoming) {
    if (!incoming || typeof incoming !== "object") return;
    if (incoming.accessCode) target.accessCode = incoming.accessCode;
    if (incoming.durationMinutes) target.durationMinutes = incoming.durationMinutes;
    if (typeof incoming.showScoreToStudent === "boolean") {
      target.showScoreToStudent = incoming.showScoreToStudent;
    }
    if (incoming.spreadsheetUrl && String(incoming.spreadsheetUrl).trim()) {
      target.spreadsheetUrl = String(incoming.spreadsheetUrl).trim();
    }
  }

  function getActiveSpreadsheetUrl() {
    return (state.config.spreadsheetUrl || window.EXAM_METADATA?.spreadsheetWebhookUrl || "").trim();
  }

  function queuePendingSheetSync(payload) {
    try {
      const queue = JSON.parse(localStorage.getItem(STORAGE_PENDING_SHEET_KEY) || "[]");
      const list = Array.isArray(queue) ? queue.filter((p) => p && p.id !== payload.id) : [];
      list.push(payload);
      localStorage.setItem(STORAGE_PENDING_SHEET_KEY, JSON.stringify(list.slice(-100)));
    } catch (_) {}
  }

  async function postPayloadToSpreadsheet(sheetUrl, payload) {
    try {
      const res = await fetch(sheetUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        try {
          const data = await res.json();
          if (data && data.ok) return { ok: true, verified: true };
          return { ok: false, error: data?.error || "Respon Spreadsheet tidak valid" };
        } catch (_) {
          return { ok: true, verified: true };
        }
      }
      return { ok: false, error: `HTTP ${res.status}` };
    } catch (_) {
      try {
        await fetch(sheetUrl, {
          method: "POST",
          mode: "no-cors",
          body: JSON.stringify(payload)
        });
        return { ok: true, verified: false };
      } catch (__) {
        return { ok: false, error: "Gagal menjangkau Google Spreadsheet" };
      }
    }
  }

  async function flushPendingSheetSync() {
    const sheetUrl = getActiveSpreadsheetUrl();
    if (!sheetUrl) return;
    let queue = [];
    try {
      queue = JSON.parse(localStorage.getItem(STORAGE_PENDING_SHEET_KEY) || "[]");
      if (!Array.isArray(queue) || queue.length === 0) return;
    } catch (_) {
      return;
    }
    const remaining = [];
    for (const item of queue) {
      const result = await postPayloadToSpreadsheet(sheetUrl, item);
      if (!result.ok) remaining.push(item);
    }
    try {
      if (remaining.length === 0) localStorage.removeItem(STORAGE_PENDING_SHEET_KEY);
      else localStorage.setItem(STORAGE_PENDING_SHEET_KEY, JSON.stringify(remaining));
    } catch (_) {}
  }

  async function loadConfig() {
    try {
      const localCfg = JSON.parse(localStorage.getItem(STORAGE_CONFIG_KEY) || "null");
      mergeConfigSafely(state.config, localCfg);
    } catch (_) {}

    if (location.protocol.startsWith("http")) {
      try {
        const res = await fetch("/api/config", { cache: "no-store" });
        if (res.ok) {
          const serverCfg = await res.json();
          mergeConfigSafely(state.config, serverCfg);
          localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(state.config));
        }
      } catch (_) {}
    }

    try {
      const params = new URLSearchParams(location.search);
      const sheetParam = (params.get("sheet") || "").trim();
      const codeParam = (params.get("code") || "").trim().toUpperCase();
      let changed = false;
      if (sheetParam && /^https?:\/\//i.test(sheetParam)) {
        state.config.spreadsheetUrl = sheetParam;
        changed = true;
      }
      if (codeParam) {
        state.config.accessCode = codeParam;
        changed = true;
      }
      if (changed) {
        localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(state.config));
      }
    } catch (_) {}

    flushPendingSheetSync();
    if (cameraBridge) cameraBridge.flushPending();
  }

  function showLoginError(msg) {
    loginError.textContent = msg;
    loginError.classList.remove("hidden");
  }

  function hideLoginError() {
    loginError.classList.add("hidden");
  }

  function updateStrikeBadge(strike) {
    strikeCountText.textContent = String(strike);
    strikePill.classList.remove("warn", "danger");
    if (strike === 1) strikePill.classList.add("warn");
    else if (strike >= 2) strikePill.classList.add("danger");
  }

  function saveActiveSession() {
    if (state.submitted) return;
    try {
      const payload = {
        studentName: state.studentName,
        studentClass: state.studentClass,
        accessCode: state.accessCode,
        answers: state.answers,
        flagged: state.flagged,
        currentIndex: state.currentIndex,
        remainingSeconds: state.remainingSeconds,
        startedAt: state.startedAt,
        violations: proctor.violations
      };
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function clearActiveSession() {
    try {
      localStorage.removeItem(STORAGE_SESSION_KEY);
    } catch (_) {}
  }

  btnEnableCamera.addEventListener("click", async () => {
    window.NaturalAlarm.unlock();
    const ok = await proctor.startCamera(loginCameraVideo);
    if (ok) {
      btnEnableCamera.textContent = "✅ Kamera Aktif";
      btnEnableCamera.classList.remove("btn-gold");
      btnEnableCamera.classList.add("btn-success");
    }
  });

  btnTestAlarm.addEventListener("click", () => {
    window.NaturalAlarm.playTest();
  });

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideLoginError();
    window.NaturalAlarm.unlock();

    const name = studentNameInput.value.trim();
    const cls = studentClassSelect.value.trim();
    const code = accessCodeInput.value.trim().toUpperCase();
    const expectedCode = (state.config.accessCode || "SASLAMPUNG9").trim().toUpperCase();

    if (name.length < 2) {
      showLoginError("Masukkan Nama Lengkap siswa terlebih dahulu.");
      return;
    }
    if (!cls) {
      showLoginError("Pilih Kelas siswa terlebih dahulu.");
      return;
    }
    if (code !== expectedCode) {
      showLoginError("Kode masuk salah! Pastikan kode sesuai instruksi guru/pengawas.");
      return;
    }

    if (!proctor.stream || !proctor.stream.active) {
      const camOk = await proctor.startCamera(loginCameraVideo);
      if (!camOk) {
        showLoginError("Kamera wajib aktif sebelum memulai ujian untuk pengawasan anti-curang.");
        return;
      }
    }

    let restored = null;
    try {
      const prev = JSON.parse(localStorage.getItem(STORAGE_SESSION_KEY) || "null");
      if (
        prev &&
        prev.studentName?.toLowerCase() === name.toLowerCase() &&
        prev.studentClass === cls
      ) {
        restored = prev;
      }
    } catch (_) {}

    state.studentName = name;
    state.studentClass = cls;
    state.accessCode = code;
    state.submitted = false;

    if (restored) {
      state.answers = restored.answers || {};
      state.flagged = restored.flagged || {};
      state.currentIndex = restored.currentIndex || 0;
      state.remainingSeconds = restored.remainingSeconds || state.config.durationMinutes * 60;
      state.startedAt = restored.startedAt || new Date().toISOString();
      proctor.restoreViolations(restored.violations || []);
    } else {
      state.answers = {};
      state.flagged = {};
      state.currentIndex = 0;
      state.remainingSeconds = (state.config.durationMinutes || 90) * 60;
      state.startedAt = new Date().toISOString();
      proctor.violations = [];
      proctor.snapshots = [];
    }

    enterExamWorkspace();
  });

  async function enterExamWorkspace() {
    loginScreen.classList.add("hidden");
    resultScreen.classList.add("hidden");
    examScreen.classList.remove("hidden");

    topStudentName.textContent = state.studentName;
    topStudentClass.textContent = `Kelas ${state.studentClass} • Bahasa Lampung`;
    avatarInitial.textContent = state.studentName.charAt(0).toUpperCase();

    proctor.attachVideoElement(examCameraVideo);
    updateStrikeBadge(proctor.getExitViolations().length);

    buildNavGrid();
    renderQuestion(state.currentIndex);
    startTimer();

    await proctor.requestFullscreen();
    setTimeout(() => {
      if (!state.submitted) {
        proctor.startMonitoring();
      }
    }, 550);
  }

  function buildNavGrid() {
    questionNavGrid.innerHTML = "";
    window.EXAM_QUESTIONS.forEach((q, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nav-btn";
      btn.textContent = q.id;
      btn.dataset.index = idx;
      btn.addEventListener("click", () => renderQuestion(idx));
      questionNavGrid.appendChild(btn);
    });
    refreshNavGrid();
  }

  function refreshNavGrid() {
    const buttons = questionNavGrid.querySelectorAll(".nav-btn");
    let answeredCount = 0;

    window.EXAM_QUESTIONS.forEach((q, idx) => {
      const btn = buttons[idx];
      if (!btn) return;
      btn.classList.remove("answered", "flagged", "current");
      if (state.answers[q.id]) {
        answeredCount++;
        btn.classList.add("answered");
      }
      if (state.flagged[q.id]) {
        btn.classList.add("flagged");
      }
      if (idx === state.currentIndex) {
        btn.classList.add("current");
      }
    });

    progressSummary.textContent = `Terjawab: ${answeredCount} / ${window.EXAM_QUESTIONS.length}`;
    navAnsweredBadge.textContent = `${answeredCount}/${window.EXAM_QUESTIONS.length}`;
  }

  function renderQuestion(index) {
    const questions = window.EXAM_QUESTIONS;
    if (index < 0 || index >= questions.length) return;
    state.currentIndex = index;
    const q = questions[index];

    qNumberTitle.textContent = `Soal No. ${q.id} dari ${questions.length}`;
    qBabBadge.textContent = q.bab;

    if (state.flagged[q.id]) {
      btnFlagQuestion.textContent = "🚩 Ditandai Ragu";
      btnFlagQuestion.classList.add("btn-gold");
      btnFlagQuestion.classList.remove("btn-outline");
    } else {
      btnFlagQuestion.textContent = "🚩 Tandai Ragu-ragu";
      btnFlagQuestion.classList.remove("btn-gold");
      btnFlagQuestion.classList.add("btn-outline");
    }

    if (q.passageId && window.EXAM_PASSAGES && window.EXAM_PASSAGES[q.passageId]) {
      const p = window.EXAM_PASSAGES[q.passageId];
      passageContainer.innerHTML = "";
      const h4 = document.createElement("h4");
      h4.textContent = p.title;
      const pEl = document.createElement("p");
      pEl.textContent = p.text;
      passageContainer.appendChild(h4);
      passageContainer.appendChild(pEl);
      passageContainer.classList.remove("hidden");
    } else {
      passageContainer.classList.add("hidden");
      passageContainer.innerHTML = "";
    }

    if (q.image) {
      questionImage.src = q.image;
      questionImage.alt = `Ilustrasi Soal Nomor ${q.id}`;
      questionImageCaption.textContent = `Ilustrasi Soal No. ${q.id} (${q.bab})`;
      questionImageWrap.classList.remove("hidden");
    } else {
      questionImage.removeAttribute("src");
      questionImageWrap.classList.add("hidden");
    }

    questionText.textContent = `${q.id}. ${q.question}`;

    optionsContainer.innerHTML = "";
    ["A", "B", "C", "D"].forEach((letter) => {
      const item = document.createElement("div");
      item.className = "option-item" + (state.answers[q.id] === letter ? " selected" : "");
      const letterDiv = document.createElement("div");
      letterDiv.className = "option-letter";
      letterDiv.textContent = letter;
      const textDiv = document.createElement("div");
      textDiv.className = "option-text";
      textDiv.textContent = q.options[letter];
      item.appendChild(letterDiv);
      item.appendChild(textDiv);
      item.addEventListener("click", () => {
        state.answers[q.id] = letter;
        saveActiveSession();
        renderQuestion(state.currentIndex);
      });
      optionsContainer.appendChild(item);
    });

    btnPrevQ.disabled = index === 0;
    btnNextQ.textContent = index === questions.length - 1 ? "Selesai & Kirim →" : "Selanjutnya →";

    refreshNavGrid();
    saveActiveSession();
  }

  function openZoomImage() {
    if (!questionImage.getAttribute("src")) return;
    const q = window.EXAM_QUESTIONS[state.currentIndex];
    zoomModalTitle.textContent = `🔍 Pratinjau Gambar Soal No. ${q.id}`;
    zoomedQuestionImg.src = questionImage.src;
    imageZoomModal.classList.remove("hidden");
  }

  questionImage.addEventListener("click", openZoomImage);
  btnZoomImage.addEventListener("click", openZoomImage);
  btnCloseZoom.addEventListener("click", () => imageZoomModal.classList.add("hidden"));

  btnFlagQuestion.addEventListener("click", () => {
    const q = window.EXAM_QUESTIONS[state.currentIndex];
    if (state.flagged[q.id]) delete state.flagged[q.id];
    else state.flagged[q.id] = true;
    renderQuestion(state.currentIndex);
  });

  btnPrevQ.addEventListener("click", () => {
    if (state.currentIndex > 0) renderQuestion(state.currentIndex - 1);
  });

  btnNextQ.addEventListener("click", () => {
    if (state.currentIndex < window.EXAM_QUESTIONS.length - 1) {
      renderQuestion(state.currentIndex + 1);
    } else {
      openConfirmSubmit();
    }
  });

  function startTimer() {
    if (state.timerInterval) clearInterval(state.timerInterval);
    renderTimer();
    state.timerInterval = window.setInterval(() => {
      if (state.submitted) return;
      state.remainingSeconds--;
      if (state.remainingSeconds <= 0) {
        state.remainingSeconds = 0;
        renderTimer();
        submitExam(true, `Waktu pengerjaan ujian (${state.config.durationMinutes || 90} menit) telah habis`);
        return;
      }
      renderTimer();
      if (state.remainingSeconds % 10 === 0) saveActiveSession();
    }, 1000);
  }

  function renderTimer() {
    const mins = Math.floor(state.remainingSeconds / 60);
    const secs = state.remainingSeconds % 60;
    timerText.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    if (state.remainingSeconds <= 300) timerPill.classList.add("low");
    else timerPill.classList.remove("low");
  }

  btnAckViolation.addEventListener("click", async () => {
    window.NaturalAlarm.stopAlarm(true);
    violationModal.classList.add("hidden");
    await proctor.requestFullscreen();
  });

  function openConfirmSubmit() {
    const total = window.EXAM_QUESTIONS.length;
    const answered = Object.keys(state.answers).length;
    const unanswered = total - answered;
    confirmSubmitText.innerHTML =
      unanswered > 0
        ? `Anda baru menjawab <strong>${answered} dari ${total} soal</strong> (masih ada <strong>${unanswered} soal kosong</strong>). Yakin ingin mengirim jawaban sekarang?`
        : `Seluruh <strong>${total} soal</strong> sudah terjawab. Kirim jawaban ujian sekarang?`;
    confirmSubmitModal.classList.remove("hidden");
  }

  btnFinishTop.addEventListener("click", openConfirmSubmit);
  btnCancelSubmit.addEventListener("click", () => confirmSubmitModal.classList.add("hidden"));
  btnConfirmSubmit.addEventListener("click", () => {
    confirmSubmitModal.classList.add("hidden");
    submitExam(false, "Peserta menyelesaikan ujian secara normal");
  });

  async function submitExam(isAuto = false, submitReason = "") {
    if (state.submitted) return;
    state.submitted = true;

    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }

    proctor.captureSnapshot(isAuto ? "auto-submit" : "selesai");
    proctor.stopMonitoring();
    proctor.exitFullscreen();
    clearActiveSession();

    let correctCount = 0;
    window.EXAM_QUESTIONS.forEach((q) => {
      if (state.answers[q.id] === q.answer) correctCount++;
    });

    const score = Math.round((correctCount / window.EXAM_QUESTIONS.length) * 100);
    const exitViolations = proctor.getExitViolations();

    const submissionRecord = {
      id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      studentName: state.studentName,
      studentClass: state.studentClass,
      accessCode: state.accessCode,
      startedAt: state.startedAt,
      submittedAt: new Date().toISOString(),
      durationUsedSeconds: (state.config.durationMinutes || 90) * 60 - state.remainingSeconds,
      answeredCount: Object.keys(state.answers).length,
      correctCount,
      totalQuestions: window.EXAM_QUESTIONS.length,
      score,
      autoSubmitted: isAuto,
      submitReason,
      exitViolationCount: exitViolations.length,
      violations: proctor.violations,
      answers: state.answers,
      snapshots: proctor.snapshots
    };

    function saveSubmissionsSafely(list) {
      try {
        localStorage.setItem(STORAGE_SUBMISSIONS_KEY, JSON.stringify(list));
        return true;
      } catch (_) {
        const compact = list.map((item, idx) =>
          idx < 3
            ? item
            : Object.assign({}, item, {
                snapshotCountFromSheet: (item.snapshots || []).length || item.snapshotCountFromSheet || 0,
                snapshots: []
              })
        );
        try {
          localStorage.setItem(STORAGE_SUBMISSIONS_KEY, JSON.stringify(compact));
          return true;
        } catch (__) {
          const minimal = list.map((item) =>
            Object.assign({}, item, {
              snapshotCountFromSheet: (item.snapshots || []).length || item.snapshotCountFromSheet || 0,
              snapshots: []
            })
          );
          try {
            localStorage.setItem(STORAGE_SUBMISSIONS_KEY, JSON.stringify(minimal));
            return true;
          } catch (___) {
            return false;
          }
        }
      }
    }

    const cleanRecord = Object.assign({}, submissionRecord);
    delete cleanRecord.snapshots;

    let existingList = [];
    try {
      existingList = JSON.parse(localStorage.getItem(STORAGE_SUBMISSIONS_KEY) || "[]");
      if (!Array.isArray(existingList)) existingList = [];
    } catch (_) {
      existingList = [];
    }
    existingList = [cleanRecord, ...existingList.filter((s) => s.id !== cleanRecord.id)].slice(0, 200);
    saveSubmissionsSafely(existingList);

    proctor.stopCamera();

    examScreen.classList.add("hidden");
    resultScreen.classList.remove("hidden");

    if (isAuto && exitViolations.length >= 3) {
      resultStatusBadge.className = "badge badge-bad";
      resultStatusBadge.textContent = "AUTO-SUBMIT: 3X PELANGGARAN KELUAR APLIKASI";
      resultHeading.textContent = "Jawaban Terkirim Otomatis!";
      resultSubheading.textContent = submitReason;
    } else if (isAuto) {
      resultStatusBadge.className = "badge badge-warn";
      resultStatusBadge.textContent = "AUTO-SUBMIT: WAKTU HABIS";
      resultHeading.textContent = "Waktu Ujian Berakhir — Jawaban Terkirim";
      resultSubheading.textContent = submitReason;
    } else {
      resultStatusBadge.className = "badge badge-ok";
      resultStatusBadge.textContent = "BERHASIL TERKIRIM";
      resultHeading.textContent = "Jawaban Sumatif Akhir Semester Terkirim";
      resultSubheading.textContent = "Terima kasih telah mengerjakan Ujian Bahasa Lampung Kelas 9 dengan jujur.";
    }

    resultScore.textContent = state.config.showScoreToStudent === false ? "✓" : String(score);
    resStudentInfo.textContent = `${state.studentName} (${state.studentClass})`;
    resCorrectCount.textContent =
      state.config.showScoreToStudent === false
        ? `${submissionRecord.answeredCount} / 50 Dijawab`
        : `${correctCount} / 50`;
    resViolationCount.textContent = `${exitViolations.length} / 3`;

    const sheetUrl = getActiveSpreadsheetUrl();
    if (resSyncStatus) {
      resSyncStatus.className = "alert-box alert-info";
      resSyncStatus.innerHTML = sheetUrl
        ? `<span>⏳</span><span>Menyimpan jawaban ke Google Spreadsheet &amp; bukti kamera ke Portal Pengawas...</span>`
        : `<span>💾</span><span>Menyimpan jawaban &amp; bukti kamera ke Portal Pengawas...</span>`;
      resSyncStatus.classList.remove("hidden");
    }

    // Kirim bukti kamera langsung ke Portal Pengawas (IndexedDB + /api/snapshots + PeerJS — TIDAK ke Drive/Spreadsheet)
    const cameraPromise = cameraBridge
      ? cameraBridge.sendBundle(
          {
            submissionId: submissionRecord.id,
            studentName: submissionRecord.studentName,
            studentClass: submissionRecord.studentClass,
            submittedAt: submissionRecord.submittedAt,
            snapshots: proctor.snapshots
          },
          { waitPeer: true }
        )
      : Promise.resolve({ savedLocal: false, sentServer: false, sentPeer: false });

    let serverSaved = false;
    if (location.protocol.startsWith("http")) {
      try {
        const srvRes = await fetch("/api/submissions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(cleanRecord)
        });
        serverSaved = srvRes.ok;
      } catch (_) {}
    }

    if (sheetUrl) {
      const prioritySnaps = proctor.snapshots.filter((s) => s.tag !== "periodic");
      const periodicSnaps = proctor.snapshots.filter((s) => s.tag === "periodic");
      const relaySnaps = [...prioritySnaps, ...periodicSnaps].slice(0, 8);
      const relayPromise =
        relaySnaps.length > 0
          ? postPayloadToSpreadsheet(sheetUrl, {
              action: "camRelay",
              id: submissionRecord.id,
              snapshots: relaySnaps
            })
          : Promise.resolve({ ok: false });

      const sheetResult = await postPayloadToSpreadsheet(sheetUrl, cleanRecord);
      if (sheetResult.ok) {
        cleanRecord.syncedToSheet = true;
        saveSubmissionsSafely(existingList);
        flushPendingSheetSync();
      } else {
        queuePendingSheetSync(cleanRecord);
      }

      const [camResult, relayResult] = await Promise.all([cameraPromise, relayPromise]);
      const camConfirmed = Boolean(
        (camResult && (camResult.sentServer || camResult.sentPeer)) || (relayResult && relayResult.ok)
      );
      const camMsg = camConfirmed
        ? "Bukti kamera sudah dikirim ke Portal Pengawas."
        : "Bukti kamera tersimpan untuk Portal Pengawas.";

      if (resSyncStatus) {
        if (sheetResult.ok && sheetResult.verified) {
          resSyncStatus.className = "alert-box alert-success";
          resSyncStatus.innerHTML = `<span>☁️</span><span><strong>Jawaban otomatis tersimpan ke Google Spreadsheet!</strong> ${camMsg}</span>`;
        } else if (sheetResult.ok) {
          resSyncStatus.className = "alert-box alert-success";
          resSyncStatus.innerHTML = `<span>☁️</span><span>Jawaban dikirim ke Google Spreadsheet. ${camMsg}</span>`;
        } else {
          resSyncStatus.className = "alert-box alert-warning";
          resSyncStatus.innerHTML = `<span>⚠️</span><span>Koneksi Spreadsheet sedang terganggu; jawaban aman tersimpan ${serverSaved ? "di server pengawas" : "di perangkat ini"} dan akan otomatis dikirim ulang. ${camMsg}</span>`;
        }
      }
    } else {
      const camResult = await cameraPromise;
      if (resSyncStatus) {
        const camConfirmed = Boolean(camResult && (camResult.sentServer || camResult.sentPeer));
        resSyncStatus.className = camConfirmed || serverSaved ? "alert-box alert-success" : "alert-box alert-info";
        resSyncStatus.innerHTML =
          camConfirmed || serverSaved
            ? `<span>✅</span><span>Jawaban &amp; bukti kamera diterima Portal Pengawas. (Hubungkan Google Spreadsheet di Panel Pengawas untuk sinkronisasi online antar perangkat).</span>`
            : `<span>💾</span><span>Jawaban &amp; bukti kamera tersimpan lokal. Hubungkan Google Spreadsheet agar semua jawaban masuk ke Portal Pengawas terpusat.</span>`;
      }
    }
  }

  btnBackLogin.addEventListener("click", () => {
    window.NaturalAlarm.stopAlarm(true);
    resultScreen.classList.add("hidden");
    loginScreen.classList.remove("hidden");
    loginForm.reset();
    btnEnableCamera.textContent = "📷 Aktifkan Kamera";
    btnEnableCamera.classList.remove("btn-success");
    btnEnableCamera.classList.add("btn-gold");
    loginCamPlaceholder.classList.remove("hidden");
    loginCamBadge.classList.add("hidden");
    cameraMsg.className = "alert-box alert-warning";
    cameraMsg.innerHTML =
      "<span>⚠️</span><span>Izinkan akses kamera terlebih dahulu agar wajah Anda terpantau selama ujian.</span>";
  });

  window.setInterval(() => {
    flushPendingSheetSync();
    if (cameraBridge) cameraBridge.flushPending();
  }, 20000);

  loadConfig();
})();
