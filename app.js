// ============================================================================
// CONFIGURATION
// ============================================================================
const OLD_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbzG9U7ml4EihL5qSh-CMbV7VGXMXUzdkqeYy0MXJy21XKSO0_O5_RycGqAbFMBzawJPHg/exec";
const NEW_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbzJmNFmQddCZpDBEWWJB2f4oorGghmZ4hEifcGwqUpMR0lrRjGvx1QlMy2mFnEEF-scYQ/exec";
const IC2006_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbxUacggoRnVVnpsQik52XBaMv9Aj9X1Fdw5f7rbK-bjsqrcmZR7vDsMnZIwfJU_zsPbuQ/exec"; // Update this with the IC2006 script deployed Web App URL
const ARRIVAL_REPORT_WEB_APP_URL = OLD_WEB_APP_URL; // Google Apps Script Web App URL for Arrival Report
const FAULT_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwGrEDXMxJ-hYNAQ7Coi65yoYOdrOGs7DPS6g4sf0xFpsdVc0o-eKGsyt__cdR536vo8Q/exec"; // Deployed FAULT_appscript Web App URL for "VB fault code" sheet
const BEFORE_AFTER_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbyApGjyK5ZOhkHReAt1gwD6pIKcVjPGmBldvJs3qrQyuniH1D0zcjzypH4Soi3ja7-Kgw/exec"; // Deployed appscript_before_after.js Web App URL

function getWebAppUrl(train) {
    if (train === "IC2006") return IC2006_WEB_APP_URL;
    return train === "IC2059" ? NEW_WEB_APP_URL : OLD_WEB_APP_URL;
}

// Constants
const TRAIN_COACHES = {
    "IC2021": ['c1 235363', 'c2 235381', 'e1 235394', 'c3 235382', 'c4 235383', 'c5 235393', 'c6 235384', 'c7 235364'],
    "IC2058": ['c1 241554', 'c2 241574', 'e1 241608', 'c3 241576', 'c4 241575', 'c5 241609', 'c6 241577', 'c7 241555'],
    "IC2059": ['C1 241556', 'C2 241578', 'E1 241610', 'C3 241580', 'C4 241579', 'C5 241611', 'C6 241581', 'C7 241557'],
    "IC2029": ['c1 235565', 'c2 235567', 'e1 235571', 'c3 235569', 'c4 235568', 'c5 235572', 'c6 235570', 'c7 235566'],
    "IC2008": ['c1 235049', 'c2 235057', 'c3 235061', 'c4 235056', 'c5 235055', 'c6 235060', 'c7 235054', 'e1 231078', 'e2 231077', 'c8 235053', 'c9 235059', 'c10 235052', 'c11 235051', 'c12 235058', 'c13 235050', 'c14 235048'],
    "IC2006": ['c14 235002', 'c13 235010', 'c12 235014', 'c11 235009', 'c10 235008', 'c9 235013', 'c8 235007', 'e2 231003', 'e1 231002', 'c7 235006', 'c6 235012', 'c5 235005', 'c4 235004', 'c3 235011', 'c2 235003', 'c1 235001'],
    "IC2015": ['c14 235292', 'c13 235310', 'c12 235326', 'c11 235309', 'c10 235308', 'c9 235325', 'c8 235307', 'e2 231532', 'e1 231531', 'c7 235306', 'c6 235323', 'c5 235303', 'c4 235304', 'c3 235324', 'c2 235305', 'c1 235391']
};
const AXLES = ['L1', 'R1', 'L2', 'R2', 'L3', 'R3', 'L4', 'R4'];
const STATIONS = {
    "IC2021": ["SBC", "DWR"],
    "IC2058": ["SBC", "ERS"],
    "IC2059": ["MYS", "MAS"],
    "IC2029": ["SBC", "DWR"],
    "IC2008": ["SBC", "ERS"],
    "IC2006": ["KCG", "YPR"],
    "IC2015": ["SBC", "ERS"]
};
const DEFAULT_STAFF_TOKENS = [
    "222", "261", "269", "272", "274", "294", "295", "305", "314", "330",
    "334", "361", "384", "407", "412", "429", "446", "464", "469", "485",
    "490", "534", "591", "638", "705", "733", "744", "755", "758", "792",
    "796", "839", "858", "878", "909", "921", "924", "935", "941", "958",
    "973", "980", "981", "990", "992", "2005"
];

const TOKENS = {
    "IC2021": DEFAULT_STAFF_TOKENS,
    "IC2058": DEFAULT_STAFF_TOKENS,
    "IC2059": ["T59", "K69", "K65", "T26", "T30", "T40", "T38", "T87", "T140", "T123", "T118", "T131", "K356", "T171", "T166", "K439", "K447", "K398"],
    "IC2029": DEFAULT_STAFF_TOKENS,
    "IC2008": DEFAULT_STAFF_TOKENS,
    "IC2006": ["KCG staff"],
    "IC2015": DEFAULT_STAFF_TOKENS
};
const COLORS = [
    '#ef4444', '#f97316', '#f59e0b', '#84cc16',
    '#10b981', '#06b6d4', '#3b82f6', '#8b5cf6'
];

// DOM Elements
const passwordModal = document.getElementById('passwordModal');
const menuScreen = document.getElementById('menuScreen');
const dataEntryScreen = document.getElementById('dataEntryScreen');
const dashboardScreen = document.getElementById('dashboardScreen');
const arrivalReportScreen = document.getElementById('arrivalReportScreen');

const passwordForm = document.getElementById('passwordForm');
const passwordInput = document.getElementById('passwordInput');
const togglePasswordBtn = document.getElementById('togglePasswordBtn');
const passwordSubmitBtn = document.getElementById('passwordSubmitBtn');
const passwordError = document.getElementById('passwordError');

const form = document.getElementById('dataForm');
const trainSelect = document.getElementById('trainSelect');
const stationSelect = document.getElementById('stationSelect');
const technicianSelect = document.getElementById('technicianSelect');
const dateInput = document.getElementById('dateInput');
const coachesContainer = document.getElementById('coachesContainer');
const submitBtn = document.getElementById('submitBtn');
const statusIndicator = document.getElementById('status');

// Arrival Report Elements
const arrivalForm = document.getElementById('arrivalForm');
const arrivalSubmitBtn = document.getElementById('arrivalSubmitBtn');
const arrivalStatus = document.getElementById('arrivalStatus');
const arrivalDateInput = document.getElementById('arrivalDateInput');
const arrivalRakeSelect = document.getElementById('arrivalRakeSelect');
const arrivalTrainSelect = document.getElementById('arrivalTrainSelect');
const arrivalOtherTrainGroup = document.getElementById('arrivalOtherTrainGroup');
const arrivalOtherTrainInput = document.getElementById('arrivalOtherTrainInput');
const arrivalEnteredBy = document.getElementById('arrivalEnteredBy');
const arrivalLoadBtn = document.getElementById('arrivalLoadBtn');
const arrivalLoadStatus = document.getElementById('arrivalLoadStatus');
const arrivalSectionsWrapper = document.getElementById('arrivalSectionsWrapper');

const defectsContainer = document.getElementById('defectsContainer');
const addDefectBtn = document.getElementById('addDefectBtn');
const railMadadContainer = document.getElementById('railMadadContainer');
const addRailMadadBtn = document.getElementById('addRailMadadBtn');
const detentionsContainer = document.getElementById('detentionsContainer');
const addDetentionBtn = document.getElementById('addDetentionBtn');

const dashboardTitle = document.getElementById('dashboardTitle');
const dashboardLoading = document.getElementById('dashboardLoading');
const dashboardCharts = document.getElementById('dashboardCharts');

let currentPassword = "";
let currentAuthRole = "main";
let currentCachedData = [];
let chartInstances = []; // To track and destroy old charts

// Initialize Calendar
const datePicker = flatpickr("#dateInput", {
    dateFormat: "Y-m-d",
    disableMobile: "true",
    theme: "dark",
    maxDate: "today",
    onChange: function (selectedDates, dateStr, instance) {
        if (!dateStr) return;
        const train = trainSelect.value;
        const station = stationSelect.value;

        if (!train || !station) {
            Swal.fire({
                icon: 'warning',
                title: 'Missing Fields',
                text: 'Please select Rake Number and Station before selecting the Date.',
                background: 'var(--surface)',
                color: 'var(--text-main)',
                confirmButtonColor: 'var(--primary)',
                returnFocus: false
            });
            instance.clear();
            instance.close();
            document.getElementById('dateInput').blur();
            return;
        }

        instance.close();
        document.getElementById('dateInput').blur();
        fetchAndPopulateData(train, station, dateStr);
    }
});

// Initialize Calendar for Arrival Report (DD-MM-YYYY format)
const arrivalDatePicker = flatpickr("#arrivalDateInput", {
    dateFormat: "d-m-Y",
    defaultDate: "today",
    disableMobile: "true",
    theme: "dark",
    maxDate: "today",
    onChange: function () {
        if (arrivalSectionsWrapper && arrivalSectionsWrapper.style.display !== 'none') {
            arrivalSectionsWrapper.style.display = 'none';
            if (arrivalLoadStatus) {
                arrivalLoadStatus.textContent = 'Date changed. Click "Load Report" to view or enter data for this date.';
                arrivalLoadStatus.style.color = 'var(--text-muted)';
            }
        }
    }
});

// Initialize Calendar for Rail Madad Feedback Report
const rmReportDatePicker = flatpickr("#rmReportDateInput", {
    dateFormat: "d-m-Y",
    disableMobile: "true",
    theme: "dark",
    maxDate: "today",
    onChange: function () {
        const wrapper = document.getElementById('rmReportContentWrapper');
        if (wrapper && wrapper.style.display !== 'none') {
            wrapper.style.display = 'none';
            const status = document.getElementById('rmReportLoadStatus');
            if (status) {
                status.textContent = 'Date changed. Click "Load Rail Madad Complaints" to fetch records.';
                status.style.color = 'var(--text-muted)';
            }
        }
        if (typeof updateRmCacheStatusUI === 'function') {
            updateRmCacheStatusUI();
        }
    }
});

// Initialize Calendar for LocoNet Fault Data
const lnDatePicker = flatpickr("#lnDateInput", {
    dateFormat: "d-m-Y",
    defaultDate: "today",
    disableMobile: "true",
    theme: "dark",
    maxDate: "today",
    onChange: function () {
        const wrapper = document.getElementById('lnResultsWrapper');
        if (wrapper && wrapper.style.display !== 'none') {
            wrapper.style.display = 'none';
            const status = document.getElementById('lnLoadStatus');
            if (status) {
                status.textContent = 'Date changed. Click "Load All Faults for Day" to fetch records.';
                status.style.color = 'var(--text-muted)';
            }
        }
    }
});

// ============================================================================
// ANDROID HARDWARE BACK BUTTON & NAVIGATION HISTORY MANAGER
// ============================================================================
let appNavDepth = 0;
let isModalHistoryPopping = false;
let lastBackPressTime = 0;

function pushNavState(state) {
    try {
        history.pushState(state || { t: Date.now() }, '');
        appNavDepth++;
    } catch (e) {
        console.warn('History pushState failed:', e);
    }
}

function safelyPopModalHistory() {
    if (appNavDepth > 0) {
        appNavDepth--;
        isModalHistoryPopping = true;
        setTimeout(() => { isModalHistoryPopping = false; }, 350);
        window.history.back();
    }
}

function initAppHistory() {
    try {
        history.replaceState({ screen: 'menu_base' }, '');
        history.pushState({ screen: 'menu_root' }, '');
        appNavDepth = 0;
    } catch (e) {
        console.warn('initAppHistory failed:', e);
    }
}

function showExitToast(message = 'Press back again to exit') {
    let toast = document.getElementById('androidExitToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'androidExitToast';
        toast.className = 'android-exit-toast';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

function doClosePdfViewer() {
    if (typeof resetPdfViewerState === 'function') resetPdfViewerState();
    const overlay = document.getElementById('pdfViewerOverlay');
    const iframe = document.getElementById('pdfIframe');
    if (iframe) iframe.src = '';
    if (overlay) overlay.style.display = 'none';
}

function doCloseGeneratedPdfPreview() {
    const overlay = document.getElementById('generatedPdfOverlay');
    const iframe = document.getElementById('generatedPdfIframe');
    const pagesContainer = document.getElementById('generatedPdfPagesContainer');
    if (iframe) iframe.src = '';
    if (pagesContainer) pagesContainer.innerHTML = '';
    if (overlay) overlay.style.display = 'none';
    if (typeof generatedPdfState !== 'undefined') {
        generatedPdfState.blob = null;
        generatedPdfState.file = null;
    }
}

function applyMenuRoleVisibility() {
    const items = document.querySelectorAll('#menuScreen .menu-grid > *');
    items.forEach(el => {
        if (el.id === 'installAppBtn') {
            if (currentAuthRole === 'before_after') el.style.display = 'none';
            return;
        }
        if (currentAuthRole === 'before_after') {
            el.style.display = (el.id === 'btnBeforeAfter') ? '' : 'none';
        } else {
            el.style.display = '';
        }
    });
}

function doBackToMenu() {
    hideAllScreens();
    if (currentAuthRole === 'amc') {
        const amcMenu = document.getElementById('amcMenuScreen');
        if (amcMenu) amcMenu.style.display = 'flex';
    } else {
        applyMenuRoleVisibility();
        if (menuScreen) menuScreen.style.display = 'flex';
    }
}

function logoutFromApp() {
    currentPassword = "";
    currentAuthRole = "main";
    appNavDepth = 0;
    applyMenuRoleVisibility();
    document.body.classList.remove('logged-in');
    hideAllScreens();
    if (passwordInput) {
        passwordInput.value = '';
        setTimeout(() => passwordInput.focus(), 50);
    }
    if (passwordError) passwordError.classList.add('hidden');
    if (passwordModal) passwordModal.style.display = 'flex';
}
window.logoutFromApp = logoutFromApp;

function handleAppBack() {
    // 0. Close Modals if open
    const amcDefectModal = document.getElementById('amcDefectModal');
    if (amcDefectModal && amcDefectModal.style.display !== 'none') {
        closeAmcDefectModal(true);
        return true;
    }
    const maintPendingModal = document.getElementById('maintPendingModal');
    if (maintPendingModal && maintPendingModal.style.display !== 'none') {
        closeMaintPendingModal(true);
        return true;
    }
    const maintRemarkModal = document.getElementById('maintRemarkModal');
    if (maintRemarkModal && maintRemarkModal.style.display !== 'none') {
        closeMaintRemarkModal(true);
        return true;
    }
    const detentionModal = document.getElementById('detentionModal');
    if (detentionModal && detentionModal.style.display !== 'none') {
        closeDetentionModal(true);
        return true;
    }
    const rmModal = document.getElementById('railMadadModal');
    if (rmModal && rmModal.style.display !== 'none') {
        closeRailMadadModal(true);
        return true;
    }
    const defectModal = document.getElementById('defectModal');
    if (defectModal && defectModal.style.display !== 'none') {
        closeDefectModal(true);
        return true;
    }

    // 1. Close SweetAlert modal if open
    if (window.Swal && typeof Swal.isVisible === 'function' && Swal.isVisible()) {
        Swal.close();
        try { history.pushState({ screen: 'retained' }, ''); } catch (e) { }
        return true;
    }

    // 2. Close Generated PDF Preview overlay if open
    const genPdfOverlay = document.getElementById('generatedPdfOverlay');
    if (genPdfOverlay && genPdfOverlay.style.display !== 'none') {
        doCloseGeneratedPdfPreview();
        return true;
    }

    // 3. Close Manuals PDF Viewer overlay if open
    const pdfOverlay = document.getElementById('pdfViewerOverlay');
    if (pdfOverlay && pdfOverlay.style.display !== 'none') {
        doClosePdfViewer();
        return true;
    }

    // 4. Handle Troubleshooting Manuals folder navigation
    const manualsScreen = document.getElementById('manualsScreen');
    if (manualsScreen && manualsScreen.style.display !== 'none') {
        if (typeof manualsBrowserState !== 'undefined' && manualsBrowserState.searchMode) {
            manualsBrowserState.searchMode = false;
            const searchInput = document.getElementById('manualsSearchInput');
            if (searchInput) searchInput.value = '';
            const currentFolder = manualsBrowserState.stack && manualsBrowserState.stack[manualsBrowserState.stack.length - 1];
            if (currentFolder) fetchAndRenderFolder(currentFolder.id);
            try { history.pushState({ screen: 'manualsFolder' }, ''); } catch (e) { }
            return true;
        }
        if (typeof manualsBrowserState !== 'undefined' && manualsBrowserState.stack && manualsBrowserState.stack.length > 1) {
            manualsBrowserState.stack.pop();
            const prev = manualsBrowserState.stack[manualsBrowserState.stack.length - 1];
            if (prev) fetchAndRenderFolder(prev.id);
            return true;
        }
        // At root of manuals -> go back to menu
        doBackToMenu();
        return true;
    }

    // 5. Any active sub-screen -> go back to menu
    const dataEntryScreen = document.getElementById('dataEntryScreen');
    const arrivalReportScreen = document.getElementById('arrivalReportScreen');
    const maintScreen = document.getElementById('maintenanceRemarksScreen');
    const rmReportScreen = document.getElementById('railMadadReportScreen');
    const beforeAfterScreen = document.getElementById('beforeAfterScreen');
    const loconetFaultsScreen = document.getElementById('loconetFaultsScreen');
    const amcEntryScreen = document.getElementById('amcEntryScreen');
    const amcSettingsScreen = document.getElementById('amcSettingsScreen');
    const dashboardScreen = document.getElementById('dashboardScreen');
    const settingsScreen = document.getElementById('settingsScreen');

    const isSubScreenActive = (
        (dataEntryScreen && dataEntryScreen.style.display !== 'none') ||
        (arrivalReportScreen && arrivalReportScreen.style.display !== 'none') ||
        (maintScreen && maintScreen.style.display !== 'none') ||
        (rmReportScreen && rmReportScreen.style.display !== 'none') ||
        (beforeAfterScreen && beforeAfterScreen.style.display !== 'none') ||
        (loconetFaultsScreen && loconetFaultsScreen.style.display !== 'none') ||
        (amcEntryScreen && amcEntryScreen.style.display !== 'none') ||
        (amcSettingsScreen && amcSettingsScreen.style.display !== 'none') ||
        (dashboardScreen && dashboardScreen.style.display !== 'none') ||
        (settingsScreen && settingsScreen.style.display !== 'none')
    );

    if (isSubScreenActive) {
        doBackToMenu();
        return true;
    }

    // 6. On Main Menu or AMC Menu screen
    const amcMenuScreen = document.getElementById('amcMenuScreen');
    if (amcMenuScreen && amcMenuScreen.style.display !== 'none') {
        return false;
    }
    const menuScreen = document.getElementById('menuScreen');
    if (menuScreen && menuScreen.style.display !== 'none') {
        const list = document.getElementById('rakeDashboardsList');
        if (list && list.style.display === 'flex') {
            toggleRakeDashboards();
            try { history.pushState({ screen: 'menu_root' }, ''); } catch (e) { }
            return true;
        }
        // Truly at root menu
        return false;
    }

    return false;
}

function triggerAppBack() {
    // 1. Immediately execute back navigation in UI for instant responsiveness
    handleAppBack();

    // 2. Synchronize browser history stack
    if (appNavDepth > 0) {
        appNavDepth--;
        isModalHistoryPopping = true;
        setTimeout(() => { isModalHistoryPopping = false; }, 350);
        window.history.back();
    }
}

// Navigation Functions
function hideAllScreens() {
    document.body.classList.remove('arrival-report-active');
    passwordModal.style.display = 'none';
    menuScreen.style.display = 'none';
    dataEntryScreen.style.display = 'none';
    dashboardScreen.style.display = 'none';
    if (arrivalReportScreen) arrivalReportScreen.style.display = 'none';
    const maintScreen = document.getElementById('maintenanceRemarksScreen');
    if (maintScreen) maintScreen.style.display = 'none';
    const rmReportScreen = document.getElementById('railMadadReportScreen');
    if (rmReportScreen) rmReportScreen.style.display = 'none';
    const beforeAfterScreen = document.getElementById('beforeAfterScreen');
    if (beforeAfterScreen) beforeAfterScreen.style.display = 'none';
    const loconetFaultsScreen = document.getElementById('loconetFaultsScreen');
    if (loconetFaultsScreen) loconetFaultsScreen.style.display = 'none';
    const amcMenuScreen = document.getElementById('amcMenuScreen');
    if (amcMenuScreen) amcMenuScreen.style.display = 'none';
    const amcEntryScreen = document.getElementById('amcEntryScreen');
    if (amcEntryScreen) amcEntryScreen.style.display = 'none';
    const amcSettingsScreen = document.getElementById('amcSettingsScreen');
    if (amcSettingsScreen) amcSettingsScreen.style.display = 'none';
    const settingsScreen = document.getElementById('settingsScreen');
    if (settingsScreen) settingsScreen.style.display = 'none';
    const manualsScreen = document.getElementById('manualsScreen');
    if (manualsScreen) manualsScreen.style.display = 'none';
    doClosePdfViewer();
    doCloseGeneratedPdfPreview();
    if (typeof closeDefectModal === 'function') closeDefectModal(true);
    if (typeof closeRailMadadModal === 'function') closeRailMadadModal(true);
    if (typeof closeDetentionModal === 'function') closeDetentionModal(true);
    if (typeof closeMaintRemarkModal === 'function') closeMaintRemarkModal(true);
    if (typeof closeMaintPendingModal === 'function') closeMaintPendingModal(true);
    if (typeof closeAmcDefectModal === 'function') closeAmcDefectModal(true);
}

function backToMenu() {
    triggerAppBack();
}
window.backToMenu = backToMenu;

function manualsGoBack() {
    triggerAppBack();
}
window.manualsGoBack = manualsGoBack;

// Native Popstate Listener for Android Back Button & Gestures
window.addEventListener('popstate', (e) => {
    // If programmatic history pop is in progress, ignore this event
    if (isModalHistoryPopping) {
        isModalHistoryPopping = false;
        return;
    }

    // If password modal is active (user not logged in yet), allow native behavior
    const passwordModal = document.getElementById('passwordModal');
    if (passwordModal && passwordModal.style.display !== 'none' && !document.body.classList.contains('logged-in')) {
        return;
    }

    if (appNavDepth > 0) {
        appNavDepth--;
    }

    const handled = handleAppBack();

    if (!handled) {
        // User is at root Main Menu: Double-tap to exit pattern
        const now = Date.now();
        if (now - lastBackPressTime < 2000) {
            // Second back press within 2s -> Allow app to close
            lastBackPressTime = 0;
            window.history.back();
        } else {
            // First back press -> Show toast & re-arm guard entry
            lastBackPressTime = now;
            showExitToast('Press back again to exit');
            try {
                history.pushState({ screen: 'menu_root' }, '');
            } catch (err) { }
        }
    }
});

window.addEventListener('DOMContentLoaded', () => {
    const passwordModal = document.getElementById('passwordModal');
    if (!passwordModal || passwordModal.style.display === 'none' || document.body.classList.contains('logged-in')) {
        initAppHistory();
    }
});

function toggleRakeDashboards() {
    const list = document.getElementById('rakeDashboardsList');
    const chevron = document.getElementById('dashboardsChevron');
    const toggleBtn = document.getElementById('rakeDashboardsBtn');
    if (!list) return;

    const isHidden = (list.style.display === 'none');
    if (isHidden) {
        list.style.display = 'flex';
        list.classList.add('expanded');
        if (chevron) {
            chevron.textContent = '▲';
            chevron.classList.add('rotated');
        }
        if (toggleBtn) toggleBtn.classList.add('active');
        setTimeout(() => {
            list.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 80);
    } else {
        list.style.display = 'none';
        list.classList.remove('expanded');
        if (chevron) {
            chevron.textContent = '▼';
            chevron.classList.remove('rotated');
        }
        if (toggleBtn) toggleBtn.classList.remove('active');
    }
}

function clearForm() {
    form.reset();
    datePicker.clear();
    coachesContainer.innerHTML = '';
    stationSelect.innerHTML = '<option value="">-- Select Station --</option>';
    stationSelect.disabled = true;
    technicianSelect.innerHTML = '<option value="">-- Select Token --</option>';
    technicianSelect.disabled = true;
    updateStatus("", "");
    isTemperatureSaved = false;
}

// Convert any date value/string to DD-MM-YYYY format
function formatToDDMMYYYY(val) {
    if (!val) return '';
    if (val instanceof Date) {
        const d = String(val.getDate()).padStart(2, '0');
        const m = String(val.getMonth() + 1).padStart(2, '0');
        const y = val.getFullYear();
        return `${d}-${m}-${y}`;
    }
    const s = String(val).trim();
    // Match YYYY-MM-DD
    const ymd = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    if (ymd) {
        return `${String(ymd[3]).padStart(2, '0')}-${String(ymd[2]).padStart(2, '0')}-${ymd[1]}`;
    }
    // Match DD-MM-YYYY
    const dmy = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
    if (dmy) {
        return `${String(dmy[1]).padStart(2, '0')}-${String(dmy[2]).padStart(2, '0')}-${dmy[3]}`;
    }
    return s;
}

// Parse time string in HH:MM, HH;MM, HH.MM, or 4-digit HHMM formats
function parseTimeComponents(str) {
    if (!str) return null;
    const clean = String(str).trim();
    // Match HH:MM or HH;MM or HH.MM or HH-MM
    let m = clean.match(/^(\d{1,2})[:;\.\-\s](\d{1,2})$/);
    if (m) {
        let h = parseInt(m[1], 10);
        let min = parseInt(m[2], 10);
        if (h >= 0 && h < 24 && min >= 0 && min < 60) {
            return {
                h,
                min,
                formatted: `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`
            };
        }
    }
    // Match 3 or 4 digits like 930 or 1430
    m = clean.match(/^(\d{1,2})(\d{2})$/);
    if (m) {
        let h = parseInt(m[1], 10);
        let min = parseInt(m[2], 10);
        if (h >= 0 && h < 24 && min >= 0 && min < 60) {
            return {
                h,
                min,
                formatted: `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`
            };
        }
    }
    return null;
}

// Calculation of detention duration
function calculateDetentionDuration(fromStr, toStr) {
    const t1 = parseTimeComponents(fromStr);
    const t2 = parseTimeComponents(toStr);
    if (!t1 || !t2) return '';

    let diffMinutes = (t2.h * 60 + t2.min) - (t1.h * 60 + t1.min);
    if (diffMinutes < 0) {
        diffMinutes += 24 * 60; // Crosses midnight
    }

    if (diffMinutes === 0) return '0 mins';
    if (diffMinutes < 60) return `${diffMinutes} mins`;

    const hrs = Math.floor(diffMinutes / 60);
    const mins = diffMinutes % 60;
    return mins > 0 ? `${hrs} hr ${mins} mins` : `${hrs} hr`;
}

// ============================================================================
// DYNAMIC DROPDOWN DATA MANAGEMENT (READ FROM "drop down data" GOOGLE SHEET)
// ============================================================================
const DEFAULT_DROPDOWN_DATA = {
    trainNos: ["26651/2", "20661/2"],
    rakeNos: ["IC2008", "IC2015", "IC2021", "IC2006", "IC2029", "IC2058", "IC2059"],
    mainCategories: [
        "Coach Cleanliness",
        "Coach Maintenenace",
        "Water Availability",
        "Staff Behavior",
        "Corruption & Bribery",
        "miscellaneous"
    ],
    subCategories: [
        "Broken / Missing Toilet Fittings",
        "Tap Leaking / Tap Not Working:",
        "Window / Door Locking System Broken:",
        "Window / Seat Broken:",
        "Jerks / Abnormal Sound:",
        "Others:",
        "Toilets:",
        "Washbasins:",
        "Coach Interior",
        "Coach Exterior",
        "Cockroach / Rodent"
    ],
    defectCategories: [
        "IC door",
        "Plug door",
        "Vaccum Toilet",
        "Seat and accessory",
        "Gangway",
        "CCTV",
        "Driver cab",
        "Undergear",
        "Air",
        "Propulsion",
        "Window glass",
        "Roller Blinder",
        "Others"
    ],
    detentionCategories: [
        "Plug door",
        "CRO",
        "Propulsion",
        "Air Brake",
        "Undergear",
        "Others"
    ],
    staffTokens: DEFAULT_STAFF_TOKENS
};

// Clear legacy cached dropdown keys to purge stale train numbers
try {
    ['app_dropdown_data', 'app_dropdown_data_v2', 'app_dropdown_data_v3', 'app_dropdown_data_v4', 'app_dropdown_data_v5', 'app_dropdown_data_v6'].forEach(k => localStorage.removeItem(k));
} catch (e) {
    console.warn('Storage cleanup warning:', e);
}

const DROPDOWN_CACHE_KEY = 'app_dropdown_data_v7';

let cachedDropdownData = (() => {
    try {
        const saved = localStorage.getItem(DROPDOWN_CACHE_KEY);
        if (saved) {
            const parsed = JSON.parse(saved);
            if (parsed && Array.isArray(parsed.trainNos) && Array.isArray(parsed.rakeNos) &&
                Array.isArray(parsed.mainCategories) && Array.isArray(parsed.subCategories)) {
                if (!Array.isArray(parsed.staffTokens) || parsed.staffTokens.length === 0) {
                    parsed.staffTokens = [...DEFAULT_STAFF_TOKENS];
                }
                return parsed;
            }
        }
    } catch (e) {
        console.warn('Could not read cached dropdown data:', e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_DROPDOWN_DATA));
})();

function isCustomSubCategory(val) {
    if (!val) return false;
    const clean = String(val).replace(/:$/, '').trim().toLowerCase();
    const list = (cachedDropdownData.subCategories && cachedDropdownData.subCategories.length > 0)
        ? cachedDropdownData.subCategories
        : DEFAULT_DROPDOWN_DATA.subCategories;
    return !list.some(s => String(s).replace(/:$/, '').trim().toLowerCase() === clean);
}

function buildMainCategoryOptions(selected = '') {
    let html = '<option value="">-- Select Main Category --</option>';
    let found = false;
    const list = (cachedDropdownData.mainCategories && cachedDropdownData.mainCategories.length > 0)
        ? cachedDropdownData.mainCategories
        : DEFAULT_DROPDOWN_DATA.mainCategories;

    list.forEach(cat => {
        const isSel = (cat.trim().toLowerCase() === (selected || '').trim().toLowerCase());
        if (isSel) found = true;
        html += `<option value="${cat}" ${isSel ? 'selected' : ''}>${cat}</option>`;
    });

    if (selected && !found) {
        html += `<option value="${selected}" selected>${selected}</option>`;
    }
    return html;
}

function buildSubCategoryOptions(selected = '') {
    let html = '<option value="">-- Select Sub Category --</option>';
    let found = false;
    const list = (cachedDropdownData.subCategories && cachedDropdownData.subCategories.length > 0)
        ? cachedDropdownData.subCategories
        : DEFAULT_DROPDOWN_DATA.subCategories;

    list.forEach(sub => {
        const clean = sub.replace(/:$/, '').trim();
        const isSel = (clean.toLowerCase() === (selected || '').trim().toLowerCase() ||
            sub.trim().toLowerCase() === (selected || '').trim().toLowerCase());
        if (isSel) found = true;
        html += `<option value="${clean}" ${isSel ? 'selected' : ''}>${clean}</option>`;
    });

    const isCustom = selected && !found && selected !== 'Other' && selected !== 'Others:';
    if (isCustom) {
        html += `<option value="${selected}" selected>${selected}</option>`;
        found = true;
    }
    html += `<option value="Other" ${(!found && selected) || selected === 'Other' || selected === 'Others:' ? 'selected' : ''}>Other (Type custom)</option>`;
    return html;
}

function buildDefectCategoryOptions(selected = '') {
    let html = '<option value="">-- Select Defect Category --</option>';
    let found = false;
    const list = (cachedDropdownData.defectCategories && cachedDropdownData.defectCategories.length > 0)
        ? cachedDropdownData.defectCategories
        : DEFAULT_DROPDOWN_DATA.defectCategories;

    list.forEach(cat => {
        const isSel = (cat.trim().toLowerCase() === (selected || '').trim().toLowerCase());
        if (isSel) found = true;
        html += `<option value="${cat}" ${isSel ? 'selected' : ''}>${cat}</option>`;
    });

    if (selected && !found) {
        html += `<option value="${selected}" selected>${selected}</option>`;
    }
    return html;
}

function buildDetentionCategoryOptions(selected = '') {
    let html = '<option value="">-- Select Detention Category --</option>';
    let found = false;
    const list = (cachedDropdownData.detentionCategories && cachedDropdownData.detentionCategories.length > 0)
        ? cachedDropdownData.detentionCategories
        : DEFAULT_DROPDOWN_DATA.detentionCategories;

    list.forEach(cat => {
        const isSel = (cat.trim().toLowerCase() === (selected || '').trim().toLowerCase());
        if (isSel) found = true;
        html += `<option value="${cat}" ${isSel ? 'selected' : ''}>${cat}</option>`;
    });

    if (selected && !found) {
        html += `<option value="${selected}" selected>${selected}</option>`;
    }
    return html;
}

function populateArrivalDropdowns() {
    if (arrivalRakeSelect) {
        const currentRake = arrivalRakeSelect.value;
        const rakes = (cachedDropdownData.rakeNos && cachedDropdownData.rakeNos.length > 0)
            ? cachedDropdownData.rakeNos
            : DEFAULT_DROPDOWN_DATA.rakeNos;

        let html = '<option value="">-- Select Rake --</option>';
        rakes.forEach(r => {
            const sel = (r === currentRake) ? 'selected' : '';
            html += `<option value="${r}" ${sel}>${r}</option>`;
        });
        arrivalRakeSelect.innerHTML = html;
        if (currentRake && rakes.includes(currentRake)) {
            arrivalRakeSelect.value = currentRake;
        } else {
            arrivalRakeSelect.value = '';
        }
    }

    if (arrivalTrainSelect) {
        const currentTrain = arrivalTrainSelect.value;
        const trains = (cachedDropdownData.trainNos && cachedDropdownData.trainNos.length > 0)
            ? cachedDropdownData.trainNos
            : DEFAULT_DROPDOWN_DATA.trainNos;

        let html = '<option value="">-- Select Train No --</option>';
        let found = false;
        trains.forEach(t => {
            const sel = (t === currentTrain) ? 'selected' : '';
            if (sel) found = true;
            html += `<option value="${t}" ${sel}>${t}</option>`;
        });
        html += `<option value="Other" ${currentTrain === 'Other' ? 'selected' : ''}>Other (Enter custom)</option>`;
        arrivalTrainSelect.innerHTML = html;
        if (currentTrain && found) {
            arrivalTrainSelect.value = currentTrain;
        } else if (currentTrain === 'Other') {
            arrivalTrainSelect.value = 'Other';
        } else {
            arrivalTrainSelect.value = '';
        }
    }
}

function refreshRailMadadDropdowns() {
    if (!railMadadContainer) return;
    railMadadContainer.querySelectorAll('.entry-card').forEach(card => {
        const mainSel = card.querySelector('.rm-main-category');
        if (mainSel) {
            const currentMain = mainSel.value;
            mainSel.innerHTML = buildMainCategoryOptions(currentMain);
            if (currentMain) mainSel.value = currentMain;
        }
        const subSel = card.querySelector('.rm-sub-category');
        const subCustom = card.querySelector('.rm-sub-category-custom');
        if (subSel) {
            const currentSub = (subSel.value === 'Other' && subCustom) ? subCustom.value : subSel.value;
            const isCustom = isCustomSubCategory(currentSub);
            subSel.innerHTML = buildSubCategoryOptions(isCustom ? 'Other' : currentSub);
            if (isCustom && currentSub) {
                subSel.value = 'Other';
                if (subCustom) {
                    subCustom.style.display = 'block';
                    subCustom.value = currentSub;
                }
            } else if (currentSub) {
                subSel.value = currentSub;
            }
        }
    });

    const rmMainSel = document.getElementById('rmModalMainCatSelect');
    if (rmMainSel) {
        const cur = rmMainSel.value;
        rmMainSel.innerHTML = buildMainCategoryOptions(cur);
        if (cur) rmMainSel.value = cur;
    }
    const rmSubSel = document.getElementById('rmModalSubCatSelect');
    if (rmSubSel) {
        const cur = rmSubSel.value;
        rmSubSel.innerHTML = buildSubCategoryOptions(cur);
        if (cur) rmSubSel.value = cur;
    }
}

function refreshDefectDropdowns() {
    if (defectsContainer) {
        defectsContainer.querySelectorAll('.defect-row').forEach(row => {
            const catSel = row.querySelector('.defect-cat-select');
            if (catSel && catSel.tagName === 'SELECT') {
                const current = catSel.value;
                catSel.innerHTML = buildDefectCategoryOptions(current);
                if (current) catSel.value = current;
            }
        });
    }
    const modalCatSel = document.getElementById('defectModalCategorySelect');
    if (modalCatSel) {
        const current = modalCatSel.value;
        modalCatSel.innerHTML = buildDefectCategoryOptions(current);
        if (current) modalCatSel.value = current;
    }
}

function refreshDetentionDropdowns() {
    if (detentionsContainer) {
        detentionsContainer.querySelectorAll('.entry-card, .detention-list-item').forEach(card => {
            const catSel = card.querySelector('.detention-category-select');
            if (catSel && catSel.tagName === 'SELECT') {
                const current = catSel.value;
                catSel.innerHTML = buildDetentionCategoryOptions(current);
                if (current) catSel.value = current;
            }
        });
    }
    const modalCatSel = document.getElementById('detentionModalCategorySelect');
    if (modalCatSel) {
        const current = modalCatSel.value;
        modalCatSel.innerHTML = buildDetentionCategoryOptions(current);
        if (current) modalCatSel.value = current;
    }
}

async function fetchDropdownData() {
    try {
        const targetUrl = ARRIVAL_REPORT_WEB_APP_URL || OLD_WEB_APP_URL;
        const passwordParam = currentPassword ? `&password=${encodeURIComponent(currentPassword)}` : '';
        const res = await fetch(`${targetUrl}?action=get_dropdown_data${passwordParam}`);
        const result = await res.json();
        if (result && result.status === "success") {
            let updated = false;
            if (Array.isArray(result.trainNos) && result.trainNos.length > 0) {
                cachedDropdownData.trainNos = result.trainNos;
                updated = true;
            }
            if (Array.isArray(result.rakeNos) && result.rakeNos.length > 0) {
                cachedDropdownData.rakeNos = result.rakeNos;
                updated = true;
            }
            if (Array.isArray(result.mainCategories) && result.mainCategories.length > 0) {
                cachedDropdownData.mainCategories = result.mainCategories;
                updated = true;
            }
            if (Array.isArray(result.subCategories) && result.subCategories.length > 0) {
                cachedDropdownData.subCategories = result.subCategories;
                updated = true;
            }
            if (Array.isArray(result.defectCategories) && result.defectCategories.length > 0) {
                cachedDropdownData.defectCategories = result.defectCategories;
                updated = true;
            }
            if (Array.isArray(result.detentionCategories) && result.detentionCategories.length > 0) {
                cachedDropdownData.detentionCategories = result.detentionCategories;
                updated = true;
            }
            if (Array.isArray(result.staffTokens) && result.staffTokens.length > 0) {
                cachedDropdownData.staffTokens = result.staffTokens;
                updated = true;
            }

            if (updated) {
                try {
                    localStorage.setItem(DROPDOWN_CACHE_KEY, JSON.stringify(cachedDropdownData));
                } catch (e) {
                    console.warn('Failed to save dropdown data to localStorage:', e);
                }
                populateArrivalDropdowns();
                refreshRailMadadDropdowns();
                refreshDefectDropdowns();
                refreshDetentionDropdowns();
                refreshAllCoachDropdowns();
                if (typeof populateTechnicianSelect === 'function') {
                    populateTechnicianSelect(trainSelect ? trainSelect.value : '');
                }
            }
        }
    } catch (err) {
        console.warn('Failed to fetch dropdown data from sheet:', err);
    }
}

function getCoachesList() {
    let rake = arrivalRakeSelect ? arrivalRakeSelect.value : '';
    if (!rake) {
        const rmRake = document.getElementById('rmReportRakeSelect');
        if (rmRake && rmRake.value) rake = rmRake.value;
    }
    if (rake && TRAIN_COACHES[rake]) {
        return TRAIN_COACHES[rake];
    }
    if (rake) {
        return ['C1', 'C2', 'E1', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8'];
    }
    return [];
}

function buildCoachOptions(selectedCoach = '', includeAllOption = false) {
    const coaches = getCoachesList();
    let html = '<option value="">-- Select Coach --</option>';
    if (includeAllOption) {
        const isAllSelected = (selectedCoach === 'Rake / Loco / All') ? 'selected' : '';
        html += `<option value="Rake / Loco / All" ${isAllSelected}>Rake / Loco / All</option>`;
    }
    let found = false;
    coaches.forEach(c => {
        const sel = (c.toLowerCase() === (selectedCoach || '').toLowerCase()) ? 'selected' : '';
        if (sel) found = true;
        html += `<option value="${c}" ${sel}>${c.toUpperCase()}</option>`;
    });
    if (selectedCoach && !found && selectedCoach !== 'Rake / Loco / All') {
        html += `<option value="${selectedCoach}" selected>${selectedCoach.toUpperCase()}</option>`;
    }
    return html;
}

function refreshAllCoachDropdowns() {
    if (defectsContainer) {
        defectsContainer.querySelectorAll('.defect-coach-select').forEach(sel => {
            if (sel.tagName === 'SELECT') {
                const current = sel.value;
                sel.innerHTML = buildCoachOptions(current);
            }
        });
    }
    const modalCoachSel = document.getElementById('defectModalCoachSelect');
    if (modalCoachSel) {
        const current = modalCoachSel.value;
        modalCoachSel.innerHTML = buildCoachOptions(current);
        if (current) modalCoachSel.value = current;
    }
    if (railMadadContainer) {
        railMadadContainer.querySelectorAll('.rm-coach-select').forEach(sel => {
            if (sel.tagName === 'SELECT') {
                const current = sel.value;
                sel.innerHTML = buildCoachOptions(current);
            }
        });
    }
    const rmModalCoachSel = document.getElementById('rmModalCoachSelect');
    if (rmModalCoachSel) {
        const current = rmModalCoachSel.value;
        rmModalCoachSel.innerHTML = buildCoachOptions(current);
        if (current) rmModalCoachSel.value = current;
    }
    if (detentionsContainer) {
        detentionsContainer.querySelectorAll('.detention-coach-select').forEach(sel => {
            if (sel.tagName === 'SELECT') {
                const current = sel.value;
                sel.innerHTML = buildCoachOptions(current, true);
            }
        });
    }
    const detModalCoachSel = document.getElementById('detentionModalCoachSelect');
    if (detModalCoachSel) {
        const current = detModalCoachSel.value;
        detModalCoachSel.innerHTML = buildCoachOptions(current, true);
        if (current) detModalCoachSel.value = current;
    }
}

// Section 1: Defects (Compact List View & Modal)
let editingDefectRow = null;

function addDefectRow(coach = '', category = '', desc = '') {
    if (!defectsContainer) return;
    let c = coach;
    let cat = category;
    let d = desc;
    if (typeof coach === 'object' && coach !== null) {
        c = coach.CoachNo || '';
        cat = coach.Category || '';
        d = coach.IssueDescription || '';
    }

    const placeholder = defectsContainer.querySelector('.defects-empty-placeholder');
    if (placeholder) placeholder.remove();

    const index = defectsContainer.querySelectorAll('.defect-row').length + 1;
    const row = document.createElement('div');
    row.className = 'defect-list-item defect-row';
    row.innerHTML = `
        <input type="hidden" class="defect-coach-select" value="${escapeHtml(c || '')}">
        <input type="hidden" class="defect-cat-select" value="${escapeHtml(cat || '')}">
        <textarea class="defect-desc-input" style="display: none;">${escapeHtml(d || '')}</textarea>

        <div class="defect-item-main" onclick="openEditDefectModal(this.closest('.defect-row'))" title="Click to edit defect">
            <div class="defect-item-badges">
                <span class="defect-badge-index">#${index}</span>
                <span class="defect-badge-coach">${escapeHtml(c || 'Coach ?')}</span>
                <span class="defect-badge-cat">${escapeHtml(cat || 'General')}</span>
            </div>
            <div class="item-mini-header">Defect Details:</div>
            <div class="defect-item-desc">${escapeHtml(d || '(No description entered)')}</div>
        </div>
        <div class="defect-item-actions">
            <button type="button" class="defect-action-btn edit" onclick="openEditDefectModal(this.closest('.defect-row'))" title="Edit defect">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
                <span>Edit</span>
            </button>
            <button type="button" class="defect-action-btn remove remove-btn" onclick="removeDefectItem(this.closest('.defect-row'))" title="Remove defect">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        </div>
    `;

    defectsContainer.appendChild(row);
    checkDefectsEmpty();
    return row;
}

function removeDefectItem(row) {
    if (!row) return;
    row.remove();
    renumberCards(defectsContainer, 'Defect');
    checkDefectsEmpty();
    isArrivalReportSaved = false;
}
window.removeDefectItem = removeDefectItem;

function openAddDefectModal() {
    editingDefectRow = null;
    expandArrivalSection('defects');

    const modalTitle = document.getElementById('defectModalTitle');
    const nextIdx = defectsContainer ? defectsContainer.querySelectorAll('.defect-row').length + 1 : 1;
    if (modalTitle) modalTitle.textContent = `Add Defect #${nextIdx}`;

    const coachSel = document.getElementById('defectModalCoachSelect');
    if (coachSel) coachSel.innerHTML = buildCoachOptions('');

    const catSel = document.getElementById('defectModalCategorySelect');
    if (catSel) catSel.innerHTML = buildDefectCategoryOptions('');

    const descInput = document.getElementById('defectModalDescInput');
    if (descInput) descInput.value = '';

    const modal = document.getElementById('defectModal');
    if (modal) modal.style.display = 'flex';

    if (descInput) setTimeout(() => descInput.focus(), 150);

    pushNavState({ modal: 'defect' });
}
window.openAddDefectModal = openAddDefectModal;

function openEditDefectModal(row) {
    if (!row) return;
    editingDefectRow = row;

    const coachInput = row.querySelector('.defect-coach-select');
    const catInput = row.querySelector('.defect-cat-select');
    const descArea = row.querySelector('.defect-desc-input');

    const coach = coachInput ? coachInput.value : '';
    const cat = catInput ? catInput.value : '';
    const desc = descArea ? descArea.value : '';

    const indexBadge = row.querySelector('.defect-badge-index');
    const indexText = indexBadge ? indexBadge.textContent : '';

    const modalTitle = document.getElementById('defectModalTitle');
    if (modalTitle) modalTitle.textContent = `Edit Defect ${indexText}`;

    const coachSel = document.getElementById('defectModalCoachSelect');
    if (coachSel) {
        coachSel.innerHTML = buildCoachOptions(coach);
        if (coach) coachSel.value = coach;
    }

    const catSel = document.getElementById('defectModalCategorySelect');
    if (catSel) {
        catSel.innerHTML = buildDefectCategoryOptions(cat);
        if (cat) catSel.value = cat;
    }

    const descInput = document.getElementById('defectModalDescInput');
    if (descInput) descInput.value = desc;

    const modal = document.getElementById('defectModal');
    if (modal) modal.style.display = 'flex';

    if (descInput) setTimeout(() => descInput.focus(), 150);

    pushNavState({ modal: 'defect' });
}
window.openEditDefectModal = openEditDefectModal;

function closeDefectModal(fromBack = false) {
    const modal = document.getElementById('defectModal');
    if (!modal) return;
    if (modal.style.display === 'none') return;
    modal.style.display = 'none';
    editingDefectRow = null;
    const form = document.getElementById('defectModalForm');
    if (form) form.reset();
    if (!fromBack) safelyPopModalHistory();
}
window.closeDefectModal = closeDefectModal;

function saveDefectModal() {
    const coachSel = document.getElementById('defectModalCoachSelect');
    const catSel = document.getElementById('defectModalCategorySelect');
    const descInput = document.getElementById('defectModalDescInput');

    const coach = coachSel ? coachSel.value : '';
    const cat = catSel ? catSel.value : '';
    const desc = descInput ? descInput.value.trim() : '';

    if (!coach) {
        Swal.fire({
            icon: 'warning',
            title: 'Coach Required',
            text: 'Please select a coach number for this defect.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    if (!desc) {
        Swal.fire({
            icon: 'warning',
            title: 'Description Required',
            text: 'Please enter the defect description.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    if (editingDefectRow) {
        // Update existing row
        const coachInput = editingDefectRow.querySelector('.defect-coach-select');
        const catInput = editingDefectRow.querySelector('.defect-cat-select');
        const descArea = editingDefectRow.querySelector('.defect-desc-input');

        if (coachInput) coachInput.value = coach;
        if (catInput) catInput.value = cat;
        if (descArea) descArea.value = desc;

        const coachBadge = editingDefectRow.querySelector('.defect-badge-coach');
        if (coachBadge) coachBadge.textContent = coach;

        const catBadge = editingDefectRow.querySelector('.defect-badge-cat');
        if (catBadge) catBadge.textContent = cat || 'General';

        const descDiv = editingDefectRow.querySelector('.defect-item-desc');
        if (descDiv) descDiv.textContent = desc;
    } else {
        // Create new defect row
        addDefectRow(coach, cat, desc);
    }

    isArrivalReportSaved = false;
    updateArrivalSectionCounts();
    closeDefectModal(false);
}
window.saveDefectModal = saveDefectModal;

function checkDefectsEmpty() {
    if (!defectsContainer) return;
    const rows = defectsContainer.querySelectorAll('.defect-row');
    if (rows.length === 0) {
        defectsContainer.innerHTML = `
            <div class="defects-empty-placeholder">
                <div class="empty-icon">📋</div>
                <span>No defects recorded for this rake. Click <strong>➕ Add Defect</strong> to add.</span>
            </div>
        `;
    } else {
        const placeholder = defectsContainer.querySelector('.defects-empty-placeholder');
        if (placeholder) placeholder.remove();
    }
    updateArrivalSectionCounts();
}

// Section 2: Rail Madad (Compact List View & Modal)
let editingRailMadadRow = null;

function addRailMadadCard(data = {}) {
    if (!railMadadContainer) return;
    const placeholder = railMadadContainer.querySelector('.defects-empty-placeholder');
    if (placeholder) placeholder.remove();

    const index = railMadadContainer.querySelectorAll('.entry-card, .rm-list-item').length + 1;
    const row = document.createElement('div');
    row.className = 'defect-list-item rm-list-item entry-card';

    const rawSubCat = data.SubCategory || '';
    const isCustomSub = isCustomSubCategory(rawSubCat);
    const subCatDisplay = isCustomSub ? rawSubCat : (rawSubCat || '');
    const coach = data.CoachNo || '';
    const seat = data.SeatNo || '';
    const refNo = data.RMReferenceNo || '';
    const mainCat = data.MainCategory || '';
    const desc = data.ComplaintDescription || '';
    const action = data.ActionTaken || '';

    row.innerHTML = `
        <input type="hidden" class="rm-coach-select" value="${escapeHtml(coach)}">
        <input type="hidden" class="rm-seat-input" value="${escapeHtml(seat)}">
        <input type="hidden" class="rm-ref-input" value="${escapeHtml(refNo)}">
        <input type="hidden" class="rm-main-category" value="${escapeHtml(mainCat)}">
        <input type="hidden" class="rm-sub-category" value="${escapeHtml(subCatDisplay)}">
        <input type="hidden" class="rm-sub-category-custom" value="${escapeHtml(isCustomSub ? rawSubCat : '')}">
        <textarea class="rm-desc-input" style="display: none;">${escapeHtml(desc)}</textarea>
        <textarea class="rm-action-input" style="display: none;">${escapeHtml(action)}</textarea>

        <div class="defect-item-main" onclick="openEditRailMadadModal(this.closest('.entry-card'))" title="Click to edit complaint">
            <div class="defect-item-badges">
                <span class="defect-badge-index rm-badge-index">#${index}</span>
                <span class="defect-badge-coach">${escapeHtml(coach || 'Coach ?')}</span>
                <span class="defect-badge-index rm-badge-seat" style="${seat ? 'background: rgba(56, 189, 248, 0.2); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.4);' : 'display: none;'}">${seat ? 'Seat: ' + escapeHtml(seat) : ''}</span>
                <span class="rm-badge-ref">${escapeHtml(refNo || 'No Ref')}</span>
                <span class="defect-badge-cat">${escapeHtml(mainCat || 'General')}${subCatDisplay ? ' > ' + escapeHtml(subCatDisplay) : ''}</span>
            </div>
            <div class="item-mini-header">Complaint Details:</div>
            <div class="defect-item-desc">${escapeHtml(desc || '(No complaint details entered)')}</div>
            ${action ? `<div class="item-action-taken-box"><strong>✓ Action:</strong> <span>${escapeHtml(action)}</span></div>` : ''}
        </div>
        <div class="defect-item-actions">
            <button type="button" class="defect-action-btn edit" onclick="openEditRailMadadModal(this.closest('.entry-card'))" title="Edit complaint">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
                <span>Edit</span>
            </button>
            <button type="button" class="defect-action-btn remove remove-btn" onclick="removeRailMadadItem(this.closest('.entry-card'))" title="Remove complaint">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        </div>
    `;

    railMadadContainer.appendChild(row);
    checkRailMadadEmpty();
    return row;
}

function removeRailMadadItem(row) {
    if (!row) return;
    row.remove();
    renumberCards(railMadadContainer, 'Rail Madad Complaint');
    checkRailMadadEmpty();
    isArrivalReportSaved = false;
}
window.removeRailMadadItem = removeRailMadadItem;

function openAddRailMadadModal() {
    editingRailMadadRow = null;
    expandArrivalSection('railMadad');

    const modalTitle = document.getElementById('rmModalTitle');
    const nextIdx = railMadadContainer ? railMadadContainer.querySelectorAll('.entry-card, .rm-list-item').length + 1 : 1;
    if (modalTitle) modalTitle.textContent = `Add Rail Madad Complaint #${nextIdx}`;

    const coachSel = document.getElementById('rmModalCoachSelect');
    if (coachSel) coachSel.innerHTML = buildCoachOptions('');

    const seatInput = document.getElementById('rmModalSeatInput');
    if (seatInput) seatInput.value = '';

    const refInput = document.getElementById('rmModalRefInput');
    if (refInput) refInput.value = '';

    const mainSel = document.getElementById('rmModalMainCatSelect');
    if (mainSel) mainSel.innerHTML = buildMainCategoryOptions('');

    const subSel = document.getElementById('rmModalSubCatSelect');
    if (subSel) subSel.innerHTML = buildSubCategoryOptions('');

    const customInput = document.getElementById('rmModalSubCatCustom');
    if (customInput) {
        customInput.style.display = 'none';
        customInput.value = '';
    }

    const descInput = document.getElementById('rmModalDescInput');
    if (descInput) descInput.value = '';

    const actionInput = document.getElementById('rmModalActionInput');
    if (actionInput) actionInput.value = '';

    const modal = document.getElementById('railMadadModal');
    if (modal) modal.style.display = 'flex';

    if (refInput) setTimeout(() => refInput.focus(), 150);

    pushNavState({ modal: 'railMadad' });
}
window.openAddRailMadadModal = openAddRailMadadModal;

function openEditRailMadadModal(row) {
    if (!row) return;
    editingRailMadadRow = row;

    const coach = row.querySelector('.rm-coach-select') ? row.querySelector('.rm-coach-select').value : '';
    const seat = row.querySelector('.rm-seat-input') ? row.querySelector('.rm-seat-input').value : '';
    const refNo = row.querySelector('.rm-ref-input') ? row.querySelector('.rm-ref-input').value : '';
    const mainCat = row.querySelector('.rm-main-category') ? row.querySelector('.rm-main-category').value : '';
    const subCat = row.querySelector('.rm-sub-category') ? row.querySelector('.rm-sub-category').value : '';
    const desc = row.querySelector('.rm-desc-input') ? row.querySelector('.rm-desc-input').value : '';
    const action = row.querySelector('.rm-action-input') ? row.querySelector('.rm-action-input').value : '';

    const isCustom = isCustomSubCategory(subCat);

    const indexBadge = row.querySelector('.rm-badge-index');
    const indexText = indexBadge ? indexBadge.textContent : '';

    const modalTitle = document.getElementById('rmModalTitle');
    if (modalTitle) modalTitle.textContent = `Edit Complaint ${indexText}`;

    const coachSel = document.getElementById('rmModalCoachSelect');
    if (coachSel) {
        coachSel.innerHTML = buildCoachOptions(coach);
        if (coach) coachSel.value = coach;
    }

    const seatInput = document.getElementById('rmModalSeatInput');
    if (seatInput) seatInput.value = seat;

    const refInput = document.getElementById('rmModalRefInput');
    if (refInput) refInput.value = refNo;

    const mainSel = document.getElementById('rmModalMainCatSelect');
    if (mainSel) {
        mainSel.innerHTML = buildMainCategoryOptions(mainCat);
        if (mainCat) mainSel.value = mainCat;
    }

    const subSel = document.getElementById('rmModalSubCatSelect');
    const customInput = document.getElementById('rmModalSubCatCustom');
    if (subSel) {
        subSel.innerHTML = buildSubCategoryOptions(isCustom ? 'Other' : subCat);
        if (isCustom) {
            subSel.value = 'Other';
            if (customInput) {
                customInput.style.display = 'block';
                customInput.value = subCat;
            }
        } else {
            if (subCat) subSel.value = subCat;
            if (customInput) {
                customInput.style.display = 'none';
                customInput.value = '';
            }
        }
    }

    const descInput = document.getElementById('rmModalDescInput');
    if (descInput) descInput.value = desc;

    const actionInput = document.getElementById('rmModalActionInput');
    if (actionInput) actionInput.value = action;

    const modal = document.getElementById('railMadadModal');
    if (modal) modal.style.display = 'flex';

    pushNavState({ modal: 'railMadad' });
}
window.openEditRailMadadModal = openEditRailMadadModal;

function closeRailMadadModal(fromBack = false) {
    const modal = document.getElementById('railMadadModal');
    if (!modal) return;
    if (modal.style.display === 'none') return;
    modal.style.display = 'none';
    editingRailMadadRow = null;
    const form = document.getElementById('rmModalForm');
    if (form) form.reset();
    if (!fromBack) safelyPopModalHistory();
}
window.closeRailMadadModal = closeRailMadadModal;

function saveRailMadadModal() {
    const coachSel = document.getElementById('rmModalCoachSelect');
    const seatInput = document.getElementById('rmModalSeatInput');
    const refInput = document.getElementById('rmModalRefInput');
    const mainSel = document.getElementById('rmModalMainCatSelect');
    const subSel = document.getElementById('rmModalSubCatSelect');
    const customInput = document.getElementById('rmModalSubCatCustom');
    const descInput = document.getElementById('rmModalDescInput');
    const actionInput = document.getElementById('rmModalActionInput');

    const coach = coachSel ? coachSel.value : '';
    const seat = seatInput ? seatInput.value.trim() : '';
    const refNo = refInput ? refInput.value.trim() : '';
    const mainCat = mainSel ? mainSel.value : '';
    let subCat = subSel ? subSel.value : '';
    if ((subCat === 'Other' || subCat === 'Others:') && customInput && customInput.value.trim()) {
        subCat = customInput.value.trim();
    }
    const desc = descInput ? descInput.value.trim() : '';
    const action = actionInput ? actionInput.value.trim() : '';

    if (!coach) {
        Swal.fire({
            icon: 'warning',
            title: 'Coach Required',
            text: 'Please select a coach number.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }
    if (!refNo) {
        Swal.fire({
            icon: 'warning',
            title: 'Reference Number Required',
            text: 'Please enter the RM Reference Number.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }
    if (!desc) {
        Swal.fire({
            icon: 'warning',
            title: 'Description Required',
            text: 'Please enter complaint details.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    if (editingRailMadadRow) {
        // Update existing row
        const coachInput = editingRailMadadRow.querySelector('.rm-coach-select');
        let seatHidden = editingRailMadadRow.querySelector('.rm-seat-input');
        const refHidden = editingRailMadadRow.querySelector('.rm-ref-input');
        const mainHidden = editingRailMadadRow.querySelector('.rm-main-category');
        const subHidden = editingRailMadadRow.querySelector('.rm-sub-category');
        const descArea = editingRailMadadRow.querySelector('.rm-desc-input');
        const actionArea = editingRailMadadRow.querySelector('.rm-action-input');

        if (coachInput) coachInput.value = coach;
        if (!seatHidden) {
            seatHidden = document.createElement('input');
            seatHidden.type = 'hidden';
            seatHidden.className = 'rm-seat-input';
            editingRailMadadRow.prepend(seatHidden);
        }
        seatHidden.value = seat;
        if (refHidden) refHidden.value = refNo;
        if (mainHidden) mainHidden.value = mainCat;
        if (subHidden) subHidden.value = subCat;
        if (descArea) descArea.value = desc;
        if (actionArea) actionArea.value = action;

        const coachBadge = editingRailMadadRow.querySelector('.defect-badge-coach');
        if (coachBadge) coachBadge.textContent = coach;

        let seatBadge = editingRailMadadRow.querySelector('.rm-badge-seat');
        if (!seatBadge) {
            const badgesDiv = editingRailMadadRow.querySelector('.defect-item-badges');
            if (badgesDiv) {
                seatBadge = document.createElement('span');
                seatBadge.className = 'defect-badge-index rm-badge-seat';
                if (coachBadge && coachBadge.nextSibling) {
                    badgesDiv.insertBefore(seatBadge, coachBadge.nextSibling);
                } else {
                    badgesDiv.appendChild(seatBadge);
                }
            }
        }
        if (seatBadge) {
            if (seat) {
                seatBadge.textContent = `Seat: ${seat}`;
                seatBadge.style.cssText = 'background: rgba(56, 189, 248, 0.2); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.4); display: inline-block;';
            } else {
                seatBadge.textContent = '';
                seatBadge.style.display = 'none';
            }
        }

        const refBadge = editingRailMadadRow.querySelector('.rm-badge-ref');
        if (refBadge) refBadge.textContent = refNo;

        const catBadge = editingRailMadadRow.querySelector('.defect-badge-cat');
        if (catBadge) catBadge.textContent = `${mainCat || 'General'}${subCat ? ' > ' + subCat : ''}`;

        const descDiv = editingRailMadadRow.querySelector('.defect-item-desc');
        if (descDiv) descDiv.textContent = desc;

        let actionBox = editingRailMadadRow.querySelector('.item-action-taken-box');
        if (action) {
            if (!actionBox) {
                actionBox = document.createElement('div');
                actionBox.className = 'item-action-taken-box';
                editingRailMadadRow.querySelector('.defect-item-main').appendChild(actionBox);
            }
            actionBox.innerHTML = `<strong>✓ Action:</strong> <span>${escapeHtml(action)}</span>`;
        } else if (actionBox) {
            actionBox.remove();
        }
    } else {
        addRailMadadCard({
            CoachNo: coach,
            SeatNo: seat,
            RMReferenceNo: refNo,
            MainCategory: mainCat,
            SubCategory: subCat,
            ComplaintDescription: desc,
            ActionTaken: action
        });
    }

    isArrivalReportSaved = false;
    updateArrivalSectionCounts();
    closeRailMadadModal(false);
}
window.saveRailMadadModal = saveRailMadadModal;

function checkRailMadadEmpty() {
    if (!railMadadContainer) return;
    const rows = railMadadContainer.querySelectorAll('.entry-card, .rm-list-item');
    if (rows.length === 0) {
        railMadadContainer.innerHTML = `
            <div class="defects-empty-placeholder">
                <div class="empty-icon">📢</div>
                <span>No Rail Madad complaints recorded for this rake. Click <strong>➕ Add Rail Madad Complaint</strong> to add.</span>
            </div>
        `;
    } else {
        const placeholder = railMadadContainer.querySelector('.defects-empty-placeholder');
        if (placeholder) placeholder.remove();
    }
    updateArrivalSectionCounts();
}

// Section 3: Detentions (Compact List View & Modal)
let editingDetentionRow = null;

function addDetentionCard(data = {}) {
    if (!detentionsContainer) return;
    const placeholder = detentionsContainer.querySelector('.defects-empty-placeholder');
    if (placeholder) placeholder.remove();

    const index = detentionsContainer.querySelectorAll('.entry-card, .detention-list-item').length + 1;
    const row = document.createElement('div');
    row.className = 'defect-list-item detention-list-item entry-card';

    const coach = data.CoachNo || '';
    const station = data.Station || '';
    const cat = data.Category || '';
    let timeFrom = data.TimeFrom || '';
    let timeTo = data.TimeTo || '';
    const pFrom = parseTimeComponents(timeFrom);
    if (pFrom) timeFrom = pFrom.formatted;
    const pTo = parseTimeComponents(timeTo);
    if (pTo) timeTo = pTo.formatted;
    const totalDetention = data.TotalDetention || calculateDetentionDuration(timeFrom, timeTo);
    const desc = data.IssueDescription || '';
    const action = data.ActionTaken || '';

    row.innerHTML = `
        <input type="hidden" class="detention-coach-select" value="${escapeHtml(coach)}">
        <input type="hidden" class="detention-station" value="${escapeHtml(station)}">
        <input type="hidden" class="detention-category-select" value="${escapeHtml(cat)}">
        <input type="hidden" class="detention-from" value="${escapeHtml(timeFrom)}">
        <input type="hidden" class="detention-to" value="${escapeHtml(timeTo)}">
        <input type="hidden" class="detention-total" value="${escapeHtml(totalDetention)}">
        <textarea class="detention-desc" style="display: none;">${escapeHtml(desc)}</textarea>
        <textarea class="detention-action" style="display: none;">${escapeHtml(action)}</textarea>

        <div class="defect-item-main" onclick="openEditDetentionModal(this.closest('.entry-card'))" title="Click to edit detention">
            <div class="defect-item-badges">
                <span class="defect-badge-index detention-badge-index">#${index}</span>
                <span class="defect-badge-coach">${escapeHtml(coach || 'Rake Level')}</span>
                <span class="detention-badge-station">📍 ${escapeHtml(station || 'Enroute')}</span>
                <span class="defect-badge-cat">${escapeHtml(cat || 'General')}</span>
                <span class="detention-badge-duration">⏱️ ${escapeHtml(totalDetention || '0 mins')}${timeFrom && timeTo ? ' (' + escapeHtml(timeFrom) + ' - ' + escapeHtml(timeTo) + ')' : ''}</span>
            </div>
            <div class="item-mini-header">Detention Details:</div>
            <div class="defect-item-desc">${escapeHtml(desc || '(No reason entered)')}</div>
            ${action ? `<div class="item-action-taken-box"><strong>✓ Action:</strong> <span>${escapeHtml(action)}</span></div>` : ''}
        </div>
        <div class="defect-item-actions">
            <button type="button" class="defect-action-btn edit" onclick="openEditDetentionModal(this.closest('.entry-card'))" title="Edit detention">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
                <span>Edit</span>
            </button>
            <button type="button" class="defect-action-btn remove remove-btn" onclick="removeDetentionItem(this.closest('.entry-card'))" title="Remove detention">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        </div>
    `;

    detentionsContainer.appendChild(row);
    checkDetentionsEmpty();
    return row;
}

function removeDetentionItem(row) {
    if (!row) return;
    row.remove();
    renumberCards(detentionsContainer, 'Detention');
    checkDetentionsEmpty();
    isArrivalReportSaved = false;
}
window.removeDetentionItem = removeDetentionItem;

function openAddDetentionModal() {
    editingDetentionRow = null;
    expandArrivalSection('detentions');

    const modalTitle = document.getElementById('detentionModalTitle');
    const nextIdx = detentionsContainer ? detentionsContainer.querySelectorAll('.entry-card, .detention-list-item').length + 1 : 1;
    if (modalTitle) modalTitle.textContent = `Add Detention #${nextIdx}`;

    const coachSel = document.getElementById('detentionModalCoachSelect');
    if (coachSel) coachSel.innerHTML = buildCoachOptions('', true);

    const stationInput = document.getElementById('detentionModalStationInput');
    if (stationInput) stationInput.value = '';

    const catSel = document.getElementById('detentionModalCategorySelect');
    if (catSel) catSel.innerHTML = buildDetentionCategoryOptions('');

    const fromInput = document.getElementById('detentionModalFromInput');
    if (fromInput) fromInput.value = '';

    const toInput = document.getElementById('detentionModalToInput');
    if (toInput) toInput.value = '';

    const totalInput = document.getElementById('detentionModalTotalInput');
    if (totalInput) totalInput.value = '';

    const descInput = document.getElementById('detentionModalDescInput');
    if (descInput) descInput.value = '';

    const actionInput = document.getElementById('detentionModalActionInput');
    if (actionInput) actionInput.value = '';

    const modal = document.getElementById('detentionModal');
    if (modal) modal.style.display = 'flex';

    if (stationInput) setTimeout(() => stationInput.focus(), 150);

    pushNavState({ modal: 'detention' });
}
window.openAddDetentionModal = openAddDetentionModal;

function openEditDetentionModal(row) {
    if (!row) return;
    editingDetentionRow = row;

    const coach = row.querySelector('.detention-coach-select') ? row.querySelector('.detention-coach-select').value : '';
    const station = row.querySelector('.detention-station') ? row.querySelector('.detention-station').value : '';
    const cat = row.querySelector('.detention-category-select') ? row.querySelector('.detention-category-select').value : '';
    const timeFrom = row.querySelector('.detention-from') ? row.querySelector('.detention-from').value : '';
    const timeTo = row.querySelector('.detention-to') ? row.querySelector('.detention-to').value : '';
    const total = row.querySelector('.detention-total') ? row.querySelector('.detention-total').value : '';
    const desc = row.querySelector('.detention-desc') ? row.querySelector('.detention-desc').value : '';
    const action = row.querySelector('.detention-action') ? row.querySelector('.detention-action').value : '';

    const indexBadge = row.querySelector('.detention-badge-index');
    const indexText = indexBadge ? indexBadge.textContent : '';

    const modalTitle = document.getElementById('detentionModalTitle');
    if (modalTitle) modalTitle.textContent = `Edit Detention ${indexText}`;

    const coachSel = document.getElementById('detentionModalCoachSelect');
    if (coachSel) {
        coachSel.innerHTML = buildCoachOptions(coach, true);
        if (coach) coachSel.value = coach;
    }

    const stationInput = document.getElementById('detentionModalStationInput');
    if (stationInput) stationInput.value = station;

    const catSel = document.getElementById('detentionModalCategorySelect');
    if (catSel) {
        catSel.innerHTML = buildDetentionCategoryOptions(cat);
        if (cat) catSel.value = cat;
    }

    const fromInput = document.getElementById('detentionModalFromInput');
    if (fromInput) fromInput.value = timeFrom;

    const toInput = document.getElementById('detentionModalToInput');
    if (toInput) toInput.value = timeTo;

    const totalInput = document.getElementById('detentionModalTotalInput');
    if (totalInput) totalInput.value = total || calculateDetentionDuration(timeFrom, timeTo);

    const descInput = document.getElementById('detentionModalDescInput');
    if (descInput) descInput.value = desc;

    const actionInput = document.getElementById('detentionModalActionInput');
    if (actionInput) actionInput.value = action;

    const modal = document.getElementById('detentionModal');
    if (modal) modal.style.display = 'flex';

    pushNavState({ modal: 'detention' });
}
window.openEditDetentionModal = openEditDetentionModal;

function closeDetentionModal(fromBack = false) {
    const modal = document.getElementById('detentionModal');
    if (!modal) return;
    if (modal.style.display === 'none') return;
    modal.style.display = 'none';
    editingDetentionRow = null;
    const form = document.getElementById('detentionModalForm');
    if (form) form.reset();
    if (!fromBack) safelyPopModalHistory();
}
window.closeDetentionModal = closeDetentionModal;

function saveDetentionModal() {
    const coachSel = document.getElementById('detentionModalCoachSelect');
    const stationInput = document.getElementById('detentionModalStationInput');
    const catSel = document.getElementById('detentionModalCategorySelect');
    const fromInput = document.getElementById('detentionModalFromInput');
    const toInput = document.getElementById('detentionModalToInput');
    const totalInput = document.getElementById('detentionModalTotalInput');
    const descInput = document.getElementById('detentionModalDescInput');
    const actionInput = document.getElementById('detentionModalActionInput');

    const coach = coachSel ? coachSel.value : '';
    const station = stationInput ? stationInput.value.trim() : '';
    const cat = catSel ? catSel.value : '';
    let timeFrom = fromInput ? fromInput.value.trim() : '';
    let timeTo = toInput ? toInput.value.trim() : '';
    const pFrom = parseTimeComponents(timeFrom);
    if (pFrom) timeFrom = pFrom.formatted;
    const pTo = parseTimeComponents(timeTo);
    if (pTo) timeTo = pTo.formatted;
    const total = totalInput && totalInput.value ? totalInput.value : calculateDetentionDuration(timeFrom, timeTo);
    const desc = descInput ? descInput.value.trim() : '';
    const action = actionInput ? actionInput.value.trim() : '';

    if (!station) {
        Swal.fire({
            icon: 'warning',
            title: 'Station Required',
            text: 'Please enter the station name/code where detention occurred.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }
    if (!timeFrom || !timeTo) {
        Swal.fire({
            icon: 'warning',
            title: 'Times Required',
            text: 'Please enter both Time From and Time To (HH:MM).',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }
    if (!desc) {
        Swal.fire({
            icon: 'warning',
            title: 'Description Required',
            text: 'Please enter the reason for train detention.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    if (editingDetentionRow) {
        // Update existing row
        const coachInput = editingDetentionRow.querySelector('.detention-coach-select');
        const stnInput = editingDetentionRow.querySelector('.detention-station');
        const catInput = editingDetentionRow.querySelector('.detention-category-select');
        const fInput = editingDetentionRow.querySelector('.detention-from');
        const tInput = editingDetentionRow.querySelector('.detention-to');
        const totInput = editingDetentionRow.querySelector('.detention-total');
        const descArea = editingDetentionRow.querySelector('.detention-desc');
        const actionArea = editingDetentionRow.querySelector('.detention-action');

        if (coachInput) coachInput.value = coach;
        if (stnInput) stnInput.value = station;
        if (catInput) catInput.value = cat;
        if (fInput) fInput.value = timeFrom;
        if (tInput) tInput.value = timeTo;
        if (totInput) totInput.value = total;
        if (descArea) descArea.value = desc;
        if (actionArea) actionArea.value = action;

        const coachBadge = editingDetentionRow.querySelector('.defect-badge-coach');
        if (coachBadge) coachBadge.textContent = coach || 'Rake Level';

        const stnBadge = editingDetentionRow.querySelector('.detention-badge-station');
        if (stnBadge) stnBadge.textContent = `📍 ${station}`;

        const catBadge = editingDetentionRow.querySelector('.defect-badge-cat');
        if (catBadge) catBadge.textContent = cat || 'General';

        const durationBadge = editingDetentionRow.querySelector('.detention-badge-duration');
        if (durationBadge) durationBadge.textContent = `⏱️ ${total || '0 mins'}${timeFrom && timeTo ? ' (' + timeFrom + ' - ' + timeTo + ')' : ''}`;

        const descDiv = editingDetentionRow.querySelector('.defect-item-desc');
        if (descDiv) descDiv.textContent = desc;

        let actionBox = editingDetentionRow.querySelector('.item-action-taken-box');
        if (action) {
            if (!actionBox) {
                actionBox = document.createElement('div');
                actionBox.className = 'item-action-taken-box';
                editingDetentionRow.querySelector('.defect-item-main').appendChild(actionBox);
            }
            actionBox.innerHTML = `<strong>✓ Action:</strong> <span>${escapeHtml(action)}</span>`;
        } else if (actionBox) {
            actionBox.remove();
        }
    } else {
        addDetentionCard({
            CoachNo: coach,
            Station: station,
            Category: cat,
            TimeFrom: timeFrom,
            TimeTo: timeTo,
            TotalDetention: total,
            IssueDescription: desc,
            ActionTaken: action
        });
    }

    isArrivalReportSaved = false;
    updateArrivalSectionCounts();
    closeDetentionModal(false);
}
window.saveDetentionModal = saveDetentionModal;

function checkDetentionsEmpty() {
    if (!detentionsContainer) return;
    const rows = detentionsContainer.querySelectorAll('.entry-card, .detention-list-item');
    if (rows.length === 0) {
        detentionsContainer.innerHTML = `
            <div class="defects-empty-placeholder">
                <div class="empty-icon">⏱️</div>
                <span>No train detentions recorded for this rake. Click <strong>➕ Add Detention</strong> to add.</span>
            </div>
        `;
    } else {
        const placeholder = detentionsContainer.querySelector('.defects-empty-placeholder');
        if (placeholder) placeholder.remove();
    }
    updateArrivalSectionCounts();
}

function renumberCards(container, prefix) {
    if (!container) return;
    const cards = container.querySelectorAll('.entry-card, .defect-list-item, .rm-list-item, .detention-list-item');
    cards.forEach((card, idx) => {
        const titleSpan = card.querySelector('.entry-card-header span');
        if (titleSpan) titleSpan.textContent = `${prefix} #${idx + 1}`;
        const indexBadge = card.querySelector('.defect-badge-index, .rm-badge-index, .detention-badge-index');
        if (indexBadge) indexBadge.textContent = `#${idx + 1}`;
    });
}

// Collapsible Section (Accordion) Handlers for Arrival Report
function toggleSectionCollapse(contentId, chevronId) {
    const content = document.getElementById(contentId);
    const chevron = document.getElementById(chevronId);
    if (!content) return;
    const parentSection = content.closest('.collapsible-section');
    const isHidden = (content.style.display === 'none' || !content.style.display);
    if (isHidden) {
        content.style.display = 'block';
        if (chevron) chevron.classList.add('rotated');
        if (parentSection) parentSection.classList.add('is-open');
    } else {
        content.style.display = 'none';
        if (chevron) chevron.classList.remove('rotated');
        if (parentSection) parentSection.classList.remove('is-open');
    }
}
window.toggleSectionCollapse = toggleSectionCollapse;

function collapseAllArrivalSections() {
    ['defectsContent', 'railMadadContent', 'detentionsContent'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.style.display = 'none';
            const parent = el.closest('.collapsible-section');
            if (parent) parent.classList.remove('is-open');
        }
    });
    ['defectsChevron', 'railMadadChevron', 'detentionsChevron'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.remove('rotated');
    });
}
window.collapseAllArrivalSections = collapseAllArrivalSections;

function expandArrivalSection(key) {
    const mapping = {
        defects: { content: 'defectsContent', chevron: 'defectsChevron' },
        railMadad: { content: 'railMadadContent', chevron: 'railMadadChevron' },
        detentions: { content: 'detentionsContent', chevron: 'detentionsChevron' }
    };
    const target = mapping[key];
    if (target) {
        const content = document.getElementById(target.content);
        const chevron = document.getElementById(target.chevron);
        if (content) {
            content.style.display = 'block';
            const parent = content.closest('.collapsible-section');
            if (parent) parent.classList.add('is-open');
        }
        if (chevron) chevron.classList.add('rotated');
    }
}
window.expandArrivalSection = expandArrivalSection;

function updateArrivalSectionCounts() {
    const defectsCount = defectsContainer ? defectsContainer.querySelectorAll('.defect-row').length : 0;
    const railMadadCount = railMadadContainer ? railMadadContainer.querySelectorAll('.entry-card').length : 0;
    const detentionsCount = detentionsContainer ? detentionsContainer.querySelectorAll('.entry-card').length : 0;

    const defBadge = document.getElementById('defectsCountBadge');
    const rmBadge = document.getElementById('railMadadCountBadge');
    const detBadge = document.getElementById('detentionsCountBadge');

    if (defBadge) {
        defBadge.textContent = `${defectsCount} ${defectsCount === 1 ? 'entry' : 'entries'}`;
        defBadge.classList.toggle('has-entries', defectsCount > 0);
    }
    if (rmBadge) {
        rmBadge.textContent = `${railMadadCount} ${railMadadCount === 1 ? 'entry' : 'entries'}`;
        rmBadge.classList.toggle('has-entries', railMadadCount > 0);
    }
    if (detBadge) {
        detBadge.textContent = `${detentionsCount} ${detentionsCount === 1 ? 'entry' : 'entries'}`;
        detBadge.classList.toggle('has-entries', detentionsCount > 0);
    }
}
window.updateArrivalSectionCounts = updateArrivalSectionCounts;

function clearArrivalForm() {
    if (arrivalForm) arrivalForm.reset();
    populateArrivalDropdowns();
    if (arrivalDatePicker) arrivalDatePicker.setDate(new Date());
    if (defectsContainer) defectsContainer.innerHTML = '';
    if (railMadadContainer) railMadadContainer.innerHTML = '';
    if (detentionsContainer) detentionsContainer.innerHTML = '';
    if (arrivalOtherTrainGroup) arrivalOtherTrainGroup.style.display = 'none';
    if (arrivalSectionsWrapper) arrivalSectionsWrapper.style.display = 'none';
    if (arrivalLoadStatus) {
        arrivalLoadStatus.textContent = 'Select Date & Rake, then click Load Report to view or enter data';
        arrivalLoadStatus.style.color = 'var(--text-muted)';
    }
    checkDefectsEmpty();
    checkRailMadadEmpty();
    checkDetentionsEmpty();
    collapseAllArrivalSections();
    updateArrivalSectionCounts();
    updateArrivalStatus("Ready to load", "");
    isArrivalReportSaved = false;
}

function openDataEntry() {
    pushNavState({ screen: 'dataEntry' });
    hideAllScreens();
    clearForm();
    dataEntryScreen.style.display = 'flex';
    if (trainSelect && trainSelect.value) {
        populateTechnicianSelect(trainSelect.value);
    }
}

function openArrivalReport() {
    pushNavState({ screen: 'arrivalReport' });
    hideAllScreens();
    document.body.classList.add('arrival-report-active');
    populateArrivalDropdowns();
    clearArrivalForm();
    if (arrivalSectionsWrapper) arrivalSectionsWrapper.style.display = 'none';
    if (arrivalReportScreen) arrivalReportScreen.style.display = 'flex';
    window.scrollTo(0, 0);
    fetchDropdownData();
}

function updateArrivalStatus(text, type) {
    if (!arrivalStatus) return;
    arrivalStatus.textContent = text;
    arrivalStatus.className = `status-indicator ${type}`;
}

async function openDashboard(train) {
    pushNavState({ screen: 'dashboard', train: train });
    hideAllScreens();
    dashboardScreen.style.display = 'flex';
    dashboardTitle.textContent = `${train} Dashboard`;
    dashboardLoading.style.display = 'block';
    dashboardCharts.style.display = 'none';
    dashboardCharts.innerHTML = '';

    // Destroy previous charts
    chartInstances.forEach(chart => chart.destroy());
    chartInstances = [];

    try {
        const url = `${getWebAppUrl(train)}?password=${encodeURIComponent(currentPassword)}&train=${train}`;
        const response = await fetch(url);
        const result = await response.json();

        if (result.status === "success") {
            renderCharts(result.data, train);
            dashboardLoading.style.display = 'none';
            dashboardCharts.style.display = 'block';
        } else if (result.status === "unauthorized") {
            handleSessionExpired();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        dashboardLoading.innerHTML = `<p style="color: var(--error)">Failed to load data: ${error.message}</p>`;
    }
}

// Chart Generation Logic
function renderCharts(allData, train) {
    if (!allData || allData.length === 0) {
        dashboardCharts.innerHTML = '<p style="text-align: center; color: var(--text-muted);">No data available for this train yet.</p>';
        return;
    }

    // Filter last 7 days from the latest entry and sort chronologically
    let latestDate = null;
    allData.forEach(row => {
        if (row.Date) {
            const rowDate = new Date(row.Date);
            if (!latestDate || rowDate > latestDate) {
                latestDate = rowDate;
            }
        }
    });

    if (!latestDate) {
        latestDate = new Date();
    }

    const sevenDaysAgo = new Date(latestDate);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    let filteredData = allData.filter(row => {
        if (!row.Date) return false;
        const rowDate = new Date(row.Date);
        return rowDate >= sevenDaysAgo;
    });

    // Sort by Date
    filteredData.sort((a, b) => new Date(a.Date) - new Date(b.Date));

    if (filteredData.length === 0) {
        dashboardCharts.innerHTML = '<p style="text-align: center; color: var(--text-muted);">No data recorded in the last 7 days.</p>';
        return;
    }

    // X-axis labels: e.g., "2026-06-25" (Multiple entries on the same date will appear as sequential points)
    const labels = filteredData.map(row => row.Date);

    const currentCoaches = TRAIN_COACHES[train] || [];

    // Create charts for each coach
    currentCoaches.forEach(coach => {
        // --- 1. Axle Temperatures Chart ---
        const tempContainer = document.createElement('div');
        tempContainer.className = 'chart-container';

        const tempTitle = document.createElement('h3');
        tempTitle.className = 'chart-title';
        tempTitle.textContent = `${coach.toUpperCase()} - Axle Temperatures`;
        tempContainer.appendChild(tempTitle);

        const tempCanvas = document.createElement('canvas');
        tempContainer.appendChild(tempCanvas);
        dashboardCharts.appendChild(tempContainer);

        // Prepare datasets (8 axles)
        const tempDatasets = AXLES.map((axle, index) => {
            const dataPoints = filteredData.map(row => {
                const val = parseFloat(row[`${coach}_${axle}`]);
                return isNaN(val) ? null : val;
            });
            return {
                label: axle,
                data: dataPoints,
                borderColor: COLORS[index],
                backgroundColor: COLORS[index],
                tension: 0.3,
                borderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            };
        });

        // Initialize Chart.js for Temperatures
        const tempChart = new Chart(tempCanvas, {
            type: 'line',
            data: {
                labels: labels,
                datasets: tempDatasets
            },
            options: {
                responsive: true,
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                scales: {
                    x: {
                        ticks: { color: '#94a3b8' },
                        grid: { color: 'rgba(51, 65, 85, 0.5)' }
                    },
                    y: {
                        ticks: { color: '#94a3b8' },
                        grid: { color: 'rgba(51, 65, 85, 0.5)' },
                        title: {
                            display: true,
                            text: 'Temperature (°C)',
                            color: '#94a3b8'
                        }
                    }
                },
                plugins: {
                    legend: {
                        labels: { color: '#f8fafc', usePointStyle: true, boxWidth: 8 }
                    }
                }
            }
        });

        chartInstances.push(tempChart);

        // --- 2. Axle Differences Chart ---
        const diffContainer = document.createElement('div');
        diffContainer.className = 'chart-container';

        const diffTitle = document.createElement('h3');
        diffTitle.className = 'chart-title';
        diffTitle.textContent = `${coach.toUpperCase()} - Axle Differences`;
        diffContainer.appendChild(diffTitle);

        const diffCanvas = document.createElement('canvas');
        diffContainer.appendChild(diffCanvas);
        dashboardCharts.appendChild(diffContainer);

        // Prepare datasets (4 axle differences)
        const diffDatasets = [1, 2, 3, 4].map((axleNum, index) => {
            const diffKey = `Diff_${coach}_axle${axleNum}`;
            const dataPoints = filteredData.map(row => {
                const val = parseFloat(row[diffKey]);
                return isNaN(val) ? null : val;
            });
            return {
                label: `Diff Axle ${axleNum}`,
                data: dataPoints,
                // Offset colors so they look distinct from the first chart
                borderColor: COLORS[(index + 4) % COLORS.length],
                backgroundColor: COLORS[(index + 4) % COLORS.length],
                tension: 0.3,
                borderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            };
        });

        // Initialize Chart.js for Differences
        const diffChart = new Chart(diffCanvas, {
            type: 'line',
            data: {
                labels: labels,
                datasets: diffDatasets
            },
            options: {
                responsive: true,
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                scales: {
                    x: {
                        ticks: { color: '#94a3b8' },
                        grid: { color: 'rgba(51, 65, 85, 0.5)' }
                    },
                    y: {
                        ticks: { color: '#94a3b8' },
                        grid: { color: 'rgba(51, 65, 85, 0.5)' },
                        title: {
                            display: true,
                            text: 'Difference (°C)',
                            color: '#94a3b8'
                        }
                    }
                },
                plugins: {
                    legend: {
                        labels: { color: '#f8fafc', usePointStyle: true, boxWidth: 8 }
                    }
                }
            }
        });

        chartInstances.push(diffChart);
    });
}


function populateTechnicianSelect(train) {
    if (!technicianSelect) return;
    const currentVal = technicianSelect.value;
    technicianSelect.innerHTML = '<option value="">-- Select Token --</option>';

    if (!train) {
        technicianSelect.disabled = true;
        return;
    }

    let tokenList = [];
    if (train === "IC2059" || train === "IC2006") {
        tokenList = TOKENS[train] || [];
    } else {
        tokenList = (cachedDropdownData && Array.isArray(cachedDropdownData.staffTokens) && cachedDropdownData.staffTokens.length > 0)
            ? cachedDropdownData.staffTokens
            : (TOKENS[train] || DEFAULT_STAFF_TOKENS);
    }

    if (tokenList && tokenList.length > 0) {
        // Sort tokens numerically if numeric, otherwise alphanumeric
        const sortedList = [...tokenList].sort((a, b) => {
            const numA = parseInt(a, 10);
            const numB = parseInt(b, 10);
            if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
            return String(a).localeCompare(String(b));
        });

        sortedList.forEach(token => {
            const option = document.createElement('option');
            option.value = token;
            option.textContent = token;
            if (token === currentVal) option.selected = true;
            technicianSelect.appendChild(option);
        });
        technicianSelect.disabled = false;
    } else {
        technicianSelect.disabled = true;
    }
}

// Set up the dynamic station and token dropdown based on train selection
trainSelect.addEventListener('change', (e) => {
    const train = e.target.value;
    stationSelect.innerHTML = '<option value="">-- Select Station --</option>';

    if (train && STATIONS[train]) {
        STATIONS[train].forEach(station => {
            const option = document.createElement('option');
            option.value = station;
            option.textContent = station;
            stationSelect.appendChild(option);
        });
        stationSelect.disabled = false;

        populateTechnicianSelect(train);
        buildCoachInputs(train); // Rebuild coaches based on selected train
    } else {
        stationSelect.disabled = true;
        populateTechnicianSelect('');
        coachesContainer.innerHTML = '';
    }
});

if (technicianSelect) {
    technicianSelect.addEventListener('focus', () => {
        if (trainSelect && trainSelect.value && technicianSelect.options.length <= 1) {
            populateTechnicianSelect(trainSelect.value);
        }
    });
    technicianSelect.addEventListener('mousedown', () => {
        if (trainSelect && trainSelect.value && technicianSelect.options.length <= 1) {
            populateTechnicianSelect(trainSelect.value);
        }
    });
}

// Toggle Password Visibility
if (togglePasswordBtn) {
    togglePasswordBtn.addEventListener('click', () => {
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            togglePasswordBtn.textContent = 'Hide';
        } else {
            passwordInput.type = 'password';
            togglePasswordBtn.textContent = 'Show';
        }
    });
}

// Validation Colors & Alert Thresholds
// 1) if any temperature is above 80 it should be red.
// 2) if any temperature is above 65 and temperatature differenec in same axle i.e. L1 R1 is less than 20 then orange.
// 3) if any temperature is below 50 and temperatature differenec in same axle i.e. L1 R1 is more than 20 then orange.
// 4) if any temperature is above 50 and temperatature differenec in same axle i.e. L1 R1 is more than 20 then red.
function getTemperatureAlertLevel(val, diff) {
    if (val === null || val === undefined || isNaN(val)) return null;

    const hasDiff = (diff !== null && diff !== undefined && !isNaN(diff));
    const isDiffExceeded = hasDiff && diff > 20;

    // 1) if any temperature is above 80 it should be red.
    if (val > 80) {
        return 'red';
    }

    // 4) if any temperature is above 50 and temperatature differenec in same axle i.e. L1 R1 is more than 20 then red.
    if (val >= 50 && isDiffExceeded) {
        return 'red';
    }

    // 2) if any temperature is above 65 and temperatature differenec in same axle i.e. L1 R1 is less than 20 then orange.
    if (val > 65 && !isDiffExceeded) {
        return 'orange';
    }

    // 3) if any temperature is below 50 and temperatature differenec in same axle i.e. L1 R1 is more than 20 then orange.
    if (val < 50 && isDiffExceeded) {
        return 'orange';
    }

    return null;
}
window.getTemperatureAlertLevel = getTemperatureAlertLevel;

function updateInputAlert(input, val, diff) {
    if (!input) return;
    input.classList.remove('alert-red', 'alert-orange', 'alert-yellow');
    const level = getTemperatureAlertLevel(val, diff);
    if (level === 'red') {
        input.classList.add('alert-red');
    } else if (level === 'orange') {
        input.classList.add('alert-orange');
    }
}

function evaluateAxlePair(coach, axleNum) {
    const leftInput = document.querySelector(`input[name="${coach}_L${axleNum}"]`);
    const rightInput = document.querySelector(`input[name="${coach}_R${axleNum}"]`);

    if (!leftInput && !rightInput) return;

    const lVal = leftInput && leftInput.value.trim() !== '' ? parseFloat(leftInput.value) : NaN;
    const rVal = rightInput && rightInput.value.trim() !== '' ? parseFloat(rightInput.value) : NaN;

    let diff = null;
    if (!isNaN(lVal) && !isNaN(rVal)) {
        diff = Math.abs(lVal - rVal);
    }

    if (leftInput) updateInputAlert(leftInput, lVal, diff);
    if (rightInput) updateInputAlert(rightInput, rVal, diff);
}

// Generate Coach Accordions
function buildCoachInputs(train) {
    coachesContainer.innerHTML = '';
    const currentCoaches = TRAIN_COACHES[train] || [];

    currentCoaches.forEach((coach, coachIndex) => {
        const item = document.createElement('div');
        item.className = 'accordion-item';

        const header = document.createElement('button');
        header.type = 'button';
        header.className = 'accordion-header';
        header.innerHTML = `<span>${coach.toUpperCase()}</span><span class="accordion-icon">▼</span>`;

        const content = document.createElement('div');
        content.className = 'accordion-content';

        const inner = document.createElement('div');
        inner.className = 'accordion-content-inner';

        AXLES.forEach(axle => {
            const group = document.createElement('div');
            group.className = 'form-group';

            const label = document.createElement('label');
            label.textContent = `${axle}`;

            const input = document.createElement('input');
            input.type = 'number';
            input.step = '0.1';
            input.name = `${coach}_${axle}`;
            input.placeholder = 'Temp';

            input.addEventListener('input', () => {
                const axleNum = axle.substring(1); // extracts 1, 2, 3, or 4
                evaluateAxlePair(coach, axleNum);
            });

            group.appendChild(label);
            group.appendChild(input);
            inner.appendChild(group);
        });

        content.appendChild(inner);
        item.appendChild(header);
        item.appendChild(content);
        coachesContainer.appendChild(item);

        header.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            document.querySelectorAll('.accordion-item').forEach(el => {
                el.classList.remove('active');
                el.querySelector('.accordion-content').style.maxHeight = null;
            });
            if (!isActive) {
                item.classList.add('active');
                content.style.maxHeight = content.scrollHeight + "px";
            }
        });
    });
}

// Do NOT build initially, wait for train selection
// buildCoachInputs();

// Handle Password Submission
passwordForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const enteredPassword = passwordInput.value;

    const btnText = passwordSubmitBtn.querySelector('span');
    const spinner = passwordSubmitBtn.querySelector('.spinner');
    passwordSubmitBtn.disabled = true;
    btnText.textContent = 'Verifying...';
    spinner.classList.remove('hidden');
    passwordError.classList.add('hidden');

    try {
        const enteredTrimmed = String(enteredPassword || '').trim();
        const urlWithParams = `${getWebAppUrl('IC2021')}?action=verify_login&password=${encodeURIComponent(enteredTrimmed)}&train=IC2021`;
        const response = await fetch(urlWithParams);
        const result = await response.json();

        const isAmcLogin = (result.status === "success" && result.role === "amc") || (enteredTrimmed === "1111");
        const isBeforeAfterLogin = (result.status === "success" && result.role === "before_after") || (enteredTrimmed === "2222");

        if (isAmcLogin) {
            currentPassword = enteredTrimmed;
            currentAuthRole = "amc";
            document.body.classList.add('logged-in');
            hideAllScreens();
            const amcMenu = document.getElementById('amcMenuScreen');
            if (amcMenu) amcMenu.style.display = 'flex';
            initAppHistory();
            if (typeof fetchMaintenanceCategories === 'function') fetchMaintenanceCategories();
            if (typeof fetchAmcCategories === 'function') fetchAmcCategories();
        } else if (isBeforeAfterLogin) {
            currentPassword = enteredTrimmed;
            currentAuthRole = "before_after";
            document.body.classList.add('logged-in');
            hideAllScreens();
            applyMenuRoleVisibility();
            menuScreen.style.display = 'flex';
            initAppHistory();
        } else if (result.status === "success") {
            currentPassword = enteredTrimmed;
            currentAuthRole = "main";
            document.body.classList.add('logged-in');
            hideAllScreens();
            applyMenuRoleVisibility();
            menuScreen.style.display = 'flex'; // Go to menu instead of data entry
            initAppHistory();
            fetchDropdownData(); // Sync latest dropdown data from Google Sheets in background
        } else {
            passwordError.textContent = result.message || "Incorrect password. Try again.";
            passwordError.classList.remove('hidden');
        }
    } catch (error) {
        if (String(enteredPassword || '').trim() === '1111') {
            currentPassword = '1111';
            currentAuthRole = 'amc';
            document.body.classList.add('logged-in');
            hideAllScreens();
            const amcMenu = document.getElementById('amcMenuScreen');
            if (amcMenu) amcMenu.style.display = 'flex';
            initAppHistory();
        } else if (String(enteredPassword || '').trim() === '2222') {
            currentPassword = '2222';
            currentAuthRole = 'before_after';
            document.body.classList.add('logged-in');
            hideAllScreens();
            applyMenuRoleVisibility();
            menuScreen.style.display = 'flex';
            initAppHistory();
        } else {
            passwordError.textContent = "Network error. Check connection.";
            passwordError.classList.remove('hidden');
        }
    } finally {
        passwordSubmitBtn.disabled = false;
        btnText.textContent = 'Unlock';
        spinner.classList.add('hidden');
    }
});

let isTemperatureSaved = false;

if (form) {
    form.addEventListener('input', () => { isTemperatureSaved = false; });
    form.addEventListener('change', () => { isTemperatureSaved = false; });
}

// Auto Load Existing Data
async function fetchAndPopulateData(train, station, date) {
    Swal.fire({
        title: 'Checking Data...',
        text: 'Looking for existing records...',
        background: 'var(--surface)',
        color: 'var(--text-main)',
        allowOutsideClick: false,
        didOpen: () => {
            Swal.showLoading();
        }
    });

    updateStatus("Fetching...", "loading");

    try {
        const url = `${getWebAppUrl(train)}?password=${encodeURIComponent(currentPassword)}&train=${train}`;
        const response = await fetch(url);
        const result = await response.json();

        if (result.status === "success") {
            currentCachedData = result.data;
            populateFormIfExists(date, station, train);
            updateStatus("Data Loaded", "online");
            // The success alert inside populateFormIfExists will automatically overwrite the loading Swal
        } else if (result.status === "unauthorized") {
            Swal.close();
            handleSessionExpired();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        updateStatus("Fetch Error", "error");
        Swal.fire({
            icon: 'error',
            title: 'Fetch Failed',
            text: error.message,
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
    }
}

function populateFormIfExists(dateStr, stationStr, train) {
    const record = currentCachedData.find(r =>
        String(r.Date).trim() === String(dateStr).trim() &&
        String(r.Station).trim() === String(stationStr).trim()
    );

    const currentCoaches = TRAIN_COACHES[train] || [];

    if (record) {
        document.getElementById('technicianSelect').value = record.Technician || "";
        currentCoaches.forEach(coach => {
            AXLES.forEach(axle => {
                const key = `${coach}_${axle}`;
                const input = document.querySelector(`input[name="${key}"]`);
                if (input) input.value = record[key] !== undefined ? record[key] : "";
            });
            // Evaluate colors for existing populated data
            [1, 2, 3, 4].forEach(axleNum => evaluateAxlePair(coach, axleNum));
        });
        isTemperatureSaved = true;
        Swal.fire({
            icon: 'success',
            title: 'Record Found',
            text: 'Existing data has been loaded. You can edit it now or generate PDF directly.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--success)',
            returnFocus: false
        });
    } else {
        isTemperatureSaved = false;
        currentCoaches.forEach(coach => {
            AXLES.forEach(axle => {
                const key = `${coach}_${axle}`;
                const input = document.querySelector(`input[name="${key}"]`);
                if (input) {
                    input.value = "";
                    input.classList.remove('alert-red', 'alert-orange', 'alert-yellow');
                }
            });
        });
        Swal.fire({
            icon: 'info',
            title: 'No Record Found',
            text: 'No existing record found for this Date and Station. You can enter new data.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)',
            returnFocus: false
        });
    }
}

// Handle Form Submit
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!currentPassword) return;

    const btnText = submitBtn.querySelector('span');
    const spinner = submitBtn.querySelector('.spinner');
    submitBtn.disabled = true;
    btnText.textContent = 'Saving...';
    spinner.classList.remove('hidden');

    const formData = new FormData(form);
    const rowData = {};
    formData.forEach((value, key) => {
        rowData[key] = value;
    });

    // ----------------------------------------------------
    // VALIDATION LOGIC
    // ----------------------------------------------------
    let validationError = null;
    let totalFilledCoaches = 0;

    const train = trainSelect.value;
    const currentCoaches = TRAIN_COACHES[train] || [];

    for (const coach of currentCoaches) {
        let filledCount = 0;
        AXLES.forEach(axle => {
            const val = rowData[`${coach}_${axle}`];
            if (val !== undefined && val.trim() !== "") {
                filledCount++;
            }
        });

        // If they started filling out a coach, they MUST complete all 8 axles
        if (filledCount > 0 && filledCount < 8) {
            validationError = `${coach.toUpperCase()} is incomplete. You entered ${filledCount} out of 8 axle temperatures. Please complete all 8 readings.`;
            break;
        }

        if (filledCount === 8) {
            totalFilledCoaches++;
        }
    }

    if (!validationError && totalFilledCoaches === 0) {
        validationError = "Please enter temperature data for at least one coach before saving.";
    }

    if (validationError) {
        submitBtn.disabled = false;
        btnText.textContent = 'Save Records';
        spinner.classList.add('hidden');

        Swal.fire({
            icon: 'warning',
            title: 'Incomplete Data',
            text: validationError,
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return; // Stop form submission
    }
    // ----------------------------------------------------

    // Calculate Absolute Temperature Differences
    currentCoaches.forEach(coach => {
        [1, 2, 3, 4].forEach(axleNum => {
            const leftVal = rowData[`${coach}_L${axleNum}`];
            const rightVal = rowData[`${coach}_R${axleNum}`];
            const diffKey = `Diff_${coach}_axle${axleNum}`;

            if (leftVal !== "" && rightVal !== "" && leftVal !== undefined && rightVal !== undefined) {
                const diff = Math.abs(parseFloat(leftVal) - parseFloat(rightVal));
                rowData[diffKey] = diff.toFixed(1); // Keep one decimal place
            } else {
                rowData[diffKey] = ""; // Leave blank if either side is missing
            }
        });
    });

    const payload = {
        password: currentPassword,
        train: trainSelect.value,
        rowData: rowData
    };

    try {
        const response = await fetch(getWebAppUrl(train), {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify(payload)
        });

        const result = await response.json();
        if (result.status === "success") {
            isTemperatureSaved = true;
            updateStatus("Saved successfully", "online");
            Swal.fire({
                icon: 'success',
                title: 'Saved!',
                text: result.message,
                background: 'var(--surface)',
                color: 'var(--text-main)',
                showCancelButton: true,
                confirmButtonColor: 'var(--primary)',
                cancelButtonColor: 'var(--surface-light)',
                confirmButtonText: '📄 Generate PDF & Share',
                cancelButtonText: 'Back to Menu'
            }).then((choice) => {
                if (choice.isConfirmed) {
                    generateTemperaturePdf();
                } else {
                    clearForm();
                    backToMenu(); // Return to menu after saving
                }
            });
        } else if (result.status === "unauthorized") {
            handleSessionExpired();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        updateStatus("Save Failed", "error");
        Swal.fire({
            icon: 'error',
            title: 'Save Failed',
            text: error.message,
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--error)'
        });
    } finally {
        submitBtn.disabled = false;
        btnText.textContent = 'Save Records';
        spinner.classList.add('hidden');
    }
});

function handleSessionExpired() {
    currentPassword = "";
    document.body.classList.remove('logged-in');
    hideAllScreens();
    passwordModal.style.display = 'flex';
    passwordError.textContent = "Session expired or password changed. Please log in again.";
    passwordError.classList.remove('hidden');
}

function updateStatus(text, type) {
    if (!statusIndicator) return;
    statusIndicator.textContent = text || "";
    statusIndicator.className = `status-indicator arrival-status ${type || ""}`;
    if (!text || !text.trim()) {
        statusIndicator.style.display = 'none';
    } else {
        statusIndicator.style.display = 'inline-flex';
    }
}

// ============================================================================
// ARRIVAL REPORT EVENT LISTENERS
// ============================================================================

// When Rake changes, refresh coach dropdowns in all dynamic cards & suggest default train
if (arrivalRakeSelect) {
    arrivalRakeSelect.addEventListener('change', () => {
        const selectedRake = arrivalRakeSelect.value;
        refreshAllCoachDropdowns();

        const defaultTrains = {
            "IC2021": "20661/2",
            "IC2008": "26651/2",
            "IC2015": "26651/2"
        };
        if (defaultTrains[selectedRake]) {
            arrivalTrainSelect.value = defaultTrains[selectedRake];
            if (arrivalOtherTrainGroup) {
                arrivalOtherTrainGroup.style.display = 'none';
            }
        }

        if (arrivalSectionsWrapper && arrivalSectionsWrapper.style.display !== 'none') {
            arrivalSectionsWrapper.style.display = 'none';
            if (arrivalLoadStatus) {
                arrivalLoadStatus.textContent = 'Rake changed. Click "Load Report" to view or enter data for this rake.';
                arrivalLoadStatus.style.color = 'var(--text-muted)';
            }
        }
    });
}

// Toggle "Other" custom train number field
if (arrivalTrainSelect) {
    arrivalTrainSelect.addEventListener('change', () => {
        if (arrivalTrainSelect.value === 'Other') {
            arrivalOtherTrainGroup.style.display = 'block';
            arrivalOtherTrainInput.setAttribute('required', 'required');
            arrivalOtherTrainInput.focus();
        } else {
            arrivalOtherTrainGroup.style.display = 'none';
            arrivalOtherTrainInput.removeAttribute('required');
            arrivalOtherTrainInput.value = '';
        }
    });
}

// Add row buttons
if (addDefectBtn) {
    addDefectBtn.addEventListener('click', () => {
        openAddDefectModal();
    });
}

if (addRailMadadBtn) {
    addRailMadadBtn.addEventListener('click', () => {
        openAddRailMadadModal();
    });
}

if (addDetentionBtn) {
    addDetentionBtn.addEventListener('click', () => {
        openAddDetentionModal();
    });
}

// Load Existing Report Button
if (arrivalLoadBtn) {
    arrivalLoadBtn.addEventListener('click', async () => {
        if (!currentPassword) {
            handleSessionExpired();
            return;
        }

        const date = formatToDDMMYYYY(arrivalDateInput.value);
        const rake = arrivalRakeSelect.value;
        const train = arrivalTrainSelect.value;

        if (!date || !rake) {
            Swal.fire({
                icon: 'warning',
                title: 'Missing Date or Rake',
                text: 'Please select both Date and Rake Number before loading.',
                background: 'var(--surface)',
                color: 'var(--text-main)',
                confirmButtonColor: 'var(--primary)'
            });
            return;
        }

        const btnText = arrivalLoadBtn.querySelector('span');
        const spinner = arrivalLoadBtn.querySelector('.spinner');
        arrivalLoadBtn.disabled = true;
        btnText.textContent = 'Loading...';
        spinner.classList.remove('hidden');
        arrivalLoadStatus.textContent = 'Checking for existing records in Google Sheets...';
        arrivalLoadStatus.style.color = '#38bdf8';
        isArrivalReportSaved = false;

        try {
            const targetUrl = ARRIVAL_REPORT_WEB_APP_URL || getWebAppUrl(rake);
            const url = `${targetUrl}?action=get_arrival_report&password=${encodeURIComponent(currentPassword)}&date=${encodeURIComponent(date)}&rake=${encodeURIComponent(rake)}&train=${encodeURIComponent(train)}`;
            const response = await fetch(url);
            const result = await response.json();

            if (result.status === 'unauthorized') {
                handleSessionExpired();
                return;
            }

            if (result.status === 'success' && result.found) {
                // Populate basic details
                if (result.basic) {
                    if (result.basic.DataEnteredBy) arrivalEnteredBy.value = result.basic.DataEnteredBy;
                    if (result.basic.TrainNo) {
                        arrivalTrainSelect.value = result.basic.TrainNo;
                        if (!arrivalTrainSelect.value) {
                            let match = Array.from(arrivalTrainSelect.options).find(opt => opt.value && (opt.value.includes(result.basic.TrainNo) || result.basic.TrainNo.includes(opt.value)));
                            if (match && match.value !== 'Other') {
                                arrivalTrainSelect.value = match.value;
                            } else {
                                arrivalTrainSelect.value = 'Other';
                                arrivalOtherTrainGroup.style.display = 'block';
                                arrivalOtherTrainInput.value = result.basic.TrainNo;
                            }
                        }
                    }
                }

                // Populate Section 1: Defects
                defectsContainer.innerHTML = '';
                if (result.defects && result.defects.length > 0) {
                    result.defects.forEach(d => {
                        if (d.CoachNo !== 'NIL' || result.defects.length > 1) {
                            addDefectRow(d.CoachNo, d.Category || '', d.IssueDescription);
                        }
                    });
                }
                checkDefectsEmpty();

                // Populate Section 2: Rail Madad
                railMadadContainer.innerHTML = '';
                if (result.railMadad && result.railMadad.length > 0) {
                    result.railMadad.forEach(rm => {
                        addRailMadadCard(rm);
                    });
                }
                checkRailMadadEmpty();

                // Populate Section 3: Detentions
                detentionsContainer.innerHTML = '';
                if (result.detentions && result.detentions.length > 0) {
                    result.detentions.forEach(dt => {
                        addDetentionCard(dt);
                    });
                }
                checkDetentionsEmpty();

                // Collapse all arrival sections by default & show accurate counts
                collapseAllArrivalSections();
                updateArrivalSectionCounts();

                arrivalLoadStatus.textContent = `Loaded existing report for ${rake} on ${date}. You can edit and re-save.`;
                arrivalLoadStatus.style.color = 'var(--success)';
                updateArrivalStatus('Existing report loaded', 'online');
                isArrivalReportSaved = true;

                if (arrivalSectionsWrapper) {
                    arrivalSectionsWrapper.style.display = 'block';
                    setTimeout(() => {
                        arrivalSectionsWrapper.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 250);
                }

                Swal.fire({
                    icon: 'info',
                    title: 'Report Loaded',
                    text: `Existing report found for ${rake} on ${date}. You can review or edit details and click Save.`,
                    background: 'var(--surface)',
                    color: 'var(--text-main)',
                    confirmButtonColor: 'var(--primary)'
                });
            } else {
                // No prior report found
                arrivalLoadStatus.textContent = `No existing report found for ${rake} on ${date}. You can enter new details.`;
                arrivalLoadStatus.style.color = 'var(--text-muted)';
                updateArrivalStatus('Ready to submit new report', '');
                isArrivalReportSaved = false;

                // Keep sections empty: start clean
                defectsContainer.innerHTML = '';
                railMadadContainer.innerHTML = '';
                detentionsContainer.innerHTML = '';
                checkDefectsEmpty();
                checkRailMadadEmpty();
                checkDetentionsEmpty();
                collapseAllArrivalSections();
                updateArrivalSectionCounts();

                if (arrivalSectionsWrapper) {
                    arrivalSectionsWrapper.style.display = 'block';
                    setTimeout(() => {
                        arrivalSectionsWrapper.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 250);
                }

                Swal.fire({
                    icon: 'info',
                    title: 'No Prior Report Found',
                    text: `No report exists yet for ${rake} on ${date}. You can enter new records below.`,
                    background: 'var(--surface)',
                    color: 'var(--text-main)',
                    confirmButtonColor: 'var(--primary)'
                });
            }
        } catch (err) {
            console.error(err);
            isArrivalReportSaved = false;
            arrivalLoadStatus.textContent = 'Failed to load report from server. You can still enter new data.';
            arrivalLoadStatus.style.color = 'var(--error)';
            if (arrivalSectionsWrapper) {
                arrivalSectionsWrapper.style.display = 'block';
                defectsContainer.innerHTML = '';
                railMadadContainer.innerHTML = '';
                detentionsContainer.innerHTML = '';
                checkDefectsEmpty();
                checkRailMadadEmpty();
                checkDetentionsEmpty();
                collapseAllArrivalSections();
                updateArrivalSectionCounts();
            }
        } finally {
            arrivalLoadBtn.disabled = false;
            btnText.textContent = '🔍 Load Report';
            spinner.classList.add('hidden');
        }
    });
}

// Auto-expand any collapsed sections that contain invalid fields so browser validation works seamlessly
if (arrivalSubmitBtn) {
    arrivalSubmitBtn.addEventListener('click', () => {
        const sections = [
            { contentId: 'defectsContent', chevronId: 'defectsChevron' },
            { contentId: 'railMadadContent', chevronId: 'railMadadChevron' },
            { contentId: 'detentionsContent', chevronId: 'detentionsChevron' }
        ];
        sections.forEach(sec => {
            const el = document.getElementById(sec.contentId);
            if (el && el.style.display === 'none') {
                if (el.querySelector(':invalid')) {
                    el.style.display = 'block';
                    const chev = document.getElementById(sec.chevronId);
                    if (chev) chev.classList.add('rotated');
                    const parent = el.closest('.collapsible-section');
                    if (parent) parent.classList.add('is-open');
                }
            }
        });
    });
}

let isArrivalReportSaved = false;

if (arrivalForm) {
    arrivalForm.addEventListener('input', () => { isArrivalReportSaved = false; });
    arrivalForm.addEventListener('change', () => { isArrivalReportSaved = false; });
}

function collectArrivalReportData() {
    const date = formatToDDMMYYYY(arrivalDateInput.value);
    const rakeNo = arrivalRakeSelect.value;
    let trainNo = arrivalTrainSelect.value;
    if (trainNo === 'Other') {
        trainNo = arrivalOtherTrainInput.value.trim();
    }
    const enteredBy = arrivalEnteredBy.value.trim();

    // Collect Section 1: Defects
    const defectRows = defectsContainer.querySelectorAll('.defect-row');
    const defects = [];
    defectRows.forEach(row => {
        const coach = row.querySelector('.defect-coach-select').value;
        const cat = row.querySelector('.defect-cat-select') ? row.querySelector('.defect-cat-select').value : '';
        const desc = row.querySelector('.defect-desc-input').value.trim();
        if (coach || desc || cat) {
            defects.push({
                CoachNo: coach,
                Category: cat,
                IssueDescription: desc
            });
        }
    });

    // Collect Section 2: Rail Madad
    const rmCards = railMadadContainer.querySelectorAll('.entry-card, .rm-list-item');
    const railMadad = [];
    rmCards.forEach(card => {
        const subSelect = card.querySelector('.rm-sub-category');
        const customInput = card.querySelector('.rm-sub-category-custom');
        let subCategoryValue = subSelect ? subSelect.value.trim() : '';
        if ((subCategoryValue === 'Other' || subCategoryValue === 'Others:') && customInput) {
            subCategoryValue = customInput.value.trim() || 'Other';
        }

        railMadad.push({
            CoachNo: card.querySelector('.rm-coach-select').value,
            SeatNo: card.querySelector('.rm-seat-input') ? card.querySelector('.rm-seat-input').value.trim() : '',
            RMReferenceNo: card.querySelector('.rm-ref-input').value.trim(),
            MainCategory: card.querySelector('.rm-main-category').value,
            SubCategory: subCategoryValue,
            ComplaintDescription: card.querySelector('.rm-desc-input').value.trim(),
            ActionTaken: card.querySelector('.rm-action-input').value.trim()
        });
    });

    // Collect Section 3: Detentions
    const detentionCards = detentionsContainer.querySelectorAll('.entry-card, .detention-list-item');
    const detentions = [];
    detentionCards.forEach(card => {
        let timeFrom = card.querySelector('.detention-from').value.trim();
        let timeTo = card.querySelector('.detention-to').value.trim();
        const pFrom = parseTimeComponents(timeFrom);
        if (pFrom) timeFrom = pFrom.formatted;
        const pTo = parseTimeComponents(timeTo);
        if (pTo) timeTo = pTo.formatted;
        const totalDetention = card.querySelector('.detention-total').value || calculateDetentionDuration(timeFrom, timeTo);
        const cat = card.querySelector('.detention-category-select') ? card.querySelector('.detention-category-select').value : '';

        detentions.push({
            CoachNo: card.querySelector('.detention-coach-select').value,
            Station: card.querySelector('.detention-station').value.trim(),
            TimeFrom: timeFrom,
            TimeTo: timeTo,
            TotalDetention: totalDetention,
            Category: cat,
            IssueDescription: card.querySelector('.detention-desc').value.trim(),
            ActionTaken: card.querySelector('.detention-action').value.trim()
        });
    });

    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    return {
        basic: {
            Timestamp: timestamp,
            Date: date,
            RakeNo: rakeNo,
            TrainNo: trainNo,
            DataEnteredBy: enteredBy
        },
        defects,
        railMadad,
        detentions
    };
}

// Handle Arrival Report Submission (Syncs to 3 sheets: Arrival Report, Rail Madad, Detentions)
if (arrivalForm) {
    arrivalForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!currentPassword) {
            handleSessionExpired();
            return;
        }

        const report = collectArrivalReportData();
        const { Date: date, RakeNo: rakeNo, TrainNo: trainNo, DataEnteredBy: enteredBy } = report.basic;
        const { defects = [], railMadad = [], detentions = [] } = report;

        if (!date || !rakeNo || !trainNo || !enteredBy) {
            Swal.fire({
                icon: 'warning',
                title: 'Incomplete Basic Details',
                text: 'Please complete Date, Rake Number, Train Number, and Data Entered By.',
                background: 'var(--surface)',
                color: 'var(--text-main)',
                confirmButtonColor: 'var(--primary)'
            });
            return;
        }

        const payload = {
            password: currentPassword,
            action: "save_arrival_report",
            train: rakeNo,
            basic: report.basic,
            defects: report.defects,
            railMadad: report.railMadad,
            detentions: report.detentions
        };

        const btnText = arrivalSubmitBtn.querySelector('span');
        const spinner = arrivalSubmitBtn.querySelector('.spinner');
        arrivalSubmitBtn.disabled = true;
        btnText.textContent = 'Syncing 3 Sheets...';
        spinner.classList.remove('hidden');
        updateArrivalStatus("Syncing to Arrival Report, Rail Madad & Detentions sheets...", "loading");

        try {
            const targetUrl = ARRIVAL_REPORT_WEB_APP_URL || getWebAppUrl(rakeNo);
            const response = await fetch(targetUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain' },
                body: JSON.stringify(payload)
            });

            const result = await response.json();
            if (result.status === "success") {
                isArrivalReportSaved = true;
                updateArrivalStatus("Saved & Synced", "online");
                Swal.fire({
                    icon: 'success',
                    title: 'Arrival Report Saved!',
                    html: `
                        <div style="text-align: left; font-size: 0.95rem; line-height: 1.6;">
                            Successfully synced to all 3 Google Sheets:<br>
                            ✔ <strong>Arrival Report</strong>: ${defects.length} defect(s)<br>
                            ✔ <strong>Rail Madad</strong>: ${railMadad.length} complaint(s)<br>
                            ✔ <strong>Detentions</strong>: ${detentions.length} detention record(s)
                        </div>
                    `,
                    showCancelButton: true,
                    confirmButtonText: '📄 Generate PDF & Share',
                    cancelButtonText: 'Done',
                    confirmButtonColor: '#14b8a6',
                    cancelButtonColor: 'rgba(255, 255, 255, 0.15)',
                    background: 'var(--surface)',
                    color: 'var(--text-main)'
                }).then((choice) => {
                    if (choice.isConfirmed) {
                        generateArrivalReportPdf();
                    }
                });
            } else if (result.status === "unauthorized") {
                handleSessionExpired();
            } else {
                throw new Error(result.message || 'Error saving report');
            }
        } catch (error) {
            updateArrivalStatus("Save Failed", "error");
            Swal.fire({
                icon: 'error',
                title: 'Save Failed',
                text: error.message,
                background: 'var(--surface)',
                color: 'var(--text-main)',
                confirmButtonColor: 'var(--error)'
            });
        } finally {
            arrivalSubmitBtn.disabled = false;
            btnText.textContent = '💾 Save Arrival Report (Sync to 3 Sheets)';
            spinner.classList.add('hidden');
        }
    });
}

// ============================================================================
// PWA & SERVICE WORKER REGISTRATION
// ============================================================================
let deferredInstallPrompt = null;
const installAppBtn = document.getElementById('installAppBtn');

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then((registration) => {
                console.log('[PWA] Service Worker registered successfully:', registration.scope);
                registration.update();
            })
            .catch((error) => {
                console.warn('[PWA] Service Worker registration failed:', error);
            });
    });
}

// Capture beforeinstallprompt for install button
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installAppBtn) {
        installAppBtn.style.display = 'flex';
    }
});

if (installAppBtn) {
    installAppBtn.addEventListener('click', async () => {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        const { outcome } = await deferredInstallPrompt.userChoice;
        console.log(`[PWA] Install prompt outcome: ${outcome}`);
        deferredInstallPrompt = null;
        installAppBtn.style.display = 'none';
    });
}

window.addEventListener('appinstalled', () => {
    console.log('[PWA] App successfully installed');
    if (installAppBtn) {
        installAppBtn.style.display = 'none';
    }
});

// Network status listeners
window.addEventListener('offline', () => {
    if (typeof Swal !== 'undefined') {
        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'warning',
            title: 'You are currently offline',
            text: 'Cached app shell is available. Sync requires connection.',
            showConfirmButton: false,
            timer: 4000,
            background: 'var(--surface)',
            color: 'var(--text-main)'
        });
    }
});

window.addEventListener('online', () => {
    if (typeof Swal !== 'undefined') {
        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: 'Back online',
            showConfirmButton: false,
            timer: 3000,
            background: 'var(--surface)',
            color: 'var(--text-main)'
        });
    }
});

// Initialize dynamic dropdowns from cache/defaults & fetch latest from Google Sheet
populateArrivalDropdowns();
fetchDropdownData();

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// ============================================================================
// MAINTENANCE REMARKS: Defect rectifications & attention given
// ============================================================================
const DEFAULT_MAINTENANCE_CATEGORIES = {
    "UG- Air": [
        "Damper",
        "Wheel",
        "Spring",
        "Drain Pipe",
        "Traction centre",
        "CTRB",
        "Control arm",
        "Nose Cone",
        "Others"
    ],
    "Interior": [
        "Roller Blinder",
        "IC door",
        "Seat recliner",
        "Seat snack table",
        "Seat accessory-other",
        "Plug door",
        "Vaccum toilet",
        "PVC floor",
        "Window glass",
        "Toilet door/lock",
        "Toilet- shower gun/tap",
        "Commode lid cover",
        "Mirror",
        "PAPIS",
        "FDS",
        "ICD",
        "Others"
    ],
    "Propulsion": [
        "Panto- carbon strip",
        "Panto-Other",
        "Transformer- Breather",
        "Transformer-Other",
        "Driver cab buttons/ accessories",
        "Horn",
        "Wiper",
        "Driver - sunviser",
        "Had light",
        "Flasher light",
        "Marker light, red, green",
        "Signal exchange light",
        "Traction motor",
        "LTC",
        "CT/PT",
        "Others"
    ]
};

function sanitizeMaintenanceCategories(rawCategories) {
    if (!rawCategories || typeof rawCategories !== 'object') {
        return JSON.parse(JSON.stringify(DEFAULT_MAINTENANCE_CATEGORIES));
    }
    const clean = {};
    Object.keys(rawCategories).forEach(k => {
        const key = String(k || '').trim();
        if (!key) return;
        const items = Array.isArray(rawCategories[k]) ? rawCategories[k] : [];
        if (/^\d+$/.test(key) && (items.length === 0 || items.every(x => /^\d+$/.test(String(x || '').trim())))) {
            return;
        }
        clean[key] = items;
    });
    return Object.keys(clean).length > 0 ? clean : JSON.parse(JSON.stringify(DEFAULT_MAINTENANCE_CATEGORIES));
}

let cachedMaintenanceCategories = (() => {
    try {
        const stored = localStorage.getItem('vb_maint_categories');
        if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed && typeof parsed === 'object') return sanitizeMaintenanceCategories(parsed);
        }
    } catch (e) { }
    return JSON.parse(JSON.stringify(DEFAULT_MAINTENANCE_CATEGORIES));
})();

async function fetchMaintenanceCategories() {
    try {
        const targetUrl = ARRIVAL_REPORT_WEB_APP_URL || OLD_WEB_APP_URL;
        const res = await fetch(`${targetUrl}?action=get_maintenance_categories`);
        const result = await res.json();
        if (result && result.status === 'success' && result.categories) {
            cachedMaintenanceCategories = sanitizeMaintenanceCategories(result.categories);
            try {
                localStorage.setItem('vb_maint_categories', JSON.stringify(cachedMaintenanceCategories));
            } catch (e) { }
            refreshAllMaintCategoryDropdowns();
        }
    } catch (err) {
        console.warn('Failed to fetch maintenance categories from sheet:', err);
    }
}

// ============================================================================
// RAKE MAKES CACHE & LOOKUP HELPERS
// ============================================================================
let cachedRakeMakes = (() => {
    try {
        const stored = localStorage.getItem('vb_rake_makes');
        if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed && typeof parsed === 'object') return parsed;
        }
    } catch (e) { }
    return {};
})();

async function fetchRakeMakes(showToast = false) {
    try {
        const targetUrl = ARRIVAL_REPORT_WEB_APP_URL || OLD_WEB_APP_URL;
        const res = await fetch(`${targetUrl}?action=get_rake_makes`);
        const result = await res.json();
        if (result && result.status === 'success' && result.makes) {
            cachedRakeMakes = result.makes;
            try {
                localStorage.setItem('vb_rake_makes', JSON.stringify(cachedRakeMakes));
            } catch (e) { }
            if (showToast && window.Swal) {
                Swal.fire({
                    icon: 'success',
                    title: 'Makes Refreshed',
                    text: 'Latest make list loaded from Google Sheets.',
                    timer: 1600,
                    showConfirmButton: false,
                    background: 'var(--surface)',
                    color: 'var(--text-main)'
                });
            }
            if (typeof settingsEditState !== 'undefined' && settingsEditState.activeCategory === 'makeList') {
                renderMakeListView();
            }
        }
    } catch (err) {
        console.warn('Failed to fetch rake makes from sheet:', err);
    }
}
window.fetchRakeMakes = fetchRakeMakes;

function getRakeMake(rake, mainCat, subCat) {
    if (!rake || !subCat) return '';
    const cleanRake = String(rake).trim();
    const cleanSub = String(subCat).trim();
    const cleanMain = String(mainCat || '').trim();

    const rakeData = cachedRakeMakes[cleanRake] ||
        cachedRakeMakes[cleanRake.toUpperCase()] ||
        (Object.keys(cachedRakeMakes).find(k => k.toLowerCase() === cleanRake.toLowerCase()) ? cachedRakeMakes[Object.keys(cachedRakeMakes).find(k => k.toLowerCase() === cleanRake.toLowerCase())] : null) || {};

    // 1. Direct or case-insensitive match with mainCat
    if (cleanMain) {
        if (rakeData[cleanMain] && typeof rakeData[cleanMain] === 'object') {
            if (rakeData[cleanMain][cleanSub]) return String(rakeData[cleanMain][cleanSub]).trim();
            const sKey = Object.keys(rakeData[cleanMain]).find(k => k.toLowerCase() === cleanSub.toLowerCase());
            if (sKey && rakeData[cleanMain][sKey]) return String(rakeData[cleanMain][sKey]).trim();
        }
        const mKey = Object.keys(rakeData).find(k => k.toLowerCase() === cleanMain.toLowerCase());
        if (mKey && typeof rakeData[mKey] === 'object') {
            if (rakeData[mKey][cleanSub]) return String(rakeData[mKey][cleanSub]).trim();
            const sKey = Object.keys(rakeData[mKey]).find(k => k.toLowerCase() === cleanSub.toLowerCase());
            if (sKey && rakeData[mKey][sKey]) return String(rakeData[mKey][sKey]).trim();
        }
    }

    // 2. Search across all main categories in this rake for this subCat
    for (const m of Object.keys(rakeData)) {
        if (typeof rakeData[m] === 'object' && rakeData[m]) {
            if (rakeData[m][cleanSub]) return String(rakeData[m][cleanSub]).trim();
            const sKey = Object.keys(rakeData[m]).find(k => k.toLowerCase() === cleanSub.toLowerCase());
            if (sKey && rakeData[m][sKey]) return String(rakeData[m][sKey]).trim();
        } else if (typeof rakeData[m] === 'string' && m.toLowerCase() === cleanSub.toLowerCase()) {
            return String(rakeData[m]).trim();
        }
    }

    return '';
}
window.getRakeMake = getRakeMake;

function autoPopulateMaintModalMake(force = false) {
    const rakeSelect = document.getElementById('maintRakeSelect');
    const rake = rakeSelect ? rakeSelect.value.trim() : '';
    const mainSel = document.getElementById('maintModalMainCatSelect');
    const mainCat = mainSel ? mainSel.value.trim() : '';
    const subSel = document.getElementById('maintModalSubCatSelect');
    let subCat = subSel ? subSel.value.trim() : '';
    const makeInput = document.getElementById('maintModalMakeInput');
    const makeBadge = document.getElementById('maintModalMakeBadge');
    if (!makeInput) return;

    if (makeInput.dataset.manual === 'true' && !force) {
        return;
    }

    if (!rake || !subCat || subCat === 'Other') {
        if (makeBadge) {
            makeBadge.style.display = 'inline-block';
            makeBadge.textContent = 'Manual Entry';
            makeBadge.style.background = 'rgba(245, 158, 11, 0.15)';
            makeBadge.style.borderColor = 'rgba(245, 158, 11, 0.3)';
            makeBadge.style.color = '#fbbf24';
        }
        if (!makeInput.value) {
            makeInput.placeholder = 'Enter make manually...';
        }
        return;
    }

    const matchedMake = getRakeMake(rake, mainCat, subCat);
    if (matchedMake) {
        makeInput.value = matchedMake;
        makeInput.dataset.manual = 'false';
        if (makeBadge) {
            makeBadge.style.display = 'inline-block';
            makeBadge.textContent = 'Predefined: ' + matchedMake;
            makeBadge.style.background = 'rgba(56, 189, 248, 0.15)';
            makeBadge.style.borderColor = 'rgba(56, 189, 248, 0.3)';
            makeBadge.style.color = '#38bdf8';
        }
        makeInput.placeholder = 'Predefined Make for this Rake';
    } else {
        // Not predefined in Settings - allow user to enter make freely!
        makeInput.value = '';
        makeInput.dataset.manual = 'false';
        if (makeBadge) {
            makeBadge.style.display = 'inline-block';
            makeBadge.textContent = 'Not Predefined (Enter Make)';
            makeBadge.style.background = 'rgba(245, 158, 11, 0.15)';
            makeBadge.style.borderColor = 'rgba(245, 158, 11, 0.3)';
            makeBadge.style.color = '#fbbf24';
        }
        makeInput.placeholder = 'Make not in Settings — enter make manually (e.g. Faiveley, Knorr...)';
    }
}
window.autoPopulateMaintModalMake = autoPopulateMaintModalMake;

function autoPopulatePendingModalMake(force = false) {
    const rakeSelect = document.getElementById('maintRakeSelect');
    const rake = rakeSelect ? rakeSelect.value.trim() : '';
    const mainSel = document.getElementById('maintPendingMainCatSelect');
    const mainCat = mainSel ? mainSel.value.trim() : '';
    const subSel = document.getElementById('maintPendingSubCatSelect');
    let subCat = subSel ? subSel.value.trim() : '';
    const makeInput = document.getElementById('maintPendingMakeInput');
    const makeBadge = document.getElementById('maintPendingMakeBadge');
    if (!makeInput) return;

    if (makeInput.dataset.manual === 'true' && !force) {
        return;
    }

    if (!rake || !subCat || subCat === 'Other') {
        if (makeBadge) {
            makeBadge.style.display = 'inline-block';
            makeBadge.textContent = 'Manual Entry';
            makeBadge.style.background = 'rgba(245, 158, 11, 0.15)';
            makeBadge.style.borderColor = 'rgba(245, 158, 11, 0.3)';
            makeBadge.style.color = '#fbbf24';
        }
        if (!makeInput.value) {
            makeInput.placeholder = 'Enter make manually...';
        }
        return;
    }

    const matchedMake = getRakeMake(rake, mainCat, subCat);
    if (matchedMake) {
        makeInput.value = matchedMake;
        makeInput.dataset.manual = 'false';
        if (makeBadge) {
            makeBadge.style.display = 'inline-block';
            makeBadge.textContent = 'Predefined: ' + matchedMake;
            makeBadge.style.background = 'rgba(56, 189, 248, 0.15)';
            makeBadge.style.borderColor = 'rgba(56, 189, 248, 0.3)';
            makeBadge.style.color = '#38bdf8';
        }
        makeInput.placeholder = 'Predefined Make for this Rake';
    } else {
        makeInput.value = '';
        makeInput.dataset.manual = 'false';
        if (makeBadge) {
            makeBadge.style.display = 'inline-block';
            makeBadge.textContent = 'Not Predefined (Enter Make)';
            makeBadge.style.background = 'rgba(245, 158, 11, 0.15)';
            makeBadge.style.borderColor = 'rgba(245, 158, 11, 0.3)';
            makeBadge.style.color = '#fbbf24';
        }
        makeInput.placeholder = 'Make not in Settings — enter make manually (e.g. Faiveley, Knorr...)';
    }
}
window.autoPopulatePendingModalMake = autoPopulatePendingModalMake;

let isMaintenanceRemarksSaved = false;
let loadedMaintHadSheetRows = false;

const maintScreenEl = document.getElementById('maintenanceRemarksScreen');
if (maintScreenEl) {
    maintScreenEl.addEventListener('input', () => { isMaintenanceRemarksSaved = false; });
    maintScreenEl.addEventListener('change', () => { isMaintenanceRemarksSaved = false; });
}

function openMaintenanceRemarks() {
    pushNavState({ screen: 'maintenanceRemarks' });
    isMaintenanceRemarksSaved = false;
    hideAllScreens();
    document.body.classList.add('arrival-report-active');
    populateMaintDropdowns();
    clearMaintForm();
    const wrapper = document.getElementById('maintEntriesWrapper');
    if (wrapper) wrapper.style.display = 'none';
    const screen = document.getElementById('maintenanceRemarksScreen');
    if (screen) screen.style.display = 'flex';
    window.scrollTo(0, 0);
    fetchMaintenanceCategories();
    fetchRakeMakes();
}
window.openMaintenanceRemarks = openMaintenanceRemarks;

function clearMaintForm() {
    const form = document.getElementById('maintForm');
    if (form) form.reset();
    const dateInput = document.getElementById('maintDateInput');
    if (dateInput) {
        const now = new Date();
        const pad = n => String(n).padStart(2, '0');
        dateInput.value = `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()}`;
    }
    const otherGroup = document.getElementById('maintOtherTrainGroup');
    if (otherGroup) otherGroup.style.display = 'none';
    const status = document.getElementById('maintLoadStatus');
    if (status) {
        status.textContent = '';
        status.className = 'load-status';
    }
    const saveStatus = document.getElementById('maintSaveStatus');
    if (saveStatus) saveStatus.textContent = '';
    const container = document.getElementById('maintEntriesContainer');
    if (container) container.innerHTML = '';
    isMaintenanceRemarksSaved = false;
    loadedMaintHadSheetRows = false;
}

function populateMaintDropdowns() {
    const rakeSelect = document.getElementById('maintRakeSelect');
    const trainSelect = document.getElementById('maintTrainSelect');

    if (rakeSelect) {
        const currentRake = rakeSelect.value;
        const rakes = (cachedDropdownData.rakeNos && cachedDropdownData.rakeNos.length > 0)
            ? cachedDropdownData.rakeNos
            : DEFAULT_DROPDOWN_DATA.rakeNos;

        let html = '<option value="">-- Select Rake --</option>';
        rakes.forEach(r => {
            const sel = (r === currentRake) ? 'selected' : '';
            html += `<option value="${escapeHtml(r)}" ${sel}>${escapeHtml(r)}</option>`;
        });
        rakeSelect.innerHTML = html;
        if (currentRake && rakes.includes(currentRake)) {
            rakeSelect.value = currentRake;
        }
    }

    if (trainSelect) {
        const currentTrain = trainSelect.value;
        const trains = (cachedDropdownData.trainNos && cachedDropdownData.trainNos.length > 0)
            ? cachedDropdownData.trainNos
            : DEFAULT_DROPDOWN_DATA.trainNos;

        let html = '<option value="">-- Select Train No --</option>';
        trains.forEach(t => {
            const sel = (t === currentTrain) ? 'selected' : '';
            html += `<option value="${escapeHtml(t)}" ${sel}>${escapeHtml(t)}</option>`;
        });
        const otherSel = (currentTrain === 'Other') ? 'selected' : '';
        html += `<option value="Other" ${otherSel}>Other (Enter Train No)</option>`;
        trainSelect.innerHTML = html;
        if (currentTrain) trainSelect.value = currentTrain;
    }

    const trainList = document.getElementById('maintTrainList');
    if (trainList) {
        const trains = (cachedDropdownData.trainNos && cachedDropdownData.trainNos.length > 0)
            ? cachedDropdownData.trainNos
            : DEFAULT_DROPDOWN_DATA.trainNos;
        trainList.innerHTML = trains.map(t => `<option value="${escapeHtml(t)}">`).join('');
    }

    const dateInput = document.getElementById('maintDateInput');
    if (dateInput && !dateInput._flatpickr && window.flatpickr) {
        flatpickr(dateInput, {
            dateFormat: 'd-m-Y',
            allowInput: true,
            theme: 'dark',
            defaultDate: 'today',
            onChange: [handleMaintDateChange]
        });
        dateInput.addEventListener('change', handleMaintDateChange);
        dateInput.addEventListener('input', handleMaintDateChange);
    }
}

function handleMaintDateChange() {
    const dateInput = document.getElementById('maintDateInput');
    const newDate = dateInput ? dateInput.value.trim() : '';
    if (!newDate) return;

    // Update Section 1 attended cards so attended date always equals reporting date
    const container = document.getElementById('maintEntriesContainer');
    if (container) {
        container.querySelectorAll('.maint-entry-card').forEach(card => {
            const statusSelect = card.querySelector('.maint-status-select');
            const attendedDateInput = card.querySelector('.maint-attended-date');
            if (statusSelect && statusSelect.value === 'Attended' && attendedDateInput) {
                attendedDateInput.value = newDate;
            }
        });
    }

    // Update Section 2 attended cards
    const pContainer = document.getElementById('maintPendingContainer');
    if (pContainer) {
        pContainer.querySelectorAll('.maint-pending-card').forEach((card, idx) => {
            const pStatus = card.querySelector('.pending-status-select');
            const pDateInput = card.querySelector('.pending-attended-date');
            const pBadge = document.getElementById(`pendingAttendedBadge_${idx}`);
            if (pStatus && pStatus.value === 'Attended') {
                if (pDateInput) pDateInput.value = newDate;
                if (pBadge) pBadge.textContent = '✓ Resolving on ' + newDate;
            }
        });
    }
}
window.handleMaintDateChange = handleMaintDateChange;

function handleMaintRakeChange() {
    refreshAllMaintCoachDropdowns();
    const rakeSelect = document.getElementById('maintRakeSelect');
    const trainSelect = document.getElementById('maintTrainSelect');
    const selectedRake = rakeSelect ? rakeSelect.value : '';
    const defaultTrains = {
        "IC2021": "20661/2",
        "IC2008": "26651/2",
        "IC2015": "26651/2"
    };
    if (trainSelect && defaultTrains[selectedRake]) {
        trainSelect.value = defaultTrains[selectedRake];
        const otherGroup = document.getElementById('maintOtherTrainGroup');
        if (otherGroup) otherGroup.style.display = 'none';
    }
}
window.handleMaintRakeChange = handleMaintRakeChange;

function handleMaintTrainChange() {
    const trainSel = document.getElementById('maintTrainSelect');
    const otherGroup = document.getElementById('maintOtherTrainGroup');
    const otherInput = document.getElementById('maintOtherTrainInput');
    if (!trainSel || !otherGroup) return;

    if (trainSel.value === 'Other') {
        otherGroup.style.display = 'block';
        if (otherInput) otherInput.focus();
    } else {
        otherGroup.style.display = 'none';
        if (otherInput) otherInput.value = '';
    }
}
window.handleMaintTrainChange = handleMaintTrainChange;

function getMaintCoachesList() {
    const rakeSelect = document.getElementById('maintRakeSelect');
    const rake = rakeSelect ? rakeSelect.value : '';
    if (rake && TRAIN_COACHES[rake]) {
        return TRAIN_COACHES[rake];
    }
    if (rake) {
        return ['C1', 'C2', 'E1', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8'];
    }
    return [];
}

function buildMaintCoachOptions(selectedCoach = '') {
    const coaches = getMaintCoachesList();
    let html = '<option value="">-- Select Coach --</option>';
    const isAllCoach = (selectedCoach || '').toLowerCase() === 'all coach' || (selectedCoach || '').toLowerCase() === 'all coaches';
    html += `<option value="All Coach" ${isAllCoach ? 'selected' : ''}>All Coach</option>`;
    let found = isAllCoach;
    coaches.forEach(c => {
        const sel = (c.toLowerCase() === (selectedCoach || '').toLowerCase()) ? 'selected' : '';
        if (sel) found = true;
        html += `<option value="${escapeHtml(c)}" ${sel}>${escapeHtml(c.toUpperCase())}</option>`;
    });
    if (selectedCoach && !found) {
        html += `<option value="${escapeHtml(selectedCoach)}" selected>${escapeHtml(selectedCoach.toUpperCase())}</option>`;
    }
    return html;
}

function getMaintTrainValue() {
    const input = document.getElementById('maintTrainInput');
    if (input && input.value.trim()) return input.value.trim();
    const select = document.getElementById('maintTrainSelect');
    if (select) {
        if (select.value === 'Other') {
            const other = document.getElementById('maintOtherTrainInput');
            return other ? other.value.trim() : '';
        }
        return select.value.trim();
    }
    return '';
}

function setMaintTrainValue(val) {
    const select = document.getElementById('maintTrainSelect');
    if (select) {
        select.value = val || '';
        if (val && !select.value) {
            let match = Array.from(select.options).find(opt => opt.value && (opt.value.includes(val) || val.includes(opt.value)));
            if (match && match.value !== 'Other') {
                select.value = match.value;
            } else {
                select.value = 'Other';
                const grp = document.getElementById('maintOtherTrainGroup');
                if (grp) grp.style.display = 'block';
                const other = document.getElementById('maintOtherTrainInput');
                if (other) other.value = val;
            }
        } else {
            const grp = document.getElementById('maintOtherTrainGroup');
            if (grp && select.value !== 'Other') grp.style.display = 'none';
        }
    }
    const input = document.getElementById('maintTrainInput');
    if (input) input.value = val || '';
}

function refreshAllMaintCoachDropdowns() {
    // Refresh Section 1 Coach Dropdowns
    const container = document.getElementById('maintEntriesContainer');
    if (container) {
        container.querySelectorAll('.maint-coach-select').forEach(sel => {
            const current = sel.value;
            sel.innerHTML = buildMaintCoachOptions(current);
        });
    }
    // Refresh Section 2 Coach Dropdowns
    const pContainer = document.getElementById('maintPendingContainer');
    if (pContainer) {
        pContainer.querySelectorAll('.pending-coach-select').forEach(sel => {
            const current = sel.value;
            sel.innerHTML = buildMaintCoachOptions(current);
        });
    }
}

function refreshAllMaintCategoryDropdowns() {
    const mainSel = document.getElementById('maintModalMainCatSelect');
    if (mainSel) {
        const cur = mainSel.value;
        mainSel.innerHTML = buildMaintMainCatOptions(cur);
        if (cur) mainSel.value = cur;
    }
    const pMainSel = document.getElementById('maintPendingMainCatSelect');
    if (pMainSel) {
        const cur = pMainSel.value;
        pMainSel.innerHTML = buildMaintMainCatOptions(cur);
        if (cur) pMainSel.value = cur;
    }
}

function buildMaintMainCatOptions(selected = '') {
    const mainCats = Object.keys(cachedMaintenanceCategories || {});
    if (mainCats.length === 0) {
        mainCats.push('UG- Air', 'Interior', 'Propulsion');
    }
    let html = '<option value="">-- Select Main Category --</option>';
    mainCats.forEach(cat => {
        const sel = (selected && cat.toLowerCase() === selected.toLowerCase()) ? 'selected' : '';
        html += `<option value="${escapeHtml(cat)}" ${sel}>${escapeHtml(cat)}</option>`;
    });
    return html;
}

function buildMaintSubCatOptions(mainCat, selected = '') {
    if (!mainCat || !cachedMaintenanceCategories || !cachedMaintenanceCategories[mainCat]) {
        return '<option value="">-- Select Sub Category --</option><option value="Other">Other (Specify)</option>';
    }
    const subList = cachedMaintenanceCategories[mainCat] || [];
    let html = '<option value="">-- Select Sub Category --</option>';
    let isMatched = false;
    subList.forEach(sub => {
        const sel = (selected && sub.toLowerCase() === selected.toLowerCase()) ? 'selected' : '';
        if (sel) isMatched = true;
        html += `<option value="${escapeHtml(sub)}" ${sel}>${escapeHtml(sub)}</option>`;
    });
    const otherSel = (!isMatched && selected && selected !== '') || selected === 'Other' || selected === 'Others' ? 'selected' : '';
    html += `<option value="Other" ${otherSel}>Other (Specify)</option>`;
    return html;
}

// ---------------------------------------------------------------------------
// Section 1: Maintenance Remarks (Compact List View & Modal)
// ---------------------------------------------------------------------------
let editingMaintRemarkRow = null;

function openAddMaintRemarkModal() {
    editingMaintRemarkRow = null;

    const modalTitle = document.getElementById('maintRemarkModalTitle');
    const container = document.getElementById('maintEntriesContainer');
    const nextIdx = container ? container.querySelectorAll('.maint-entry-card').length + 1 : 1;
    if (modalTitle) modalTitle.textContent = `Add Defect Remark #${nextIdx}`;

    const coachSel = document.getElementById('maintModalCoachSelect');
    if (coachSel) coachSel.innerHTML = buildMaintCoachOptions('');

    const statusSel = document.getElementById('maintModalStatusSelect');
    if (statusSel) statusSel.value = 'Attended';

    const mainSel = document.getElementById('maintModalMainCatSelect');
    const subSel = document.getElementById('maintModalSubCatSelect');
    const customInput = document.getElementById('maintModalSubCatCustom');

    if (mainSel) {
        mainSel.innerHTML = buildMaintMainCatOptions('');
        const firstMain = mainSel.options[1] ? mainSel.options[1].value : '';
        if (firstMain) {
            mainSel.value = firstMain;
            if (subSel) subSel.innerHTML = buildMaintSubCatOptions(firstMain, '');
        } else if (subSel) {
            subSel.innerHTML = '<option value="">-- Select Sub Category --</option>';
        }
    }
    if (customInput) {
        customInput.style.display = 'none';
        customInput.value = '';
    }

    const descInput = document.getElementById('maintModalDescInput');
    if (descInput) descInput.value = '';

    const actionInput = document.getElementById('maintModalActionInput');
    if (actionInput) actionInput.value = '';

    const makeInput = document.getElementById('maintModalMakeInput');
    if (makeInput) {
        makeInput.value = '';
        makeInput.dataset.manual = 'false';
    }
    const makeBadge = document.getElementById('maintModalMakeBadge');
    if (makeBadge) makeBadge.style.display = 'none';

    autoPopulateMaintModalMake(true);

    const modal = document.getElementById('maintRemarkModal');
    if (modal) modal.style.display = 'flex';

    if (descInput) setTimeout(() => descInput.focus(), 150);

    pushNavState({ modal: 'maintRemark' });
}
window.openAddMaintRemarkModal = openAddMaintRemarkModal;

function openEditMaintRemarkModal(row) {
    if (!row) return;
    editingMaintRemarkRow = row;

    const coach = row.querySelector('.maint-coach-select') ? row.querySelector('.maint-coach-select').value : '';
    const status = row.querySelector('.maint-status-select') ? row.querySelector('.maint-status-select').value : 'Attended';
    const mainCat = row.querySelector('.maint-main-cat') ? row.querySelector('.maint-main-cat').value : '';
    const subCat = row.querySelector('.maint-sub-cat') ? row.querySelector('.maint-sub-cat').value : '';
    const customSub = row.querySelector('.maint-sub-cat-custom') ? row.querySelector('.maint-sub-cat-custom').value : '';
    const make = row.querySelector('.maint-make') ? row.querySelector('.maint-make').value : '';
    const desc = row.querySelector('.maint-desc') ? row.querySelector('.maint-desc').value : '';
    const action = row.querySelector('.maint-action') ? row.querySelector('.maint-action').value : '';

    const idxBadge = row.querySelector('.defect-badge-index');
    const idxText = idxBadge ? idxBadge.textContent : '';

    const modalTitle = document.getElementById('maintRemarkModalTitle');
    if (modalTitle) modalTitle.textContent = `Edit Defect Remark ${idxText}`;

    const coachSel = document.getElementById('maintModalCoachSelect');
    if (coachSel) coachSel.innerHTML = buildMaintCoachOptions(coach);

    const statusSel = document.getElementById('maintModalStatusSelect');
    if (statusSel) statusSel.value = status || 'Attended';

    const mainSel = document.getElementById('maintModalMainCatSelect');
    const subSel = document.getElementById('maintModalSubCatSelect');
    const customInput = document.getElementById('maintModalSubCatCustom');
    const makeInput = document.getElementById('maintModalMakeInput');
    const makeBadge = document.getElementById('maintModalMakeBadge');

    if (mainSel) {
        mainSel.innerHTML = buildMaintMainCatOptions(mainCat);
        if (mainCat) mainSel.value = mainCat;
    }

    if (subSel) {
        const subList = cachedMaintenanceCategories[mainCat] || [];
        const isMatched = subList.some(s => s.toLowerCase() === (subCat || '').toLowerCase());
        const isCustom = (!isMatched && subCat) || subCat === 'Other' || subCat === 'Others';
        subSel.innerHTML = buildMaintSubCatOptions(mainCat, isCustom ? 'Other' : subCat);
        if (isCustom) {
            subSel.value = 'Other';
            if (customInput) {
                customInput.style.display = 'block';
                customInput.value = customSub || subCat;
            }
        } else {
            if (subCat) subSel.value = subCat;
            if (customInput) {
                customInput.style.display = 'none';
                customInput.value = '';
            }
        }
    }

    const rakeSelect = document.getElementById('maintRakeSelect');
    const currentRake = rakeSelect ? rakeSelect.value.trim() : '';

    if (makeInput) {
        if (make) {
            makeInput.value = make;
            makeInput.dataset.manual = 'true';
            if (makeBadge) {
                makeBadge.style.display = 'inline-block';
                const matchedMake = getRakeMake(currentRake, mainCat, subCat);
                if (matchedMake && matchedMake.toLowerCase() === make.toLowerCase()) {
                    makeBadge.textContent = 'Predefined: ' + make;
                    makeBadge.style.background = 'rgba(56, 189, 248, 0.15)';
                    makeBadge.style.borderColor = 'rgba(56, 189, 248, 0.3)';
                    makeBadge.style.color = '#38bdf8';
                } else {
                    makeBadge.textContent = 'Custom: ' + make;
                    makeBadge.style.background = 'rgba(16, 185, 129, 0.15)';
                    makeBadge.style.borderColor = 'rgba(16, 185, 129, 0.3)';
                    makeBadge.style.color = '#34d399';
                }
            }
        } else {
            makeInput.dataset.manual = 'false';
            autoPopulateMaintModalMake(true);
        }
    }

    const descInput = document.getElementById('maintModalDescInput');
    if (descInput) descInput.value = desc;

    const actionInput = document.getElementById('maintModalActionInput');
    if (actionInput) actionInput.value = action;

    const modal = document.getElementById('maintRemarkModal');
    if (modal) modal.style.display = 'flex';

    pushNavState({ modal: 'maintRemark' });
}
window.openEditMaintRemarkModal = openEditMaintRemarkModal;

function closeMaintRemarkModal(fromBack = false) {
    const modal = document.getElementById('maintRemarkModal');
    if (!modal) return;
    if (modal.style.display === 'none') return;
    modal.style.display = 'none';
    editingMaintRemarkRow = null;
    const form = document.getElementById('maintRemarkModalForm');
    if (form) form.reset();
    if (!fromBack) safelyPopModalHistory();
}
window.closeMaintRemarkModal = closeMaintRemarkModal;

function saveMaintRemarkModal() {
    const coachSel = document.getElementById('maintModalCoachSelect');
    const statusSel = document.getElementById('maintModalStatusSelect');
    const mainSel = document.getElementById('maintModalMainCatSelect');
    const subSel = document.getElementById('maintModalSubCatSelect');
    const customInput = document.getElementById('maintModalSubCatCustom');
    const makeInput = document.getElementById('maintModalMakeInput');
    const descInput = document.getElementById('maintModalDescInput');
    const actionInput = document.getElementById('maintModalActionInput');

    const coach = coachSel ? coachSel.value : '';
    const status = statusSel ? statusSel.value : 'Attended';
    const mainCat = mainSel ? mainSel.value : '';
    let subCat = subSel ? subSel.value : '';
    let customVal = '';
    if ((subCat === 'Other' || subCat === 'Others') && customInput && customInput.value.trim()) {
        customVal = customInput.value.trim();
        subCat = customVal;
    }
    const make = makeInput ? makeInput.value.trim() : '';
    const desc = descInput ? descInput.value.trim() : '';
    const action = actionInput ? actionInput.value.trim() : '';

    if (!coach) {
        Swal.fire({
            icon: 'warning',
            title: 'Coach Required',
            text: 'Please select a coach number.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }
    if (!mainCat) {
        Swal.fire({
            icon: 'warning',
            title: 'Main Category Required',
            text: 'Please select a main category.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }
    if (!subCat) {
        Swal.fire({
            icon: 'warning',
            title: 'Sub Category Required',
            text: 'Please select or enter a sub category.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }
    if (!desc) {
        Swal.fire({
            icon: 'warning',
            title: 'Defect Description Required',
            text: 'Please enter defect details.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    const basicDateInput = document.getElementById('maintDateInput');
    const basicDate = basicDateInput ? basicDateInput.value.trim() : '';
    const isPending = (status === 'Pending');
    const attendedDateVal = isPending ? '' : basicDate;

    if (editingMaintRemarkRow) {
        const coachHidden = editingMaintRemarkRow.querySelector('.maint-coach-select');
        const statusHidden = editingMaintRemarkRow.querySelector('.maint-status-select');
        const mainHidden = editingMaintRemarkRow.querySelector('.maint-main-cat');
        const subHidden = editingMaintRemarkRow.querySelector('.maint-sub-cat');
        const customHidden = editingMaintRemarkRow.querySelector('.maint-sub-cat-custom');
        const makeHidden = editingMaintRemarkRow.querySelector('.maint-make');
        const attendedHidden = editingMaintRemarkRow.querySelector('.maint-attended-date');
        const descArea = editingMaintRemarkRow.querySelector('.maint-desc');
        const actionArea = editingMaintRemarkRow.querySelector('.maint-action');

        if (coachHidden) coachHidden.value = coach;
        if (statusHidden) statusHidden.value = status;
        if (mainHidden) mainHidden.value = mainCat;
        if (subHidden) subHidden.value = subCat;
        if (customHidden) customHidden.value = customVal;
        if (makeHidden) makeHidden.value = make;
        if (attendedHidden) attendedHidden.value = attendedDateVal;
        if (descArea) descArea.value = desc;
        if (actionArea) actionArea.value = action;

        if (isPending) {
            editingMaintRemarkRow.classList.add('is-pending');
        } else {
            editingMaintRemarkRow.classList.remove('is-pending');
        }

        const coachBadge = editingMaintRemarkRow.querySelector('.defect-badge-coach');
        if (coachBadge) coachBadge.textContent = coach;

        const catBadge = editingMaintRemarkRow.querySelector('.defect-badge-cat');
        if (catBadge) catBadge.textContent = `${mainCat || 'General'}${subCat ? ' > ' + subCat : ''}`;

        let makeBadge = editingMaintRemarkRow.querySelector('.defect-badge-make');
        if (make) {
            if (!makeBadge) {
                makeBadge = document.createElement('span');
                makeBadge.className = 'defect-badge-make';
                if (catBadge && catBadge.parentNode) {
                    catBadge.parentNode.insertBefore(makeBadge, catBadge.nextSibling);
                }
            }
            makeBadge.textContent = `Make: ${make}`;
            makeBadge.style.display = 'inline-flex';
        } else if (makeBadge) {
            makeBadge.remove();
        }

        const statusChip = editingMaintRemarkRow.querySelector('.maint-status-chip');
        if (statusChip) {
            statusChip.className = `maint-status-chip ${isPending ? 'is-pending' : 'is-attended'}`;
            statusChip.textContent = isPending ? '⚠️ PENDING' : '✓ ATTENDED';
        }

        const descDiv = editingMaintRemarkRow.querySelector('.defect-item-desc');
        if (descDiv) descDiv.textContent = desc;

        let actionBox = editingMaintRemarkRow.querySelector('.item-action-taken-box');
        if (action) {
            if (!actionBox) {
                actionBox = document.createElement('div');
                actionBox.className = 'item-action-taken-box';
                editingMaintRemarkRow.querySelector('.defect-item-main').appendChild(actionBox);
            }
            actionBox.innerHTML = `<strong>✓ Action Taken:</strong> <span>${escapeHtml(action)}</span>`;
        } else if (actionBox) {
            actionBox.remove();
        }
    } else {
        addMaintRemarkCard({
            CoachNo: coach,
            AttentionStatus: status,
            MainCategory: mainCat,
            SubCategory: subCat,
            Make: make,
            DefectDescription: desc,
            AttentionGiven: action,
            AttendedDate: attendedDateVal
        });
    }

    const rakeSelect = document.getElementById('maintRakeSelect');
    const currentRake = rakeSelect ? rakeSelect.value.trim() : '';
    if (make && currentRake && mainCat && subCat && subCat !== 'Other') {
        if (!cachedRakeMakes[currentRake]) cachedRakeMakes[currentRake] = {};
        if (!cachedRakeMakes[currentRake][mainCat]) cachedRakeMakes[currentRake][mainCat] = {};
        if (!cachedRakeMakes[currentRake][mainCat][subCat]) {
            cachedRakeMakes[currentRake][mainCat][subCat] = make;
            try { localStorage.setItem('vb_rake_makes', JSON.stringify(cachedRakeMakes)); } catch (e) { }
        }
    }

    isMaintenanceRemarksSaved = false;
    closeMaintRemarkModal(false);
    updateMaintCount();
}
window.saveMaintRemarkModal = saveMaintRemarkModal;

function removeMaintRemarkItem(card) {
    if (!card) return;
    card.remove();
    updateMaintCount();
    isMaintenanceRemarksSaved = false;
}
window.removeMaintRemarkItem = removeMaintRemarkItem;

function updateMaintCount() {
    const container = document.getElementById('maintEntriesContainer');
    const badge = document.getElementById('maintCountBadge');
    if (!container) return;
    const cards = container.querySelectorAll('.maint-entry-card');
    if (badge) {
        badge.textContent = `${cards.length} ${cards.length === 1 ? 'entry' : 'entries'}`;
    }
    cards.forEach((card, idx) => {
        const idxLabel = card.querySelector('.defect-badge-index');
        if (idxLabel) idxLabel.textContent = `#${idx + 1}`;
    });

    const emptyNotice = document.getElementById('maintEmptyNotice');
    if (cards.length === 0) {
        if (!emptyNotice) {
            container.innerHTML = '<div class="pending-empty-box" id="maintEmptyNotice" style="margin-bottom: 0;">No defects added for this date. Click "+ Add New Defect" below to add one.</div>';
        }
    } else {
        if (emptyNotice) emptyNotice.remove();
    }
}

function addMaintRemarkCard(data = {}) {
    const container = document.getElementById('maintEntriesContainer');
    if (!container) return;

    const emptyNotice = document.getElementById('maintEmptyNotice');
    if (emptyNotice) emptyNotice.remove();

    const currentStatus = data.AttentionStatus || 'Attended';
    const isPending = (currentStatus === 'Pending');

    const basicDateInput = document.getElementById('maintDateInput');
    const basicDate = basicDateInput ? basicDateInput.value.trim() : '';

    const selectedMainCat = data.MainCategory || '';
    const selectedSubCat = data.SubCategory || '';
    const selectedCoach = data.CoachNo || '';
    const currentRake = document.getElementById('maintRakeSelect') ? document.getElementById('maintRakeSelect').value.trim() : '';
    const selectedMake = data.Make || getRakeMake(currentRake, selectedMainCat, selectedSubCat);
    const desc = data.DefectDescription || '';
    const action = data.AttentionGiven || '';
    const attendedDateVal = isPending ? '' : (data.AttendedDate || basicDate);
    const origTag = data.OriginalDate ? `<span class="pending-meta-tag attended" style="font-size: 0.72rem; padding: 0.15rem 0.5rem; margin-left: 0.25rem;">Shifted from ${escapeHtml(data.OriginalDate)}</span>` : '';

    const index = container.querySelectorAll('.maint-entry-card').length + 1;
    const card = document.createElement('div');
    card.className = 'defect-list-item maint-list-item maint-entry-card' + (isPending ? ' is-pending' : '');

    if (data.OrigRowNumber) card.dataset.origRow = data.OrigRowNumber;
    if (data.DefectId) card.dataset.defectId = data.DefectId;
    if (data.OriginalDate) card.dataset.origDate = data.OriginalDate;

    card.innerHTML = `
        <input type="hidden" class="maint-coach-select" value="${escapeHtml(selectedCoach)}">
        <input type="hidden" class="maint-status-select" value="${escapeHtml(currentStatus)}">
        <input type="hidden" class="maint-main-cat" value="${escapeHtml(selectedMainCat)}">
        <input type="hidden" class="maint-sub-cat" value="${escapeHtml(selectedSubCat)}">
        <input type="hidden" class="maint-sub-cat-custom" value="${escapeHtml(selectedSubCat)}">
        <input type="hidden" class="maint-make" value="${escapeHtml(selectedMake)}">
        <input type="hidden" class="maint-attended-date" value="${escapeHtml(attendedDateVal)}">
        <textarea class="maint-desc" style="display: none;">${escapeHtml(desc)}</textarea>
        <textarea class="maint-action" style="display: none;">${escapeHtml(action)}</textarea>

        <div class="defect-item-main" onclick="openEditMaintRemarkModal(this.closest('.maint-entry-card'))" title="Click to edit remark">
            <div class="defect-item-badges">
                <span class="defect-badge-index">#${index}</span>
                <span class="defect-badge-coach">${escapeHtml(selectedCoach || 'Coach ?')}</span>
                <span class="defect-badge-cat">${escapeHtml(selectedMainCat || 'General')}${selectedSubCat ? ' > ' + escapeHtml(selectedSubCat) : ''}</span>
                ${selectedMake ? `<span class="defect-badge-make">Make: ${escapeHtml(selectedMake)}</span>` : ''}
                <span class="maint-status-chip ${isPending ? 'is-pending' : 'is-attended'}">${isPending ? '⚠️ PENDING' : '✓ ATTENDED'}</span>
                ${origTag}
            </div>
            <div class="item-mini-header">Defect Details:</div>
            <div class="defect-item-desc">${escapeHtml(desc || '(No description entered)')}</div>
            ${action ? `<div class="item-action-taken-box"><strong>✓ Action Taken:</strong> <span>${escapeHtml(action)}</span></div>` : ''}
        </div>
        <div class="defect-item-actions">
            <button type="button" class="defect-action-btn edit" onclick="openEditMaintRemarkModal(this.closest('.maint-entry-card'))" title="Edit remark">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
                <span>Edit</span>
            </button>
            <button type="button" class="defect-action-btn remove remove-btn" onclick="removeMaintRemarkItem(this.closest('.maint-entry-card'))" title="Remove remark">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        </div>
    `;

    container.appendChild(card);
    updateMaintCount();
    return card;
}
window.addMaintRemarkCard = addMaintRemarkCard;

// ---------------------------------------------------------------------------
// Section 2: Pending Defects from Previous Dates (Compact List View & Modal)
// ---------------------------------------------------------------------------
let loadedPendingRemarks = [];
let editingPendingIdx = null;

function renderPendingRemarks(pendingList = []) {
    const container = document.getElementById('maintPendingContainer');
    const countBadge = document.getElementById('maintPendingCountBadge');
    if (!container) return;

    loadedPendingRemarks = pendingList || [];
    if (countBadge) {
        countBadge.textContent = `${loadedPendingRemarks.length} pending`;
        if (loadedPendingRemarks.length > 0) {
            countBadge.style.background = 'rgba(245, 158, 11, 0.25)';
            countBadge.style.color = '#fbbf24';
        } else {
            countBadge.style.background = 'rgba(16, 185, 129, 0.2)';
            countBadge.style.color = '#34d399';
        }
    }

    if (loadedPendingRemarks.length === 0) {
        container.innerHTML = '<div class="pending-empty-box">✓ No pending defects for this rake from earlier dates.</div>';
        return;
    }

    container.innerHTML = '';
    const basicDateInput = document.getElementById('maintDateInput');
    const basicDate = basicDateInput ? basicDateInput.value.trim() : '';

    loadedPendingRemarks.forEach((item, idx) => {
        const card = document.createElement('div');
        const isAttended = (item.AttentionStatus === 'Attended');
        card.className = 'defect-list-item maint-pending-list-item maint-pending-card' + (isAttended ? ' status-attended' : '');
        card.id = `pendingCard_${idx}`;

        const rakeVal = document.getElementById('maintRakeSelect') ? document.getElementById('maintRakeSelect').value.trim() : '';
        const itemMake = item.Make || (rakeVal ? getRakeMake(rakeVal, item.MainCategory, item.SubCategory) : '') || '';

        card.innerHTML = `
            <input type="hidden" class="pending-coach-select maint-coach-select" value="${escapeHtml(item.CoachNo || '')}">
            <input type="hidden" class="pending-status-select maint-status-select" value="${isAttended ? 'Attended' : 'Pending'}">
            <input type="hidden" class="pending-main-cat maint-main-cat" value="${escapeHtml(item.MainCategory || '')}">
            <input type="hidden" class="pending-sub-cat maint-sub-cat" value="${escapeHtml(item.SubCategory || '')}">
            <input type="hidden" class="pending-sub-cat-custom maint-sub-cat-custom" value="${escapeHtml(item.SubCategory || '')}">
            <input type="hidden" class="pending-make maint-make" value="${escapeHtml(itemMake)}">
            <input type="hidden" class="pending-attended-date" id="pendingAttendedDate_${idx}" value="${isAttended ? escapeHtml(basicDate) : ''}">
            <textarea class="pending-desc-text" style="display: none;">${escapeHtml(item.DefectDescription || '')}</textarea>
            <textarea class="pending-attention-text" style="display: none;">${escapeHtml(item.AttentionGiven || '')}</textarea>

            <div class="defect-item-main" onclick="openEditPendingModal(${idx})" title="Click to resolve or edit defect">
                <div class="defect-item-badges">
                    <span class="defect-badge-index">#${idx + 1}</span>
                    <span class="defect-badge-coach">${escapeHtml(item.CoachNo || 'All Coach')}</span>
                    <span class="defect-badge-cat">${escapeHtml(item.MainCategory || 'General')}${item.SubCategory ? ' > ' + escapeHtml(item.SubCategory) : ''}</span>
                    ${itemMake ? `<span class="defect-badge-make">Make: ${escapeHtml(itemMake)}</span>` : ''}
                    <span class="pending-meta-tag ${isAttended ? 'attended' : ''}" id="pendingBadge_${idx}">
                        ${isAttended ? '✓ ATTENDED (Resolved Today)' : '⚠️ PENDING DEFECT'}
                    </span>
                    <span class="rm-badge-ref" style="background: rgba(245, 158, 11, 0.15); color: #fbbf24; border-color: rgba(245, 158, 11, 0.3);">📅 Logged: ${escapeHtml(item.OriginalDate || '')}${item.TrainNo ? ' (' + escapeHtml(item.TrainNo) + ')' : ''}</span>
                </div>
                <div class="item-mini-header">Defect Details:</div>
                <div class="defect-item-desc">${escapeHtml(item.DefectDescription || '(No description entered)')}</div>
                ${item.AttentionGiven ? `<div class="item-action-taken-box"><strong>✓ Action Taken Today:</strong> <span>${escapeHtml(item.AttentionGiven)}</span></div>` : ''}
            </div>
            <div class="defect-item-actions">
                <button type="button" class="defect-action-btn edit" onclick="openEditPendingModal(${idx})" title="Resolve or edit defect" style="background: rgba(245, 158, 11, 0.15); border-color: rgba(245, 158, 11, 0.3); color: #fbbf24;">
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                    <span>${isAttended ? 'Edit' : 'Resolve'}</span>
                </button>
            </div>
        `;

        container.appendChild(card);
    });
}
window.renderPendingRemarks = renderPendingRemarks;

function openEditPendingModal(idx) {
    editingPendingIdx = idx;
    const card = document.getElementById(`pendingCard_${idx}`);
    const orig = (loadedPendingRemarks && loadedPendingRemarks[idx]) || {};
    if (!card) return;

    const coach = card.querySelector('.pending-coach-select') ? card.querySelector('.pending-coach-select').value : (orig.CoachNo || '');
    const status = card.querySelector('.pending-status-select') ? card.querySelector('.pending-status-select').value : (orig.AttentionStatus || 'Pending');
    const mainCat = card.querySelector('.pending-main-cat') ? card.querySelector('.pending-main-cat').value : (orig.MainCategory || '');
    const subCat = card.querySelector('.pending-sub-cat') ? card.querySelector('.pending-sub-cat').value : (orig.SubCategory || '');
    const customSub = card.querySelector('.pending-sub-cat-custom') ? card.querySelector('.pending-sub-cat-custom').value : '';
    const desc = card.querySelector('.pending-desc-text') ? card.querySelector('.pending-desc-text').value : (orig.DefectDescription || '');
    const action = card.querySelector('.pending-attention-text') ? card.querySelector('.pending-attention-text').value : (orig.AttentionGiven || '');

    const modalTitle = document.getElementById('maintPendingModalTitle');
    if (modalTitle) modalTitle.textContent = `Pending Defect #${idx + 1}`;

    const origDateText = document.getElementById('maintPendingOrigDateText');
    if (origDateText) origDateText.textContent = orig.OriginalDate || 'Earlier Date';
    const origTrainText = document.getElementById('maintPendingOrigTrainText');
    if (origTrainText) origTrainText.textContent = orig.TrainNo ? `(${orig.TrainNo})` : '';

    const statusSel = document.getElementById('maintPendingStatusSelect');
    if (statusSel) statusSel.value = status;

    const basicDateInput = document.getElementById('maintDateInput');
    const basicDate = basicDateInput ? basicDateInput.value.trim() : '';

    const strip = document.getElementById('maintPendingAttendedStrip');
    const dateText = document.getElementById('maintPendingAttendedDateText');
    if (strip) {
        strip.style.display = (status === 'Attended') ? 'block' : 'none';
        if (dateText) dateText.textContent = basicDate;
    }

    const coachSel = document.getElementById('maintPendingCoachSelect');
    if (coachSel) coachSel.innerHTML = buildMaintCoachOptions(coach);

    const mainSel = document.getElementById('maintPendingMainCatSelect');
    const subSel = document.getElementById('maintPendingSubCatSelect');
    const customInput = document.getElementById('maintPendingSubCatCustom');

    if (mainSel) {
        mainSel.innerHTML = buildMaintMainCatOptions(mainCat);
        if (mainCat) mainSel.value = mainCat;
    }

    if (subSel) {
        const subList = cachedMaintenanceCategories[mainCat] || [];
        const isMatched = subList.some(s => s.toLowerCase() === (subCat || '').toLowerCase());
        const isCustom = (!isMatched && subCat) || subCat === 'Other' || subCat === 'Others';
        subSel.innerHTML = buildMaintSubCatOptions(mainCat, isCustom ? 'Other' : subCat);
        if (isCustom) {
            subSel.value = 'Other';
            if (customInput) {
                customInput.style.display = 'block';
                customInput.value = customSub || subCat;
            }
        } else {
            if (subCat) subSel.value = subCat;
            if (customInput) {
                customInput.style.display = 'none';
                customInput.value = '';
            }
        }
    }

    const descInput = document.getElementById('maintPendingDescInput');
    if (descInput) descInput.value = desc;

    const actionInput = document.getElementById('maintPendingActionInput');
    if (actionInput) actionInput.value = action;

    const rakeSelect = document.getElementById('maintRakeSelect');
    const rake = rakeSelect ? rakeSelect.value.trim() : '';
    const pendingMakeInput = document.getElementById('maintPendingMakeInput');
    const pendingMakeBadge = document.getElementById('maintPendingMakeBadge');
    const cardMake = card.querySelector('.pending-make') ? card.querySelector('.pending-make').value : '';
    const currentMake = cardMake || orig.Make || '';

    if (pendingMakeInput) {
        if (currentMake) {
            pendingMakeInput.value = currentMake;
            pendingMakeInput.dataset.manual = 'true';
            if (pendingMakeBadge) {
                pendingMakeBadge.style.display = 'inline-block';
                const matchedMake = getRakeMake(rake, mainCat, subCat);
                if (matchedMake && matchedMake.toLowerCase() === currentMake.toLowerCase()) {
                    pendingMakeBadge.textContent = 'Predefined: ' + currentMake;
                    pendingMakeBadge.style.background = 'rgba(56, 189, 248, 0.15)';
                    pendingMakeBadge.style.borderColor = 'rgba(56, 189, 248, 0.3)';
                    pendingMakeBadge.style.color = '#38bdf8';
                } else {
                    pendingMakeBadge.textContent = 'Custom: ' + currentMake;
                    pendingMakeBadge.style.background = 'rgba(16, 185, 129, 0.15)';
                    pendingMakeBadge.style.borderColor = 'rgba(16, 185, 129, 0.3)';
                    pendingMakeBadge.style.color = '#34d399';
                }
            }
        } else {
            pendingMakeInput.dataset.manual = 'false';
            autoPopulatePendingModalMake(true);
        }
    }

    const modal = document.getElementById('maintPendingModal');
    if (modal) modal.style.display = 'flex';

    pushNavState({ modal: 'maintPending' });
}
window.openEditPendingModal = openEditPendingModal;

function closeMaintPendingModal(fromBack = false) {
    const modal = document.getElementById('maintPendingModal');
    if (!modal) return;
    if (modal.style.display === 'none') return;
    modal.style.display = 'none';
    editingPendingIdx = null;
    const form = document.getElementById('maintPendingModalForm');
    if (form) form.reset();
    if (!fromBack) safelyPopModalHistory();
}
window.closeMaintPendingModal = closeMaintPendingModal;

function saveMaintPendingModal() {
    if (editingPendingIdx === null) return;
    const idx = editingPendingIdx;
    const card = document.getElementById(`pendingCard_${idx}`);
    if (!card) return;

    const statusSel = document.getElementById('maintPendingStatusSelect');
    const coachSel = document.getElementById('maintPendingCoachSelect');
    const mainSel = document.getElementById('maintPendingMainCatSelect');
    const subSel = document.getElementById('maintPendingSubCatSelect');
    const customInput = document.getElementById('maintPendingSubCatCustom');
    const descInput = document.getElementById('maintPendingDescInput');
    const actionInput = document.getElementById('maintPendingActionInput');

    const status = statusSel ? statusSel.value : 'Pending';
    const isAttended = (status === 'Attended');
    const coach = coachSel ? coachSel.value : '';
    const mainCat = mainSel ? mainSel.value : '';
    let subCat = subSel ? subSel.value : '';
    let customVal = '';
    if ((subCat === 'Other' || subCat === 'Others') && customInput && customInput.value.trim()) {
        customVal = customInput.value.trim();
        subCat = customVal;
    }
    const pMakeInput = document.getElementById('maintPendingMakeInput');
    const pMake = pMakeInput ? pMakeInput.value.trim() : '';
    const desc = descInput ? descInput.value.trim() : '';
    const action = actionInput ? actionInput.value.trim() : '';

    if (!desc) {
        Swal.fire({
            icon: 'warning',
            title: 'Description Required',
            text: 'Please enter defect details.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    const basicDateInput = document.getElementById('maintDateInput');
    const basicDate = basicDateInput ? basicDateInput.value.trim() : '';
    const attendedDateVal = isAttended ? basicDate : '';

    const coachHidden = card.querySelector('.pending-coach-select');
    const statusHidden = card.querySelector('.pending-status-select');
    const mainHidden = card.querySelector('.pending-main-cat');
    const subHidden = card.querySelector('.pending-sub-cat');
    const customHidden = card.querySelector('.pending-sub-cat-custom');
    const attendedHidden = card.querySelector('.pending-attended-date');
    const descArea = card.querySelector('.pending-desc-text');
    const actionArea = card.querySelector('.pending-attention-text');

    if (coachHidden) coachHidden.value = coach;
    if (statusHidden) statusHidden.value = status;
    if (mainHidden) mainHidden.value = mainCat;
    if (subHidden) subHidden.value = subCat;
    if (customHidden) customHidden.value = customVal;
    if (attendedHidden) attendedHidden.value = attendedDateVal;
    if (descArea) descArea.value = desc;
    if (actionArea) actionArea.value = action;

    if (isAttended) {
        card.classList.add('status-attended');
    } else {
        card.classList.remove('status-attended');
    }

    const coachBadge = card.querySelector('.defect-badge-coach');
    if (coachBadge) coachBadge.textContent = coach || 'All Coach';

    const catBadge = card.querySelector('.defect-badge-cat');
    if (catBadge) catBadge.textContent = `${mainCat || 'General'}${subCat ? ' > ' + subCat : ''}`;

    const badge = document.getElementById(`pendingBadge_${idx}`);
    if (badge) {
        badge.className = `pending-meta-tag ${isAttended ? 'attended' : ''}`;
        badge.textContent = isAttended ? '✓ ATTENDED (Resolved Today)' : '⚠️ PENDING DEFECT';
    }

    const editBtnSpan = card.querySelector('.defect-action-btn.edit span');
    if (editBtnSpan) editBtnSpan.textContent = isAttended ? 'Edit' : 'Resolve';

    const descDiv = card.querySelector('.defect-item-desc');
    if (descDiv) descDiv.textContent = desc;

    let actionBox = card.querySelector('.item-action-taken-box');
    if (action) {
        if (!actionBox) {
            actionBox = document.createElement('div');
            actionBox.className = 'item-action-taken-box';
            card.querySelector('.defect-item-main').appendChild(actionBox);
        }
        actionBox.innerHTML = `<strong>✓ Action Taken Today:</strong> <span>${escapeHtml(action)}</span>`;
    } else if (actionBox) {
        actionBox.remove();
    }

    let makeHidden = card.querySelector('.pending-make');
    if (!makeHidden) {
        makeHidden = document.createElement('input');
        makeHidden.type = 'hidden';
        makeHidden.className = 'pending-make maint-make';
        card.appendChild(makeHidden);
    }
    makeHidden.value = pMake;

    let makeBadge = card.querySelector('.defect-badge-make');
    if (pMake) {
        if (!makeBadge) {
            makeBadge = document.createElement('span');
            makeBadge.className = 'defect-badge-make';
            const catBadge = card.querySelector('.defect-badge-cat');
            if (catBadge && catBadge.parentNode) {
                catBadge.parentNode.insertBefore(makeBadge, catBadge.nextSibling);
            }
        }
        makeBadge.textContent = `Make: ${pMake}`;
        makeBadge.style.display = 'inline-flex';
    } else if (makeBadge) {
        makeBadge.remove();
    }

    if (loadedPendingRemarks[idx]) {
        loadedPendingRemarks[idx].AttentionStatus = status;
        loadedPendingRemarks[idx].CoachNo = coach;
        loadedPendingRemarks[idx].MainCategory = mainCat;
        loadedPendingRemarks[idx].SubCategory = subCat;
        loadedPendingRemarks[idx].Make = pMake;
        loadedPendingRemarks[idx].DefectDescription = desc;
        loadedPendingRemarks[idx].AttentionGiven = action;
    }

    const rakeSelect = document.getElementById('maintRakeSelect');
    const currentRake = rakeSelect ? rakeSelect.value.trim() : '';
    if (pMake && currentRake && mainCat && subCat && subCat !== 'Other') {
        if (!cachedRakeMakes[currentRake]) cachedRakeMakes[currentRake] = {};
        if (!cachedRakeMakes[currentRake][mainCat]) cachedRakeMakes[currentRake][mainCat] = {};
        if (!cachedRakeMakes[currentRake][mainCat][subCat]) {
            cachedRakeMakes[currentRake][mainCat][subCat] = pMake;
            try { localStorage.setItem('vb_rake_makes', JSON.stringify(cachedRakeMakes)); } catch (e) { }
        }
    }

    isMaintenanceRemarksSaved = false;
    closeMaintPendingModal(false);
}
window.saveMaintPendingModal = saveMaintPendingModal;

// Setup Maintenance Remark Modal Event Listeners
(function initMaintModalListeners() {
    const mainSel = document.getElementById('maintModalMainCatSelect');
    const subSel = document.getElementById('maintModalSubCatSelect');
    const customInput = document.getElementById('maintModalSubCatCustom');
    if (mainSel && subSel) {
        mainSel.addEventListener('change', () => {
            subSel.innerHTML = buildMaintSubCatOptions(mainSel.value, '');
            if (customInput) { customInput.style.display = 'none'; customInput.value = ''; }
            autoPopulateMaintModalMake(true);
        });
        subSel.addEventListener('change', () => {
            if (subSel.value === 'Other' && customInput) {
                customInput.style.display = 'block';
                customInput.focus();
            } else if (customInput) {
                customInput.style.display = 'none';
                customInput.value = '';
            }
            autoPopulateMaintModalMake(true);
        });
    }

    const modalMakeInput = document.getElementById('maintModalMakeInput');
    const modalMakeBadge = document.getElementById('maintModalMakeBadge');
    if (modalMakeInput) {
        modalMakeInput.addEventListener('input', () => {
            modalMakeInput.dataset.manual = 'true';
            if (modalMakeBadge) {
                if (modalMakeInput.value.trim()) {
                    modalMakeBadge.style.display = 'inline-block';
                    modalMakeBadge.textContent = 'Custom: ' + modalMakeInput.value.trim();
                    modalMakeBadge.style.background = 'rgba(16, 185, 129, 0.15)';
                    modalMakeBadge.style.borderColor = 'rgba(16, 185, 129, 0.3)';
                    modalMakeBadge.style.color = '#34d399';
                } else {
                    modalMakeBadge.style.display = 'inline-block';
                    modalMakeBadge.textContent = 'Enter Make';
                    modalMakeBadge.style.background = 'rgba(245, 158, 11, 0.15)';
                    modalMakeBadge.style.borderColor = 'rgba(245, 158, 11, 0.3)';
                    modalMakeBadge.style.color = '#fbbf24';
                }
            }
        });
    }

    const pMakeInput = document.getElementById('maintPendingMakeInput');
    const pMakeBadge = document.getElementById('maintPendingMakeBadge');
    if (pMakeInput) {
        pMakeInput.addEventListener('input', () => {
            pMakeInput.dataset.manual = 'true';
            if (pMakeBadge) {
                if (pMakeInput.value.trim()) {
                    pMakeBadge.style.display = 'inline-block';
                    pMakeBadge.textContent = 'Custom: ' + pMakeInput.value.trim();
                    pMakeBadge.style.background = 'rgba(16, 185, 129, 0.15)';
                    pMakeBadge.style.borderColor = 'rgba(16, 185, 129, 0.3)';
                    pMakeBadge.style.color = '#34d399';
                } else {
                    pMakeBadge.style.display = 'inline-block';
                    pMakeBadge.textContent = 'Enter Make';
                    pMakeBadge.style.background = 'rgba(245, 158, 11, 0.15)';
                    pMakeBadge.style.borderColor = 'rgba(245, 158, 11, 0.3)';
                    pMakeBadge.style.color = '#fbbf24';
                }
            }
        });
    }

    const pMainSel = document.getElementById('maintPendingMainCatSelect');
    const pSubSel = document.getElementById('maintPendingSubCatSelect');
    const pCustomInput = document.getElementById('maintPendingSubCatCustom');
    const pStatusSel = document.getElementById('maintPendingStatusSelect');
    const pStrip = document.getElementById('maintPendingAttendedStrip');
    const pDateText = document.getElementById('maintPendingAttendedDateText');

    if (pMainSel && pSubSel) {
        pMainSel.addEventListener('change', () => {
            pSubSel.innerHTML = buildMaintSubCatOptions(pMainSel.value, '');
            if (pCustomInput) { pCustomInput.style.display = 'none'; pCustomInput.value = ''; }
            autoPopulatePendingModalMake(true);
        });
        pSubSel.addEventListener('change', () => {
            if (pSubSel.value === 'Other' && pCustomInput) {
                pCustomInput.style.display = 'block';
                pCustomInput.focus();
            } else if (pCustomInput) {
                pCustomInput.style.display = 'none';
                pCustomInput.value = '';
            }
            autoPopulatePendingModalMake(true);
        });
    }

    if (pStatusSel) {
        pStatusSel.addEventListener('change', () => {
            const basicDateInput = document.getElementById('maintDateInput');
            const basicDate = basicDateInput ? basicDateInput.value.trim() : '';
            if (pStatusSel.value === 'Attended') {
                if (pStrip) pStrip.style.display = 'block';
                if (pDateText) pDateText.textContent = basicDate;
            } else {
                if (pStrip) pStrip.style.display = 'none';
            }
        });
    }
})();

async function loadMaintenanceRemarks() {
    if (!currentPassword) {
        handleSessionExpired();
        return;
    }

    const date = document.getElementById('maintDateInput').value.trim();
    const rake = document.getElementById('maintRakeSelect').value.trim();
    const train = getMaintTrainValue();

    if (!date || !rake) {
        Swal.fire({
            icon: 'warning',
            title: 'Missing Date or Rake',
            text: 'Please select both Date and Rake Number before loading.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    const btn = document.getElementById('maintLoadBtn');
    const btnText = btn.querySelector('span');
    const spinner = btn.querySelector('.spinner');
    const statusEl = document.getElementById('maintLoadStatus');

    btn.disabled = true;
    btnText.textContent = 'Loading...';
    spinner.classList.remove('hidden');
    statusEl.textContent = 'Checking for existing and pending maintenance records...';
    statusEl.style.color = '#38bdf8';
    isMaintenanceRemarksSaved = false;

    try {
        const targetUrl = ARRIVAL_REPORT_WEB_APP_URL || OLD_WEB_APP_URL;
        const url = `${targetUrl}?action=get_maintenance_remarks&password=${encodeURIComponent(currentPassword)}&date=${encodeURIComponent(date)}&rake=${encodeURIComponent(rake)}&train=${encodeURIComponent(train)}`;
        const response = await fetch(url);
        const result = await response.json();

        if (result.status === 'unauthorized') {
            handleSessionExpired();
            return;
        }

        const container = document.getElementById('maintEntriesContainer');
        container.innerHTML = '';

        function parseMaintDateToTs(dStr) {
            if (!dStr) return null;
            const parts = String(dStr).trim().split(/[-/]/);
            if (parts.length === 3) {
                let d = parseInt(parts[0], 10);
                let m = parseInt(parts[1], 10);
                let y = parseInt(parts[2], 10);
                if (d > 1000) { const temp = d; d = y; y = temp; }
                return new Date(Date.UTC(y, m - 1, d)).getTime();
            }
            const p = new Date(dStr).getTime();
            return isNaN(p) ? null : p;
        }

        const selectedDateTs = parseMaintDateToTs(date);
        const filteredPending = (result.pendingRemarks || []).filter(item => {
            const origTs = parseMaintDateToTs(item.OriginalDate);
            if (selectedDateTs !== null && origTs !== null) {
                return origTs < selectedDateTs; // Strictly earlier dates only!
            }
            return false;
        });

        // Render Section 2: Pending defects (strictly from earlier dates)
        renderPendingRemarks(filteredPending);

        // Render Section 1: Non-pending remarks saved for this date
        if (result.status === 'success' && result.found) {
            if (result.basic) {
                if (result.basic.SseName) document.getElementById('maintSseInput').value = result.basic.SseName;
                if (result.basic.TrainNo) {
                    setMaintTrainValue(result.basic.TrainNo);
                }
            }

            if (result.remarks && result.remarks.length > 0) {
                loadedMaintHadSheetRows = true;
                result.remarks.forEach(r => {
                    if (!r.Make) r.Make = getRakeMake(rake, r.MainCategory, r.SubCategory);
                    addMaintRemarkCard(r);
                });
                statusEl.textContent = `Loaded ${result.remarks.length} remark(s) for ${rake} on ${date}. (${filteredPending.length} pending from earlier dates)`;
                statusEl.style.color = '#10b981';
            } else {
                loadedMaintHadSheetRows = false;
                updateMaintCount();
                statusEl.textContent = `No defects reported for ${date}. (${filteredPending.length} pending from earlier dates)`;
                statusEl.style.color = '#10b981';
            }
            isMaintenanceRemarksSaved = true;
        } else {
            loadedMaintHadSheetRows = false;
            updateMaintCount();
            const pendingCount = filteredPending.length;
            statusEl.textContent = pendingCount > 0
                ? `Found ${pendingCount} pending defect(s) from earlier dates for ${rake}. Click "+ Add New Defect" to add a new remark.`
                : `No existing records for ${rake} on ${date}. Click "+ Add New Defect" to add a remark.`;
            statusEl.style.color = 'var(--text-muted)';
            isMaintenanceRemarksSaved = true;
        }

        document.getElementById('maintEntriesWrapper').style.display = 'block';

    } catch (err) {
        isMaintenanceRemarksSaved = false;
        statusEl.textContent = 'Error loading from Google Sheets: ' + (err.message || 'Network error');
        statusEl.style.color = '#f87171';
    } finally {
        btn.disabled = false;
        btnText.textContent = '🔍 Load Remarks';
        spinner.classList.add('hidden');
    }
}
window.loadMaintenanceRemarks = loadMaintenanceRemarks;

async function saveMaintenanceRemarks() {
    if (!currentPassword) {
        handleSessionExpired();
        return;
    }

    const date = document.getElementById('maintDateInput').value.trim();
    const rake = document.getElementById('maintRakeSelect').value.trim();
    const train = getMaintTrainValue();
    const sse = document.getElementById('maintSseInput').value.trim();

    if (!date || !rake || !train || !sse) {
        Swal.fire({
            icon: 'warning',
            title: 'Incomplete Basic Details',
            text: 'Please fill in Date, Rake No, Train No, and SSE Name.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    const container = document.getElementById('maintEntriesContainer');
    const cards = container.querySelectorAll('.maint-entry-card');
    const remarks = [];
    const pendingUpdates = [];

    let hasInvalid = false;
    cards.forEach(card => {
        const coach = card.querySelector('.maint-coach-select').value;
        const mainCat = card.querySelector('.maint-main-cat').value;
        const subCatSelect = card.querySelector('.maint-sub-cat');
        const customInput = card.querySelector('.maint-sub-cat-custom');
        const statusSelect = card.querySelector('.maint-status-select');
        const attentionStatus = statusSelect ? statusSelect.value : 'Attended';
        const attendedInput = card.querySelector('.maint-attended-date');
        const attendedDateVal = (attentionStatus === 'Pending') ? '' : date;

        let subCat = subCatSelect.value;
        if (subCat === 'Other' && customInput) {
            subCat = customInput.value.trim() || 'Other';
        }
        const desc = card.querySelector('.maint-desc').value.trim();
        const action = card.querySelector('.maint-action').value.trim();
        const makeHidden = card.querySelector('.maint-make');
        const make = makeHidden ? makeHidden.value.trim() : (getRakeMake(rake, mainCat, subCat) || '');

        if (coach || mainCat || desc || action) {
            if (!coach || !mainCat || !subCat || !desc) {
                hasInvalid = true;
            }
            remarks.push({
                CoachNo: coach,
                MainCategory: mainCat,
                SubCategory: subCat,
                Make: make,
                DefectDescription: desc,
                AttentionGiven: action,
                AttentionStatus: attentionStatus,
                AttendedDate: attendedDateVal,
                DefectId: card.dataset.defectId || '',
                OrigRowNumber: card.dataset.origRow ? parseInt(card.dataset.origRow) : null,
                OriginalDate: card.dataset.origDate || ''
            });

            // If this card was previously shifted from an earlier pending defect, mark original row as Attended
            if (card.dataset.origRow) {
                pendingUpdates.push({
                    RowNumber: parseInt(card.dataset.origRow),
                    DefectId: card.dataset.defectId || '',
                    CoachNo: coach,
                    MainCategory: mainCat,
                    SubCategory: subCat,
                    Make: make,
                    DefectDescription: desc,
                    AttentionGiven: action + ' (Attended on ' + date + ' by ' + sse + ')',
                    AttentionStatus: 'Attended',
                    AttendedDate: date
                });
            }
        }
    });

    if (hasInvalid) {
        Swal.fire({
            icon: 'warning',
            title: 'Incomplete Defect Entries',
            text: 'Please make sure all entered remarks have Coach, Main Category, Sub Category, and Defect Description filled in.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    // Process Section 2: Pending defects cards
    const pendingCards = document.querySelectorAll('#maintPendingContainer .maint-pending-card');
    const newlyAttendedFromPending = [];
    const remainingPendingItems = [];

    pendingCards.forEach((pCard, idx) => {
        const orig = loadedPendingRemarks[idx];
        if (!orig) return;
        const coachSel = pCard.querySelector('.pending-coach-select');
        const mainSel = pCard.querySelector('.pending-main-cat');
        const subSel = pCard.querySelector('.pending-sub-cat');
        const customSub = pCard.querySelector('.pending-sub-cat-custom');
        const descText = pCard.querySelector('.pending-desc-text');
        const pStatusSelect = pCard.querySelector('.pending-status-select');
        const pAttentionText = pCard.querySelector('.pending-attention-text');
        const pMakeHidden = pCard.querySelector('.pending-make') || pCard.querySelector('.maint-make');

        let subVal = subSel ? subSel.value : orig.SubCategory;
        if (subVal === 'Other' && customSub && customSub.value.trim()) {
            subVal = customSub.value.trim();
        }

        const newStatus = pStatusSelect ? pStatusSelect.value : 'Pending';
        const coachVal = coachSel ? coachSel.value : orig.CoachNo;
        const mainVal = mainSel ? mainSel.value : orig.MainCategory;
        const descVal = descText ? descText.value.trim() : orig.DefectDescription;
        const attentionGivenVal = pAttentionText ? pAttentionText.value.trim() : (orig.AttentionGiven || '');
        const pMake = (pMakeHidden ? pMakeHidden.value.trim() : '') || orig.Make || getRakeMake(rake, mainVal, subVal) || '';

        if (newStatus === 'Attended') {
            // Marked Attended! Will be recorded in Section 1 for today and updated in Google Sheets
            const attendedItem = {
                CoachNo: coachVal,
                MainCategory: mainVal,
                SubCategory: subVal,
                Make: pMake,
                DefectDescription: descVal,
                AttentionGiven: attentionGivenVal,
                AttentionStatus: 'Attended',
                AttendedDate: date,
                DefectId: orig.DefectId || '',
                OrigRowNumber: orig.RowNumber,
                OriginalDate: orig.OriginalDate
            };
            remarks.push(attendedItem);
            newlyAttendedFromPending.push(attendedItem);

            pendingUpdates.push({
                RowNumber: orig.RowNumber,
                DefectId: orig.DefectId,
                CoachNo: coachVal,
                MainCategory: mainVal,
                SubCategory: subVal,
                Make: pMake,
                DefectDescription: descVal,
                AttentionGiven: attentionGivenVal + ' (Attended on ' + date + ' by ' + sse + ')',
                AttentionStatus: 'Attended',
                AttendedDate: date
            });
        } else {
            // Remains Pending
            remainingPendingItems.push({
                ...orig,
                CoachNo: coachVal,
                MainCategory: mainVal,
                SubCategory: subVal,
                Make: pMake,
                DefectDescription: descVal,
                AttentionGiven: attentionGivenVal,
                AttentionStatus: 'Pending',
                AttendedDate: ''
            });

            pendingUpdates.push({
                RowNumber: orig.RowNumber,
                DefectId: orig.DefectId,
                CoachNo: coachVal,
                MainCategory: mainVal,
                SubCategory: subVal,
                Make: pMake,
                DefectDescription: descVal,
                AttentionGiven: attentionGivenVal,
                AttentionStatus: 'Pending',
                AttendedDate: ''
            });
        }
    });

    const btn = document.getElementById('maintSubmitBtn');
    const btnText = btn.querySelector('span');
    const spinner = btn.querySelector('.spinner');
    const statusEl = document.getElementById('maintSaveStatus');

    const nonNilRemarks = remarks.filter(r => {
        const c = String(r.CoachNo || '').trim().toLowerCase();
        const d = String(r.DefectDescription || '').trim().toLowerCase();
        const mc = String(r.MainCategory || '').trim();
        const sc = String(r.SubCategory || '').trim();
        if (c === 'nil' || c === 'none' || c === '-') return false;
        if (!mc && !sc && (!d || d === 'nil' || d === 'no maintenance remarks reported')) return false;
        return true;
    });

    // If Maintenance Remarks are NIL (0 remarks) and no pending updates and nothing saved to clear
    if (nonNilRemarks.length === 0 && pendingUpdates.length === 0 && !loadedMaintHadSheetRows) {
        isMaintenanceRemarksSaved = true;
        statusEl.textContent = '✓ Maintenance remarks are NIL — no entry made in Google Sheet.';
        statusEl.style.color = '#10b981';

        Swal.fire({
            icon: 'info',
            title: 'No Sheet Entry Needed',
            html: `<p style="margin: 0.3rem 0;">Maintenance remarks are <strong>NIL</strong> for <strong>${date}</strong>, so no entry was added to Google Sheet.</p>`,
            showCancelButton: true,
            confirmButtonText: '📄 Generate PDF & Share',
            cancelButtonText: 'Done',
            confirmButtonColor: '#14b8a6',
            cancelButtonColor: 'rgba(255, 255, 255, 0.15)',
            background: 'var(--surface)',
            color: 'var(--text-main)'
        }).then((choice) => {
            if (choice.isConfirmed) {
                generateMaintenanceRemarksPdf();
            }
        });
        return;
    }

    btn.disabled = true;
    btnText.textContent = 'Saving to Google Sheets...';
    spinner.classList.remove('hidden');
    statusEl.textContent = 'Saving remarks and pending updates to Google Sheets...';
    statusEl.style.color = '#38bdf8';

    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    const payload = {
        action: 'save_maintenance_remarks',
        password: currentPassword,
        basic: {
            Date: date,
            RakeNo: rake,
            TrainNo: train,
            SseName: sse,
            Timestamp: timestamp
        },
        remarks: nonNilRemarks,
        pendingUpdates: pendingUpdates
    };

    try {
        const targetUrl = ARRIVAL_REPORT_WEB_APP_URL || OLD_WEB_APP_URL;
        const response = await fetch(targetUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify(payload)
        });
        const result = await response.json();

        if (result.status === 'unauthorized') {
            handleSessionExpired();
            return;
        }

        if (result.status === 'success') {
            isMaintenanceRemarksSaved = true;
            loadedMaintHadSheetRows = nonNilRemarks.length > 0;
            // ONLY AFTER SAVE: shift attended pending defect cards into Section 1 on screen
            if (newlyAttendedFromPending.length > 0) {
                newlyAttendedFromPending.forEach(item => {
                    addMaintRemarkCard(item);
                });
                loadedPendingRemarks = remainingPendingItems;
                renderPendingRemarks(loadedPendingRemarks);
            }

            if (nonNilRemarks.length > 0) {
                statusEl.textContent = `✓ Successfully saved ${nonNilRemarks.length} remark(s) & updated pending defects!`;
            } else {
                statusEl.textContent = `✓ Maintenance remarks are NIL — no NIL entry added to Google Sheet${pendingUpdates.length > 0 ? ` (${pendingUpdates.length} pending defect(s) updated)` : ''}.`;
            }
            statusEl.style.color = '#10b981';

            Swal.fire({
                icon: 'success',
                title: 'Saved Successfully',
                html: `
                    <p style="margin: 0.3rem 0;">${nonNilRemarks.length > 0 ? `${nonNilRemarks.length} remark(s) saved for <strong>${date}</strong>.` : `No NIL remark entry added to Google Sheet for <strong>${date}</strong>.`}</p>
                    ${newlyAttendedFromPending.length > 0 ? `<p style="margin: 0.3rem 0; color: #34d399;">✓ ${newlyAttendedFromPending.length} resolved defect(s) shifted to Section 1.</p>` : ''}
                `,
                showCancelButton: true,
                confirmButtonText: '📄 Generate PDF & Share',
                cancelButtonText: 'Done',
                confirmButtonColor: '#14b8a6',
                cancelButtonColor: 'rgba(255, 255, 255, 0.15)',
                background: 'var(--surface)',
                color: 'var(--text-main)'
            }).then((choice) => {
                if (choice.isConfirmed) {
                    generateMaintenanceRemarksPdf();
                }
            });
        } else {
            throw new Error(result.message || 'Unknown save error');
        }
    } catch (err) {
        statusEl.textContent = 'Error saving to Google Sheets: ' + (err.message || 'Network error');
        statusEl.style.color = '#f87171';
        Swal.fire({
            icon: 'error',
            title: 'Save Failed',
            text: err.message || 'Failed to sync to Google Sheets.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
    } finally {
        btn.disabled = false;
        btnText.textContent = '💾 Save Maintenance Remarks';
        spinner.classList.add('hidden');
    }
}
window.saveMaintenanceRemarks = saveMaintenanceRemarks;

// Initialize Maintenance Categories
fetchMaintenanceCategories();

// ============================================================================
// RAIL MADAD FEEDBACK REPORT
// ============================================================================

let loadedRmReportComplaints = [];
let rmReportEditorCards = [];
let isRmLoadedFromSheet = false;
let isRmSavedToSheet = false;

function openRailMadadReport() {
    pushNavState({ screen: 'railMadadReport' });
    hideAllScreens();
    document.body.classList.add('arrival-report-active');

    populateRmReportDropdowns();

    const screen = document.getElementById('railMadadReportScreen');
    if (screen) screen.style.display = 'flex';

    const wrapper = document.getElementById('rmReportContentWrapper');
    if (wrapper) wrapper.style.display = 'none';

    const editorSec = document.getElementById('rmReportEditorSection');
    if (editorSec) editorSec.style.display = 'none';

    const status = document.getElementById('rmReportLoadStatus');
    if (status) {
        status.textContent = '';
        status.className = 'load-status';
    }

    loadedRmReportComplaints = [];
    rmReportEditorCards = [];
    isRmLoadedFromSheet = false;
    isRmSavedToSheet = false;
    savedRmEditorStateHash = '';

    // Keep date and form fields empty so user can select
    if (typeof rmReportDatePicker !== 'undefined' && rmReportDatePicker && typeof rmReportDatePicker.clear === 'function') {
        rmReportDatePicker.clear();
    }
    const dateInput = document.getElementById('rmReportDateInput');
    if (dateInput) dateInput.value = '';

    const staffInput = document.getElementById('rmReportStaffInput');
    if (staffInput) staffInput.value = '';
    const staffBadge = document.getElementById('rmReportStaffResultBadge');
    if (staffBadge) staffBadge.style.display = 'none';
    const staffInfoBox = document.getElementById('rmEditorStaffInfoBox');
    if (staffInfoBox) staffInfoBox.style.display = 'none';
    const editorSup = document.getElementById('rmEditorSupervisorInput');
    if (editorSup) editorSup.value = '';

    savedRmEditorStateHash = '';

    window.scrollTo(0, 0);

    if (typeof updateRmCacheStatusUI === 'function') {
        updateRmCacheStatusUI();
    }
}
window.openRailMadadReport = openRailMadadReport;

function populateRmReportDropdowns() {
    const rakeSelect = document.getElementById('rmReportRakeSelect');
    const trainSelect = document.getElementById('rmReportTrainSelect');

    const rakes = (cachedDropdownData.rakeNos && cachedDropdownData.rakeNos.length > 0)
        ? cachedDropdownData.rakeNos
        : DEFAULT_DROPDOWN_DATA.rakeNos;

    if (rakeSelect) {
        let html = '<option value="">-- Select Rake --</option>';
        rakes.forEach(r => {
            html += `<option value="${r}">${r}</option>`;
        });
        rakeSelect.innerHTML = html;
        rakeSelect.value = '';
    }

    if (trainSelect) {
        const trains = (cachedDropdownData.trainNos && cachedDropdownData.trainNos.length > 0)
            ? cachedDropdownData.trainNos
            : DEFAULT_DROPDOWN_DATA.trainNos;

        let html = '<option value="">-- Select Train --</option>';
        trains.forEach(t => {
            html += `<option value="${t}">${t}</option>`;
        });
        html += '<option value="Other">Other (Enter Train No)</option>';
        trainSelect.innerHTML = html;
        trainSelect.value = '';
    }

    const otherGroup = document.getElementById('rmReportOtherTrainGroup');
    if (otherGroup) otherGroup.style.display = 'none';

    handleRmReportRakeChange();
}

function handleRmReportRakeChange() {
    const rakeSelect = document.getElementById('rmReportRakeSelect');
    const trainSelect = document.getElementById('rmReportTrainSelect');
    const selectedRake = rakeSelect ? rakeSelect.value : '';

    const defaultTrains = {
        "IC2021": "20661/2",
        "IC2008": "26651/2",
        "IC2015": "26651/2"
    };

    if (trainSelect) {
        if (selectedRake && defaultTrains[selectedRake]) {
            trainSelect.value = defaultTrains[selectedRake];
            const otherGroup = document.getElementById('rmReportOtherTrainGroup');
            if (otherGroup) otherGroup.style.display = 'none';
        } else if (!selectedRake) {
            trainSelect.value = '';
        }
    }

    const wrapper = document.getElementById('rmReportContentWrapper');
    if (wrapper) wrapper.style.display = 'none';
    const status = document.getElementById('rmReportLoadStatus');
    if (status) status.textContent = '';

    if (typeof updateRmCacheStatusUI === 'function') {
        updateRmCacheStatusUI();
    }
}
window.handleRmReportRakeChange = handleRmReportRakeChange;

function handleRmReportTrainChange() {
    const trainSelect = document.getElementById('rmReportTrainSelect');
    const otherGroup = document.getElementById('rmReportOtherTrainGroup');
    const otherInput = document.getElementById('rmReportOtherTrainInput');
    if (!trainSelect || !otherGroup) return;

    if (trainSelect.value === 'Other') {
        otherGroup.style.display = 'block';
        if (otherInput) otherInput.focus();
    } else {
        otherGroup.style.display = 'none';
    }

    const wrapper = document.getElementById('rmReportContentWrapper');
    if (wrapper) wrapper.style.display = 'none';
}
window.handleRmReportTrainChange = handleRmReportTrainChange;

function getRmReportTrainValue() {
    const trainSelect = document.getElementById('rmReportTrainSelect');
    if (trainSelect && trainSelect.value === 'Other') {
        const otherInput = document.getElementById('rmReportOtherTrainInput');
        return otherInput ? otherInput.value.trim() : '';
    }
    return trainSelect ? trainSelect.value.trim() : '';
}

async function loadRailMadadReportComplaints() {
    if (!currentPassword) {
        handleSessionExpired();
        return;
    }

    const date = document.getElementById('rmReportDateInput') ? document.getElementById('rmReportDateInput').value.trim() : '';
    const rake = document.getElementById('rmReportRakeSelect') ? document.getElementById('rmReportRakeSelect').value.trim() : '';
    const train = getRmReportTrainValue();
    const statusEl = document.getElementById('rmReportLoadStatus');
    const btn = document.getElementById('rmReportLoadBtn');
    const btnText = btn.querySelector('span');
    const spinner = btn.querySelector('.spinner');

    if (!date) {
        Swal.fire({
            icon: 'warning',
            title: 'Date Required',
            text: 'Please select a Date before loading complaints.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    btn.disabled = true;
    btnText.textContent = 'Loading...';
    spinner.classList.remove('hidden');
    statusEl.textContent = 'Searching Rail Madad complaints in Google Sheets...';
    statusEl.style.color = '#38bdf8';

    try {
        const targetUrl = ARRIVAL_REPORT_WEB_APP_URL || (rake ? getWebAppUrl(rake) : getWebAppUrl());
        const url = `${targetUrl}?action=get_arrival_report&password=${encodeURIComponent(currentPassword)}&date=${encodeURIComponent(date)}&rake=${encodeURIComponent(rake)}&train=${encodeURIComponent(train)}`;
        const response = await fetch(url);
        const result = await response.json();

        if (result.status === 'unauthorized') {
            handleSessionExpired();
            return;
        }

        const staffName = (result.basic && result.basic.DataEnteredBy) ? String(result.basic.DataEnteredBy).trim() : '';
        const staffInput = document.getElementById('rmReportStaffInput');
        if (staffInput) {
            staffInput.value = staffName;
        }

        const staffResultBadge = document.getElementById('rmReportStaffResultBadge');
        const staffResultName = document.getElementById('rmReportStaffResultName');
        if (staffResultBadge && staffResultName) {
            if (staffName) {
                staffResultName.textContent = staffName;
                staffResultBadge.style.display = 'flex';
            } else {
                staffResultName.textContent = 'Not specified in Google Sheet';
                staffResultBadge.style.display = 'flex';
            }
        }

        const staffInfoBox = document.getElementById('rmEditorStaffInfoBox');
        const staffNameDisplay = document.getElementById('rmEditorStaffNameDisplay');
        if (staffInfoBox && staffNameDisplay) {
            staffNameDisplay.textContent = staffName || '(Not specified)';
            staffInfoBox.style.display = 'flex';
        }

        const rawComplaints = (result.status === 'success' && result.railMadad) ? result.railMadad : [];
        const seenRefs = new Set();
        const uniqueComplaints = [];
        rawComplaints.forEach(c => {
            if (!c) return;
            const ref = String(c.RMReferenceNo || '').trim().replace(/\.0$/, '').replace(/\s+/g, '').toLowerCase();
            if (ref) {
                if (seenRefs.has(ref)) return;
                seenRefs.add(ref);
            }
            uniqueComplaints.push(c);
        });
        loadedRmReportComplaints = uniqueComplaints.filter(c => c && (c.RMReferenceNo || c.ComplaintDescription || c.CoachNo));
        if (loadedRmReportComplaints.length > 0) {
            isRmLoadedFromSheet = true;
            isRmSavedToSheet = true;
        } else {
            isRmLoadedFromSheet = false;
            isRmSavedToSheet = false;
        }

        renderRmReportSummaryList();

        const countBadge = document.getElementById('rmReportCountBadge');
        if (countBadge) {
            countBadge.textContent = `${loadedRmReportComplaints.length} complaint${loadedRmReportComplaints.length === 1 ? '' : 's'}`;
        }

        const wrapper = document.getElementById('rmReportContentWrapper');
        if (wrapper) wrapper.style.display = 'block';

        const editorSec = document.getElementById('rmReportEditorSection');
        if (editorSec) editorSec.style.display = 'none';

        const rakeDisplay = rake || (result.basic && result.basic.RakeNo ? result.basic.RakeNo : '');
        if (loadedRmReportComplaints.length > 0) {
            statusEl.textContent = `Found ${loadedRmReportComplaints.length} Rail Madad complaint(s)${rakeDisplay ? ' for ' + rakeDisplay : ''} on ${date}. Click "Generate Feedback Report" to proceed.`;
            statusEl.style.color = '#10b981';
        } else {
            statusEl.textContent = `No Rail Madad complaints found${rakeDisplay ? ' for ' + rakeDisplay : ''} on ${date}. Click "Generate Feedback Report" to create a manual report.`;
            statusEl.style.color = 'var(--text-muted)';
        }

        if (typeof updateRmCacheStatusUI === 'function') {
            updateRmCacheStatusUI();
        }

        setTimeout(() => {
            if (wrapper) wrapper.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 150);

    } catch (err) {
        statusEl.textContent = 'Error loading from Google Sheets: ' + (err.message || 'Network error');
        statusEl.style.color = '#f87171';
    } finally {
        btn.disabled = false;
        btnText.textContent = '🔍 Load Rail Madad Complaints';
        spinner.classList.add('hidden');
    }
}
window.loadRailMadadReportComplaints = loadRailMadadReportComplaints;

function renderRmReportSummaryList() {
    const container = document.getElementById('rmReportComplaintsList');
    if (!container) return;
    container.innerHTML = '';

    if (loadedRmReportComplaints.length === 0) {
        container.innerHTML = `
            <div class="defects-empty-placeholder" style="padding: 1.5rem; text-align: center; color: var(--text-muted); font-size: 0.9rem;">
                No Rail Madad complaints recorded for this Date and Rake in Google Sheets.<br>
                You can still click <strong>"Generate Feedback Report"</strong> below to enter complaints manually.
            </div>
        `;
        return;
    }

    loadedRmReportComplaints.forEach((c, idx) => {
        const card = document.createElement('div');
        card.className = 'defect-list-item rm-list-item';
        card.innerHTML = `
            <div class="defect-item-main" style="cursor: default;">
                <div class="defect-item-badges">
                    <span class="defect-badge-index">#${idx + 1}</span>
                    <span class="defect-badge-coach">${escapeHtml(c.CoachNo || 'Coach ?')}</span>
                    ${c.SeatNo ? `<span class="defect-badge-index" style="background: rgba(56, 189, 248, 0.2); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.4);">Seat: ${escapeHtml(c.SeatNo)}</span>` : ''}
                    ${c.RMReferenceNo ? `<span class="rm-badge-ref">RM: ${escapeHtml(c.RMReferenceNo)}</span>` : ''}
                    <span class="defect-badge-cat">${escapeHtml(c.MainCategory || 'Complaint')}${c.SubCategory ? ' > ' + escapeHtml(c.SubCategory) : ''}</span>
                </div>
                <div class="item-mini-header">Complaint Description:</div>
                <div class="defect-item-desc">${escapeHtml(c.ComplaintDescription || '(No description)')}</div>
                ${c.ActionTaken ? `<div class="item-action-taken-box"><strong>✓ Action Taken Enroute:</strong> <span>${escapeHtml(c.ActionTaken)}</span></div>` : ''}
            </div>
        `;
        container.appendChild(card);
    });
}

async function openRmReportEditor() {
    if (loadedRmReportComplaints.length > 0) {
        rmReportEditorCards = loadedRmReportComplaints.map(c => ({
            CoachNo: c.CoachNo || '',
            SeatNo: c.SeatNo || '',
            RMReferenceNo: c.RMReferenceNo || '',
            MainCategory: c.MainCategory || '',
            SubCategory: c.SubCategory || '',
            ComplaintDescription: c.ComplaintDescription || '',
            ActionTaken: c.ActionTaken || '',
            DepotAttention: c.PitlineAttention || '',
            PitlineAttention: c.PitlineAttention || '',
            passengerFeedbackPhotos: [],
            attentionPhotos: [],
            supportingPhotos: [],
            photos: []
        }));
    } else {
        rmReportEditorCards = [{
            CoachNo: '',
            SeatNo: '',
            RMReferenceNo: '',
            MainCategory: 'Coach Maintenance',
            SubCategory: '',
            ComplaintDescription: '',
            ActionTaken: '',
            DepotAttention: '',
            PitlineAttention: '',
            passengerFeedbackPhotos: [],
            attentionPhotos: [],
            supportingPhotos: [],
            photos: []
        }];
    }

    // Restore cached photos and data from local device storage
    if (typeof restoreRmPhotosFromLocalCache === 'function') {
        try {
            await restoreRmPhotosFromLocalCache();
        } catch (e) {
            console.warn('Could not restore RM photo cache:', e);
        }
    }

    renderRmReportEditorCards();
    if (typeof updateRmCacheStatusUI === 'function') {
        updateRmCacheStatusUI();
    }
    if (isRmLoadedFromSheet && loadedRmReportComplaints.length > 0) {
        savedRmEditorStateHash = getRmEditorStateHash();
        isRmSavedToSheet = true;
    } else {
        savedRmEditorStateHash = '';
        isRmSavedToSheet = false;
    }

    const editorSec = document.getElementById('rmReportEditorSection');
    if (editorSec) {
        editorSec.style.display = 'block';
        setTimeout(() => {
            editorSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 150);
    }
}
window.openRmReportEditor = openRmReportEditor;

function updateRmCardCategory(idx, val) {
    if (!rmReportEditorCards[idx]) return;
    const parts = String(val || '').split('>').map(p => p.trim());
    rmReportEditorCards[idx].MainCategory = parts[0] || '';
    rmReportEditorCards[idx].SubCategory = parts.slice(1).join(' > ') || '';
}
window.updateRmCardCategory = updateRmCardCategory;

function updateRmDepotAttention(idx, text) {
    if (rmReportEditorCards[idx]) {
        rmReportEditorCards[idx].DepotAttention = text;
        rmReportEditorCards[idx].PitlineAttention = text;
        if (typeof saveRmPhotosToLocalCache === 'function') {
            saveRmPhotosToLocalCache();
        }
    }
}
window.updateRmDepotAttention = updateRmDepotAttention;

function updateRmPitlineAttention(idx, text) {
    updateRmDepotAttention(idx, text);
}
window.updateRmPitlineAttention = updateRmPitlineAttention;

function isCustomSubCat(val) {
    if (!val) return false;
    const list = (cachedDropdownData.subCategories && cachedDropdownData.subCategories.length > 0)
        ? cachedDropdownData.subCategories
        : DEFAULT_DROPDOWN_DATA.subCategories;
    const cleanList = list.map(s => s.replace(/:$/, '').trim().toLowerCase());
    return !cleanList.includes(val.trim().toLowerCase()) && val !== 'Other' && val !== 'Others:';
}

function handleRmEditorSubCatChange(idx, val) {
    if (!rmReportEditorCards[idx]) return;
    const customInp = document.getElementById(`rmSubCatCustom_${idx}`);
    if (val === 'Other' || val === 'Others:') {
        if (customInp) {
            customInp.style.display = 'block';
            customInp.focus();
            rmReportEditorCards[idx].SubCategory = customInp.value.trim() || 'Other';
        } else {
            rmReportEditorCards[idx].SubCategory = val;
        }
    } else {
        if (customInp) {
            customInp.style.display = 'none';
        }
        rmReportEditorCards[idx].SubCategory = val;
    }
}
window.handleRmEditorSubCatChange = handleRmEditorSubCatChange;

function renderRmReportEditorCards() {
    const container = document.getElementById('rmReportCardsContainer');
    if (!container) return;
    container.innerHTML = '';

    rmReportEditorCards.forEach((item, idx) => {
        const card = document.createElement('div');
        card.className = 'rm-feedback-card';
        card.id = `rmFeedbackCard_${idx}`;

        const isCustomSub = isCustomSubCat(item.SubCategory);

        card.innerHTML = `
            <div class="rm-feedback-header">
                <div class="defect-item-badges" style="margin-bottom: 0;">
                    <span class="defect-badge-index">#${idx + 1}</span>
                    <span class="defect-badge-coach" id="rmBadgeCoach_${idx}">${escapeHtml(item.CoachNo || 'Coach ?')}</span>
                    <span class="defect-badge-index" id="rmBadgeSeat_${idx}" style="${item.SeatNo ? 'background: rgba(56, 189, 248, 0.2); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.4);' : 'display: none;'}">${item.SeatNo ? 'Seat: ' + escapeHtml(item.SeatNo) : ''}</span>
                    ${item.RMReferenceNo ? `<span class="rm-badge-ref" id="rmBadgeRef_${idx}">RM: ${escapeHtml(item.RMReferenceNo)}</span>` : `<span class="rm-badge-ref" id="rmBadgeRef_${idx}" style="background: rgba(148, 163, 184, 0.15); color: #cbd5e1;">Manual Entry</span>`}
                </div>
                ${rmReportEditorCards.length > 1 ? `
                    <button type="button" class="defect-action-btn remove remove-btn" onclick="removeRmFeedbackCard(${idx})" title="Remove Complaint">
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                ` : ''}
            </div>

            <!-- 1. RM Reference Number (with Coach No & Seat No) -->
            <div class="form-row-2" style="margin-top: 0.35rem;">
                <div class="form-group">
                    <label style="font-size: 0.78rem; font-weight: 600; color: #cbd5e1;">1. RM Reference Number</label>
                    <input type="text" class="rm-edit-input" value="${escapeHtml(item.RMReferenceNo)}" oninput="rmReportEditorCards[${idx}].RMReferenceNo = this.value; const b = document.getElementById('rmBadgeRef_${idx}'); if(b) b.textContent = this.value ? 'RM: ' + this.value : 'Manual Entry';" placeholder="e.g. 2026111707683">
                </div>
                <div class="form-group">
                    <div style="display: flex; gap: 0.5rem;">
                        <div style="flex: 1.5;">
                            <label style="font-size: 0.78rem; font-weight: 600; color: #cbd5e1;">Coach No</label>
                            <select class="rm-edit-input" onchange="rmReportEditorCards[${idx}].CoachNo = this.value; const b = document.getElementById('rmBadgeCoach_${idx}'); if(b) b.textContent = this.value || 'Coach ?';">
                                ${buildCoachOptions(item.CoachNo)}
                            </select>
                        </div>
                        <div style="flex: 1;">
                            <label style="font-size: 0.78rem; font-weight: 600; color: #cbd5e1;">Seat No</label>
                            <input type="text" class="rm-edit-input" value="${escapeHtml(item.SeatNo || '')}" oninput="rmReportEditorCards[${idx}].SeatNo = this.value; const sb = document.getElementById('rmBadgeSeat_${idx}'); if(sb) { if(this.value.trim()){ sb.textContent = 'Seat: ' + this.value.trim(); sb.style.display = 'inline-block'; } else { sb.style.display = 'none'; } }" placeholder="e.g. 45">
                        </div>
                    </div>
                </div>
            </div>

            <!-- 2. Main Category & 3. Sub Category -->
            <div class="form-row-2" style="margin-top: 0.2rem;">
                <div class="form-group">
                    <label style="font-size: 0.78rem; font-weight: 600; color: #cbd5e1;">2. Main Category</label>
                    <select class="rm-edit-input" onchange="rmReportEditorCards[${idx}].MainCategory = this.value">
                        ${buildMainCategoryOptions(item.MainCategory)}
                    </select>
                </div>
                <div class="form-group">
                    <label style="font-size: 0.78rem; font-weight: 600; color: #cbd5e1;">3. Sub Category</label>
                    <select class="rm-edit-input" id="rmSubCatSel_${idx}" onchange="handleRmEditorSubCatChange(${idx}, this.value)">
                        ${buildSubCategoryOptions(isCustomSub ? 'Other' : item.SubCategory)}
                    </select>
                    <input type="text" id="rmSubCatCustom_${idx}" class="rm-edit-input" placeholder="Type custom sub category" style="display: ${isCustomSub ? 'block' : 'none'}; margin-top: 0.35rem;" value="${isCustomSub ? escapeHtml(item.SubCategory) : ''}" oninput="rmReportEditorCards[${idx}].SubCategory = this.value">
                </div>
            </div>

            <!-- 4. Complaint Description -->
            <div style="margin-top: 0.35rem;">
                <label style="display: block; font-size: 0.8rem; font-weight: 600; color: #cbd5e1; margin-bottom: 0.25rem;">
                    4. Complaint Description:
                </label>
                <textarea class="rm-edit-textarea" rows="2" placeholder="Enter complaint details..." oninput="rmReportEditorCards[${idx}].ComplaintDescription = this.value">${escapeHtml(item.ComplaintDescription || '')}</textarea>
            </div>

            <!-- 5. Enroute Attention Remarks -->
            <div style="margin-top: 0.35rem;">
                <label style="display: block; font-size: 0.8rem; font-weight: 600; color: #34d399; margin-bottom: 0.25rem;">
                    ✓ 5. Enroute Attention Remarks:
                </label>
                <textarea class="rm-edit-textarea" rows="2" placeholder="Enroute attention remarks (if any)..." style="border-color: rgba(16, 185, 129, 0.35); background: rgba(16, 185, 129, 0.05);" oninput="rmReportEditorCards[${idx}].ActionTaken = this.value">${escapeHtml(item.ActionTaken || '')}</textarea>
            </div>

            <!-- 6. Depot Attention Remarks -->
            <div style="margin-top: 0.35rem;">
                <label style="display: block; font-size: 0.82rem; font-weight: 600; color: #38bdf8; margin-bottom: 0.25rem;">
                    🔧 6. Depot Attention Remarks:
                </label>
                <textarea class="rm-pitline-input" rows="3" placeholder="Enter depot rectification and attention remarks..." oninput="updateRmDepotAttention(${idx}, this.value)">${escapeHtml(item.DepotAttention || item.PitlineAttention || '')}</textarea>
            </div>

            <!-- 7. Passenger Feedback Photo -->
            <div class="rm-photos-wrapper" style="border-top: 1px dashed rgba(255, 255, 255, 0.12); padding-top: 0.6rem; margin-top: 0.6rem;">
                <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.4rem;">
                    <label style="font-size: 0.82rem; font-weight: 600; color: #fbbf24; margin: 0;">
                        📷 7. Passenger Feedback Photo
                        <span class="rm-photo-count-badge" id="rmCount_passengerFeedbackPhotos_${idx}" style="background: rgba(251, 191, 36, 0.15); color: #fbbf24; border-color: rgba(251, 191, 36, 0.35);">0 photo(s)</span>
                    </label>
                    <button type="button" class="rm-photo-add-btn" style="border-color: rgba(251, 191, 36, 0.5); color: #fbbf24;" onclick="document.getElementById('rmFileInput_pf_${idx}').click()">
                        <span>+ Add Feedback Photo</span>
                    </button>
                    <input type="file" id="rmFileInput_pf_${idx}" accept="image/*" multiple style="display: none;" onchange="handleRmTypedPhotoFiles(event, ${idx}, 'passengerFeedbackPhotos')">
                </div>
                <div class="rm-photos-gallery" id="rmGallery_passengerFeedbackPhotos_${idx}"></div>
            </div>

            <!-- 8. Before Attention Photo (Optional) -->
            <div class="rm-photos-wrapper" style="border-top: 1px dashed rgba(255, 255, 255, 0.12); padding-top: 0.6rem; margin-top: 0.5rem;">
                <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.4rem;">
                    <label style="font-size: 0.82rem; font-weight: 600; color: #34d399; margin: 0;">
                        📷 8. Before Attention Photo (Optional)
                        <span class="rm-photo-count-badge" id="rmCount_attentionPhotos_${idx}" style="background: rgba(52, 211, 153, 0.15); color: #34d399; border-color: rgba(52, 211, 153, 0.35);">0 photo(s)</span>
                    </label>
                    <button type="button" class="rm-photo-add-btn" style="border-color: rgba(52, 211, 153, 0.5); color: #34d399;" onclick="document.getElementById('rmFileInput_at_${idx}').click()">
                        <span>+ Add Before Attention Photo</span>
                    </button>
                    <input type="file" id="rmFileInput_at_${idx}" accept="image/*" multiple style="display: none;" onchange="handleRmTypedPhotoFiles(event, ${idx}, 'attentionPhotos')">
                </div>
                <div class="rm-photos-gallery" id="rmGallery_attentionPhotos_${idx}"></div>
            </div>

            <!-- 9. After Attention Photo (Optional) -->
            <div class="rm-photos-wrapper" style="border-top: 1px dashed rgba(255, 255, 255, 0.12); padding-top: 0.6rem; margin-top: 0.5rem;">
                <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.4rem;">
                    <label style="font-size: 0.82rem; font-weight: 600; color: #a78bfa; margin: 0;">
                        🔧 9. After Attention Photo (Optional)
                        <span class="rm-photo-count-badge" id="rmCount_supportingPhotos_${idx}">0 photo(s)</span>
                    </label>
                    <button type="button" class="rm-photo-add-btn" onclick="document.getElementById('rmFileInput_sp_${idx}').click()">
                        <span>+ Add After Attention Photo</span>
                    </button>
                    <input type="file" id="rmFileInput_sp_${idx}" accept="image/*" multiple style="display: none;" onchange="handleRmTypedPhotoFiles(event, ${idx}, 'supportingPhotos')">
                </div>
                <div class="rm-photos-gallery" id="rmGallery_supportingPhotos_${idx}"></div>
            </div>
        `;

        container.appendChild(card);
        renderRmTypedGallery(idx, 'passengerFeedbackPhotos');
        renderRmTypedGallery(idx, 'attentionPhotos');
        renderRmTypedGallery(idx, 'supportingPhotos');
    });
}

function addManualRmFeedbackCard() {
    rmReportEditorCards.push({
        CoachNo: '',
        SeatNo: '',
        RMReferenceNo: '',
        MainCategory: 'Coach Maintenance',
        SubCategory: '',
        ComplaintDescription: '',
        ActionTaken: '',
        DepotAttention: '',
        PitlineAttention: '',
        passengerFeedbackPhotos: [],
        attentionPhotos: [],
        supportingPhotos: [],
        photos: []
    });
    renderRmReportEditorCards();
}
window.addManualRmFeedbackCard = addManualRmFeedbackCard;

function removeRmFeedbackCard(idx) {
    if (rmReportEditorCards.length <= 1) return;
    rmReportEditorCards.splice(idx, 1);
    renderRmReportEditorCards();
    if (typeof saveRmPhotosToLocalCache === 'function') {
        saveRmPhotosToLocalCache();
    }
}
window.removeRmFeedbackCard = removeRmFeedbackCard;

function estimateDataUrlBytes(dataUrl) {
    const str = String(dataUrl || '');
    const commaIdx = str.indexOf(',');
    if (commaIdx === -1) return 0;
    const base64Len = str.length - (commaIdx + 1);
    let padding = 0;
    if (str.endsWith('==')) padding = 2;
    else if (str.endsWith('=')) padding = 1;
    return Math.max(0, Math.floor((base64Len * 3) / 4) - padding);
}

function resizeImageToDataUrl(file, maxDimension = 1000, quality = 0.7, targetMaxBytes = 0) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        let objectUrl = '';

        const cleanup = () => {
            if (objectUrl) {
                try { URL.revokeObjectURL(objectUrl); } catch (e) { }
                objectUrl = '';
            }
        };

        img.onload = () => {
            try {
                let width = img.naturalWidth || img.width;
                let height = img.naturalHeight || img.height;
                if (width > maxDimension || height > maxDimension) {
                    if (width > height) {
                        height = Math.round((height * maxDimension) / width);
                        width = maxDimension;
                    } else {
                        width = Math.round((width * maxDimension) / height);
                        height = maxDimension;
                    }
                }

                const renderCanvas = (w, h, q) => {
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.max(1, w);
                    canvas.height = Math.max(1, h);
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.imageSmoothingEnabled = true;
                    ctx.imageSmoothingQuality = 'high';
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    return canvas.toDataURL('image/jpeg', q);
                };

                let q = quality;
                let dataUrl = renderCanvas(width, height, q);
                let sizeBytes = estimateDataUrlBytes(dataUrl);

                // Progressive adaptive compression when a lightweight byte ceiling is specified
                if (targetMaxBytes > 0 && sizeBytes > targetMaxBytes) {
                    const qualitySteps = [0.55, 0.45, 0.36];
                    for (const nextQ of qualitySteps) {
                        if (nextQ >= q) continue;
                        dataUrl = renderCanvas(width, height, nextQ);
                        sizeBytes = estimateDataUrlBytes(dataUrl);
                        if (sizeBytes <= targetMaxBytes) break;
                    }
                    // Final dimension trim if photo has extremely high noise/texture
                    if (sizeBytes > targetMaxBytes && Math.max(width, height) > 640) {
                        const scale = 640 / Math.max(width, height);
                        width = Math.round(width * scale);
                        height = Math.round(height * scale);
                        dataUrl = renderCanvas(width, height, 0.45);
                        sizeBytes = estimateDataUrlBytes(dataUrl);
                    }
                }

                cleanup();
                resolve({ dataUrl, width, height, sizeBytes });
            } catch (err) {
                cleanup();
                reject(err);
            }
        };

        img.onerror = () => {
            cleanup();
            const reader = new FileReader();
            reader.onload = (ev) => {
                const fallbackImg = new Image();
                fallbackImg.onload = () => {
                    let width = fallbackImg.width;
                    let height = fallbackImg.height;
                    if (width > maxDimension || height > maxDimension) {
                        const scale = maxDimension / Math.max(width, height);
                        width = Math.round(width * scale);
                        height = Math.round(height * scale);
                    }
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.max(1, width);
                    canvas.height = Math.max(1, height);
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(fallbackImg, 0, 0, canvas.width, canvas.height);
                    const dataUrl = canvas.toDataURL('image/jpeg', Math.min(quality, 0.62));
                    resolve({ dataUrl, width, height, sizeBytes: estimateDataUrlBytes(dataUrl) });
                };
                fallbackImg.onerror = reject;
                fallbackImg.src = ev.target.result;
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        };

        if (window.URL && URL.createObjectURL) {
            objectUrl = URL.createObjectURL(file);
            img.src = objectUrl;
        } else {
            const reader = new FileReader();
            reader.onload = (e) => { img.src = e.target.result; };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        }
    });
}

async function handleRmTypedPhotoFiles(event, cardIndex, photoType) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    if (!rmReportEditorCards[cardIndex]) return;
    if (!rmReportEditorCards[cardIndex][photoType]) {
        rmReportEditorCards[cardIndex][photoType] = [];
    }

    Swal.fire({
        title: 'Processing Photos...',
        text: 'Optimizing image quality...',
        background: 'var(--surface)',
        color: 'var(--text-main)',
        allowOutsideClick: false,
        didOpen: () => { Swal.showLoading(); }
    });

    try {
        for (const file of files) {
            const { dataUrl, width, height } = await resizeImageToDataUrl(file, 1000, 0.7, 90 * 1024);
            rmReportEditorCards[cardIndex][photoType].push({
                id: 'p_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
                dataUrl,
                width,
                height,
                name: file.name
            });
        }
        Swal.close();
        renderRmTypedGallery(cardIndex, photoType);
        if (typeof saveRmPhotosToLocalCache === 'function') {
            await saveRmPhotosToLocalCache();
        }
    } catch (err) {
        console.error('Error processing photos:', err);
        Swal.fire({
            icon: 'error',
            title: 'Image Error',
            text: 'Could not load image: ' + err.message,
            background: 'var(--surface)',
            color: 'var(--text-main)'
        });
    } finally {
        event.target.value = '';
    }
}
window.handleRmTypedPhotoFiles = handleRmTypedPhotoFiles;

function rotateImageDataUrl(dataUrl, degrees, quality = 0.68) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');

            const rad = (degrees * Math.PI) / 180;
            const sin = Math.abs(Math.sin(rad));
            const cos = Math.abs(Math.cos(rad));

            canvas.width = Math.round(img.width * cos + img.height * sin);
            canvas.height = Math.round(img.height * cos + img.width * sin);

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.rotate(rad);
            ctx.drawImage(img, -img.width / 2, -img.height / 2);

            const outUrl = canvas.toDataURL('image/jpeg', quality);
            resolve({
                dataUrl: outUrl,
                width: canvas.width,
                height: canvas.height,
                sizeBytes: estimateDataUrlBytes(outUrl)
            });
        };
        img.onerror = reject;
        img.src = dataUrl;
    });
}
window.rotateImageDataUrl = rotateImageDataUrl;

function previewRmPhoto(cardIndex, photoType, photoId) {
    const card = rmReportEditorCards[cardIndex];
    if (!card || !card[photoType]) return;
    const photo = card[photoType].find(p => p.id === photoId);
    if (!photo) return;

    Swal.fire({
        title: photo.name || 'Photo Preview',
        html: `
            <div style="display: flex; flex-direction: column; align-items: center; gap: 0.75rem; padding-top: 0.25rem;">
                <!-- Top Toolbar with Prominent Rotate Controls -->
                <div style="display: flex; gap: 0.65rem; justify-content: center; flex-wrap: wrap; width: 100%; margin-bottom: 0.25rem;">
                    <button type="button" id="rmBtnRotLeft" class="btn btn-secondary" onclick="rotateCurrentRmPhoto(${cardIndex}, '${photoType}', '${photoId}', -90)" style="display: inline-flex; align-items: center; gap: 0.45rem; padding: 0.6rem 1.15rem; font-size: 0.92rem; font-weight: 600; border-color: rgba(56, 189, 248, 0.7); color: #38bdf8; background: rgba(56, 189, 248, 0.18); border-radius: 0.5rem; cursor: pointer;">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
                            <path d="M3 3v5h5"/>
                        </svg>
                        <span>↶ Rotate Left (-90°)</span>
                    </button>
                    <button type="button" id="rmBtnRotRight" class="btn btn-secondary" onclick="rotateCurrentRmPhoto(${cardIndex}, '${photoType}', '${photoId}', 90)" style="display: inline-flex; align-items: center; gap: 0.45rem; padding: 0.6rem 1.15rem; font-size: 0.92rem; font-weight: 600; border-color: rgba(56, 189, 248, 0.7); color: #38bdf8; background: rgba(56, 189, 248, 0.18); border-radius: 0.5rem; cursor: pointer;">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M21 12a9 9 0 1 1-9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/>
                            <path d="M21 3v5h-5"/>
                        </svg>
                        <span>↷ Rotate Right (+90°)</span>
                    </button>
                </div>
                <!-- Image Container -->
                <div style="width: 100%; max-height: 52vh; overflow: hidden; display: flex; justify-content: center; align-items: center; background: rgba(0, 0, 0, 0.45); border-radius: 8px; padding: 0.4rem; border: 1px solid rgba(255, 255, 255, 0.1);">
                    <img id="rmPreviewModalImg" src="${photo.dataUrl}" style="max-width: 100%; max-height: 48vh; object-fit: contain; border-radius: 6px; box-shadow: 0 4px 14px rgba(0, 0, 0, 0.5); transition: opacity 0.15s ease;" alt="Preview">
                </div>
            </div>
        `,
        showCloseButton: true,
        showConfirmButton: true,
        confirmButtonText: 'Done',
        confirmButtonColor: 'var(--primary)',
        width: '92%',
        background: 'var(--surface)',
        color: 'var(--text-main)'
    });
}
window.previewRmPhoto = previewRmPhoto;

async function rotateCurrentRmPhoto(cardIndex, photoType, photoId, degrees) {
    const card = rmReportEditorCards[cardIndex];
    if (!card || !card[photoType]) return;
    const photo = card[photoType].find(p => p.id === photoId);
    if (!photo) return;

    const imgEl = document.getElementById('rmPreviewModalImg');
    if (imgEl) {
        imgEl.style.opacity = '0.35';
    }

    try {
        const rotated = await rotateImageDataUrl(photo.dataUrl, degrees);
        photo.dataUrl = rotated.dataUrl;
        photo.width = rotated.width;
        photo.height = rotated.height;

        if (imgEl) {
            imgEl.src = rotated.dataUrl;
            imgEl.style.opacity = '1';
        }

        renderRmTypedGallery(cardIndex, photoType);
        if (typeof saveRmPhotosToLocalCache === 'function') {
            await saveRmPhotosToLocalCache();
        }
    } catch (err) {
        console.error('Failed to rotate photo:', err);
        if (imgEl) imgEl.style.opacity = '1';
    }
}
window.rotateCurrentRmPhoto = rotateCurrentRmPhoto;

function renderRmTypedGallery(cardIndex, photoType) {
    const gallery = document.getElementById(`rmGallery_${photoType}_${cardIndex}`);
    const badge = document.getElementById(`rmCount_${photoType}_${cardIndex}`);
    const card = rmReportEditorCards[cardIndex];
    if (!card) return;

    const photos = card[photoType] || [];
    if (badge) {
        badge.textContent = `${photos.length} photo(s)`;
    }

    if (!gallery) return;
    gallery.innerHTML = '';
    if (photos.length === 0) return;

    photos.forEach(photo => {
        const thumb = document.createElement('div');
        thumb.className = 'rm-photo-thumb-box';
        thumb.title = 'Click to preview / rotate photo';
        thumb.innerHTML = `
            <img src="${photo.dataUrl}" class="rm-photo-thumb-img" alt="Photo">
            <button type="button" class="rm-photo-remove-btn" onclick="event.stopPropagation(); removeRmTypedPhoto(${cardIndex}, '${photoType}', '${photo.id}')" title="Delete Photo">×</button>
            <button type="button" class="rm-photo-rotate-btn left" onclick="event.stopPropagation(); rotateCurrentRmPhoto(${cardIndex}, '${photoType}', '${photo.id}', -90)" title="Rotate Left (↶)">↶</button>
            <button type="button" class="rm-photo-rotate-btn right" onclick="event.stopPropagation(); rotateCurrentRmPhoto(${cardIndex}, '${photoType}', '${photo.id}', 90)" title="Rotate Right (↷)">↷</button>
        `;
        thumb.addEventListener('click', () => {
            previewRmPhoto(cardIndex, photoType, photo.id);
        });
        gallery.appendChild(thumb);
    });
}
window.renderRmTypedGallery = renderRmTypedGallery;

function removeRmTypedPhoto(cardIndex, photoType, photoId) {
    if (!rmReportEditorCards[cardIndex] || !rmReportEditorCards[cardIndex][photoType]) return;
    rmReportEditorCards[cardIndex][photoType] = rmReportEditorCards[cardIndex][photoType].filter(p => p.id !== photoId);
    renderRmTypedGallery(cardIndex, photoType);
    if (typeof saveRmPhotosToLocalCache === 'function') {
        saveRmPhotosToLocalCache();
    }
}
window.removeRmTypedPhoto = removeRmTypedPhoto;

// Legacy photo handler compatibility
async function handleRmPhotoFiles(event, cardIndex) {
    await handleRmTypedPhotoFiles(event, cardIndex, 'supportingPhotos');
}
window.handleRmPhotoFiles = handleRmPhotoFiles;

function renderRmCardGallery(cardIndex) {
    renderRmTypedGallery(cardIndex, 'supportingPhotos');
}

function removeRmPhoto(cardIndex, photoId) {
    removeRmTypedPhoto(cardIndex, 'supportingPhotos', photoId);
}
window.removeRmPhoto = removeRmPhoto;

// ============================================================================
// LOCAL DEVICE PHOTO CACHE FOR RAIL MADAD FEEDBACK REPORT
// ============================================================================

const RM_PHOTO_DB_NAME = 'VBEscortingDB';
const RM_PHOTO_STORE_NAME = 'rm_photos_cache';

function openRmPhotoDb() {
    return new Promise((resolve) => {
        if (!window.indexedDB) {
            resolve(null);
            return;
        }
        try {
            const request = window.indexedDB.open(RM_PHOTO_DB_NAME, 1);
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains(RM_PHOTO_STORE_NAME)) {
                    db.createObjectStore(RM_PHOTO_STORE_NAME, { keyPath: 'key' });
                }
            };
            request.onsuccess = () => resolve(request.result);
            request.onerror = (e) => {
                console.warn('IndexedDB open error:', e);
                resolve(null);
            };
        } catch (err) {
            console.warn('IndexedDB not accessible:', err);
            resolve(null);
        }
    });
}

async function saveRmPhotosToLocalCache() {
    const date = document.getElementById('rmReportDateInput') ? document.getElementById('rmReportDateInput').value.trim() : '';
    const rake = document.getElementById('rmReportRakeSelect') ? document.getElementById('rmReportRakeSelect').value.trim() : '';
    const sseName = document.getElementById('rmEditorSupervisorInput') ? document.getElementById('rmEditorSupervisorInput').value.trim() : '';
    if (!date || !rake || !rmReportEditorCards) return;

    const cacheKey = `${date}_${rake}`;
    let totalPhotos = 0;

    const cardsData = rmReportEditorCards.map((c, idx) => {
        const pf = c.passengerFeedbackPhotos || [];
        const at = c.attentionPhotos || [];
        const sp = c.supportingPhotos || [];
        totalPhotos += (pf.length + at.length + sp.length);
        return {
            index: idx,
            rmRef: c.RMReferenceNo || '',
            coachNo: c.CoachNo || '',
            seatNo: c.SeatNo || '',
            mainCategory: c.MainCategory || '',
            subCategory: c.SubCategory || '',
            complaintDescription: c.ComplaintDescription || '',
            actionTaken: c.ActionTaken || '',
            depotAttention: c.DepotAttention || c.PitlineAttention || '',
            passengerFeedbackPhotos: pf,
            attentionPhotos: at,
            supportingPhotos: sp
        };
    });

    const record = {
        key: cacheKey,
        date,
        rake,
        sseName,
        totalPhotos,
        updatedAt: Date.now(),
        cards: cardsData
    };

    try {
        const db = await openRmPhotoDb();
        if (db) {
            await new Promise((resolve, reject) => {
                const tx = db.transaction(RM_PHOTO_STORE_NAME, 'readwrite');
                const store = tx.objectStore(RM_PHOTO_STORE_NAME);
                if (totalPhotos > 0) {
                    store.put(record);
                } else {
                    store.delete(cacheKey);
                }
                tx.oncomplete = resolve;
                tx.onerror = () => reject(tx.error);
            });
        } else {
            if (totalPhotos > 0) {
                localStorage.setItem('rm_cache_' + cacheKey, JSON.stringify(record));
            } else {
                localStorage.removeItem('rm_cache_' + cacheKey);
            }
        }
    } catch (err) {
        console.warn('Failed saving RM photos to local cache:', err);
    }

    await updateRmCacheStatusUI();
}
window.saveRmPhotosToLocalCache = saveRmPhotosToLocalCache;

async function restoreRmPhotosFromLocalCache() {
    const date = document.getElementById('rmReportDateInput') ? document.getElementById('rmReportDateInput').value.trim() : '';
    const rake = document.getElementById('rmReportRakeSelect') ? document.getElementById('rmReportRakeSelect').value.trim() : '';
    if (!date || !rake || !rmReportEditorCards) return 0;

    const cacheKey = `${date}_${rake}`;
    let record = null;

    try {
        const db = await openRmPhotoDb();
        if (db) {
            record = await new Promise((resolve) => {
                const tx = db.transaction(RM_PHOTO_STORE_NAME, 'readonly');
                const store = tx.objectStore(RM_PHOTO_STORE_NAME);
                const req = store.get(cacheKey);
                req.onsuccess = () => resolve(req.result || null);
                req.onerror = () => resolve(null);
            });
        }
        if (!record) {
            const raw = localStorage.getItem('rm_cache_' + cacheKey);
            if (raw) record = JSON.parse(raw);
        }
    } catch (err) {
        console.warn('Error reading RM photo cache:', err);
    }

    if (!record || !record.cards || record.cards.length === 0) {
        return 0;
    }

    // Restore SSE Name if present and input is currently empty
    if (record.sseName) {
        const sseInput = document.getElementById('rmEditorSupervisorInput');
        if (sseInput && !sseInput.value.trim()) {
            sseInput.value = record.sseName;
        }
    }

    let restoredPhotosCount = 0;
    const usedCachedCardIndices = new Set();

    // Pass 1: Match by RMReferenceNo
    rmReportEditorCards.forEach((card) => {
        if (card.RMReferenceNo) {
            const matchIdx = record.cards.findIndex((c, i) => !usedCachedCardIndices.has(i) && c.rmRef && c.rmRef === card.RMReferenceNo);
            if (matchIdx !== -1) {
                usedCachedCardIndices.add(matchIdx);
                const cachedCard = record.cards[matchIdx];
                card.passengerFeedbackPhotos = cachedCard.passengerFeedbackPhotos || [];
                card.attentionPhotos = cachedCard.attentionPhotos || [];
                card.supportingPhotos = cachedCard.supportingPhotos || [];
                if (!card.DepotAttention && cachedCard.depotAttention) {
                    card.DepotAttention = cachedCard.depotAttention;
                    card.PitlineAttention = cachedCard.depotAttention;
                }
                restoredPhotosCount += (card.passengerFeedbackPhotos.length + card.attentionPhotos.length + card.supportingPhotos.length);
            }
        }
    });

    // Pass 2: Match remaining by CoachNo + SeatNo
    rmReportEditorCards.forEach((card) => {
        const hasPhotos = (card.passengerFeedbackPhotos && card.passengerFeedbackPhotos.length) ||
            (card.attentionPhotos && card.attentionPhotos.length) ||
            (card.supportingPhotos && card.supportingPhotos.length);
        if (!hasPhotos && card.CoachNo) {
            const matchIdx = record.cards.findIndex((c, i) => !usedCachedCardIndices.has(i) && c.coachNo && c.coachNo === card.CoachNo && (!c.seatNo || c.seatNo === card.SeatNo));
            if (matchIdx !== -1) {
                usedCachedCardIndices.add(matchIdx);
                const cachedCard = record.cards[matchIdx];
                card.passengerFeedbackPhotos = cachedCard.passengerFeedbackPhotos || [];
                card.attentionPhotos = cachedCard.attentionPhotos || [];
                card.supportingPhotos = cachedCard.supportingPhotos || [];
                if (!card.DepotAttention && cachedCard.depotAttention) {
                    card.DepotAttention = cachedCard.depotAttention;
                    card.PitlineAttention = cachedCard.depotAttention;
                }
                restoredPhotosCount += (card.passengerFeedbackPhotos.length + card.attentionPhotos.length + card.supportingPhotos.length);
            }
        }
    });

    // Pass 3: Match remaining cards by index
    rmReportEditorCards.forEach((card, cardIdx) => {
        const hasPhotos = (card.passengerFeedbackPhotos && card.passengerFeedbackPhotos.length) ||
            (card.attentionPhotos && card.attentionPhotos.length) ||
            (card.supportingPhotos && card.supportingPhotos.length);
        if (!hasPhotos) {
            const matchIdx = record.cards.findIndex((c, i) => !usedCachedCardIndices.has(i) && (c.index === cardIdx || i === cardIdx));
            if (matchIdx !== -1) {
                usedCachedCardIndices.add(matchIdx);
                const cachedCard = record.cards[matchIdx];
                card.passengerFeedbackPhotos = cachedCard.passengerFeedbackPhotos || [];
                card.attentionPhotos = cachedCard.attentionPhotos || [];
                card.supportingPhotos = cachedCard.supportingPhotos || [];
                if (!card.DepotAttention && cachedCard.depotAttention) {
                    card.DepotAttention = cachedCard.depotAttention;
                    card.PitlineAttention = cachedCard.depotAttention;
                }
                restoredPhotosCount += (card.passengerFeedbackPhotos.length + card.attentionPhotos.length + card.supportingPhotos.length);
            }
        }
    });

    // Pass 4: If cache had extra manual cards that are not in loaded complaints, restore them
    record.cards.forEach((cachedCard, i) => {
        if (!usedCachedCardIndices.has(i)) {
            const cardTotalPhotos = (cachedCard.passengerFeedbackPhotos || []).length +
                (cachedCard.attentionPhotos || []).length +
                (cachedCard.supportingPhotos || []).length;
            if (cardTotalPhotos > 0 || cachedCard.complaintDescription || cachedCard.depotAttention) {
                rmReportEditorCards.push({
                    CoachNo: cachedCard.coachNo || '',
                    SeatNo: cachedCard.seatNo || '',
                    RMReferenceNo: cachedCard.rmRef || '',
                    MainCategory: cachedCard.mainCategory || 'Coach Maintenance',
                    SubCategory: cachedCard.subCategory || '',
                    ComplaintDescription: cachedCard.complaintDescription || '',
                    ActionTaken: cachedCard.actionTaken || '',
                    DepotAttention: cachedCard.depotAttention || '',
                    PitlineAttention: cachedCard.depotAttention || '',
                    passengerFeedbackPhotos: cachedCard.passengerFeedbackPhotos || [],
                    attentionPhotos: cachedCard.attentionPhotos || [],
                    supportingPhotos: cachedCard.supportingPhotos || [],
                    photos: []
                });
                restoredPhotosCount += cardTotalPhotos;
            }
        }
    });

    if (restoredPhotosCount > 0) {
        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'info',
            title: `Restored ${restoredPhotosCount} photo(s) from local cache`,
            showConfirmButton: false,
            timer: 3000,
            background: 'var(--surface)',
            color: 'var(--text-main)'
        });
    }

    return restoredPhotosCount;
}
window.restoreRmPhotosFromLocalCache = restoreRmPhotosFromLocalCache;

async function getRmPhotoCacheStats() {
    const date = document.getElementById('rmReportDateInput') ? document.getElementById('rmReportDateInput').value.trim() : '';
    const rake = document.getElementById('rmReportRakeSelect') ? document.getElementById('rmReportRakeSelect').value.trim() : '';
    const currentKey = (date && rake) ? `${date}_${rake}` : '';

    let totalPhotos = 0;
    let currentRakePhotos = 0;
    let totalBytes = 0;
    let recordsCount = 0;

    try {
        const db = await openRmPhotoDb();
        if (db) {
            const records = await new Promise((resolve) => {
                const tx = db.transaction(RM_PHOTO_STORE_NAME, 'readonly');
                const store = tx.objectStore(RM_PHOTO_STORE_NAME);
                const req = store.getAll();
                req.onsuccess = () => resolve(req.result || []);
                req.onerror = () => resolve([]);
            });

            recordsCount = records.length;
            records.forEach(r => {
                const pCount = r.totalPhotos || 0;
                totalPhotos += pCount;
                if (r.key === currentKey) {
                    currentRakePhotos = pCount;
                }
                totalBytes += JSON.stringify(r).length;
            });
        } else {
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (k && k.startsWith('rm_cache_')) {
                    try {
                        const r = JSON.parse(localStorage.getItem(k));
                        if (r) {
                            recordsCount++;
                            const pCount = r.totalPhotos || 0;
                            totalPhotos += pCount;
                            if (r.key === currentKey || k === 'rm_cache_' + currentKey) {
                                currentRakePhotos = pCount;
                            }
                            totalBytes += localStorage.getItem(k).length;
                        }
                    } catch (e) { }
                }
            }
        }
    } catch (err) {
        console.warn('Error reading RM photo stats:', err);
    }

    let formattedSize = '0 KB';
    if (totalBytes > 1024 * 1024) {
        formattedSize = (totalBytes / (1024 * 1024)).toFixed(1) + ' MB';
    } else if (totalBytes > 0) {
        formattedSize = Math.round(totalBytes / 1024) + ' KB';
    }

    return {
        totalPhotos,
        currentRakePhotos,
        recordsCount,
        totalBytes,
        formattedSize
    };
}
window.getRmPhotoCacheStats = getRmPhotoCacheStats;

async function updateRmCacheStatusUI() {
    const statusEl = document.getElementById('rmCacheStatusText');
    const summaryNotice = document.getElementById('rmSummaryCacheNotice');
    if (!statusEl && !summaryNotice) return;

    const stats = await getRmPhotoCacheStats();

    if (statusEl) {
        if (stats.currentRakePhotos > 0) {
            statusEl.innerHTML = `<strong style="color: #38bdf8;">${stats.currentRakePhotos} photo(s) cached</strong> for this report (${stats.formattedSize} used on device)`;
        } else if (stats.totalPhotos > 0) {
            statusEl.innerHTML = `0 photos for this report (<span style="color: var(--text-muted);">${stats.totalPhotos} cached in other reports, ~${stats.formattedSize}</span>)`;
        } else {
            statusEl.textContent = '0 cached photos on this device';
        }
    }

    if (summaryNotice) {
        if (stats.currentRakePhotos > 0) {
            summaryNotice.style.display = 'block';
            summaryNotice.innerHTML = `💾 <strong>${stats.currentRakePhotos} photo(s)</strong> locally cached on this device for this report`;
        } else {
            summaryNotice.style.display = 'none';
        }
    }
}
window.updateRmCacheStatusUI = updateRmCacheStatusUI;

async function clearAllRmPhotoCache() {
    try {
        const db = await openRmPhotoDb();
        if (db) {
            await new Promise((resolve, reject) => {
                const tx = db.transaction(RM_PHOTO_STORE_NAME, 'readwrite');
                const store = tx.objectStore(RM_PHOTO_STORE_NAME);
                store.clear();
                tx.oncomplete = resolve;
                tx.onerror = () => reject(tx.error);
            });
        }
        const toRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.startsWith('rm_cache_')) toRemove.push(k);
        }
        toRemove.forEach(k => localStorage.removeItem(k));
    } catch (err) {
        console.warn('Error clearing all RM photo cache:', err);
    }
}
window.clearAllRmPhotoCache = clearAllRmPhotoCache;

async function clearCurrentRmPhotoCache() {
    const date = document.getElementById('rmReportDateInput') ? document.getElementById('rmReportDateInput').value.trim() : '';
    const rake = document.getElementById('rmReportRakeSelect') ? document.getElementById('rmReportRakeSelect').value.trim() : '';
    if (!date || !rake) return;
    const cacheKey = `${date}_${rake}`;

    try {
        const db = await openRmPhotoDb();
        if (db) {
            await new Promise((resolve, reject) => {
                const tx = db.transaction(RM_PHOTO_STORE_NAME, 'readwrite');
                const store = tx.objectStore(RM_PHOTO_STORE_NAME);
                store.delete(cacheKey);
                tx.oncomplete = resolve;
                tx.onerror = () => reject(tx.error);
            });
        }
        localStorage.removeItem('rm_cache_' + cacheKey);
    } catch (err) {
        console.warn('Error clearing current RM photo cache:', err);
    }
}
window.clearCurrentRmPhotoCache = clearCurrentRmPhotoCache;

async function promptClearRmPhotoCache() {
    const stats = await getRmPhotoCacheStats();
    const hasLivePhotos = (rmReportEditorCards || []).some(c =>
        (c.passengerFeedbackPhotos && c.passengerFeedbackPhotos.length) ||
        (c.attentionPhotos && c.attentionPhotos.length) ||
        (c.supportingPhotos && c.supportingPhotos.length)
    );

    if (stats.totalPhotos === 0 && !hasLivePhotos) {
        Swal.fire({
            icon: 'info',
            title: 'Cache is Empty',
            text: 'There are currently no photos cached on this device.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    const hasOtherReports = stats.totalPhotos > stats.currentRakePhotos && stats.currentRakePhotos > 0;

    const result = await Swal.fire({
        icon: 'warning',
        title: 'Clear Local Image Cache?',
        html: `
            <div style="font-size: 0.88rem; color: var(--text-muted); text-align: left; padding: 0 0.5rem;">
                <p style="margin-bottom: 0.6rem;">
                    Local device memory: <strong style="color: #38bdf8;">${stats.totalPhotos} photo(s)</strong> (~${stats.formattedSize})
                </p>
                <p style="margin-bottom: 0.6rem;">
                    Current report photos: <strong style="color: #34d399;">${stats.currentRakePhotos} photo(s)</strong>
                </p>
                <p style="color: #cbd5e1; margin-top: 0.5rem;">
                    Do you want to clear these cached photos from this device to free up memory?
                </p>
            </div>
        `,
        showDenyButton: hasOtherReports,
        showCancelButton: true,
        confirmButtonText: hasOtherReports ? '🗑️ Clear All Photo Cache' : '🗑️ Clear Image Cache',
        denyButtonText: 'Clear Current Report Only',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#ef4444',
        denyButtonColor: '#f59e0b',
        background: 'var(--surface)',
        color: 'var(--text-main)'
    });

    if (result.isConfirmed) {
        await clearAllRmPhotoCache();
        if (rmReportEditorCards && rmReportEditorCards.length > 0) {
            rmReportEditorCards.forEach((c, idx) => {
                c.passengerFeedbackPhotos = [];
                c.attentionPhotos = [];
                c.supportingPhotos = [];
                renderRmTypedGallery(idx, 'passengerFeedbackPhotos');
                renderRmTypedGallery(idx, 'attentionPhotos');
                renderRmTypedGallery(idx, 'supportingPhotos');
            });
        }
        await updateRmCacheStatusUI();
        Swal.fire({
            icon: 'success',
            title: 'Cache Cleared',
            text: 'All locally cached photos have been removed from this device.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: '#10b981'
        });
    } else if (result.isDenied) {
        await clearCurrentRmPhotoCache();
        if (rmReportEditorCards && rmReportEditorCards.length > 0) {
            rmReportEditorCards.forEach((c, idx) => {
                c.passengerFeedbackPhotos = [];
                c.attentionPhotos = [];
                c.supportingPhotos = [];
                renderRmTypedGallery(idx, 'passengerFeedbackPhotos');
                renderRmTypedGallery(idx, 'attentionPhotos');
                renderRmTypedGallery(idx, 'supportingPhotos');
            });
        }
        await updateRmCacheStatusUI();
        Swal.fire({
            icon: 'success',
            title: 'Current Cache Cleared',
            text: 'Photos for this report have been removed from local device cache.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: '#10b981'
        });
    }
}
window.promptClearRmPhotoCache = promptClearRmPhotoCache;

let savedRmEditorStateHash = '';

function getRmEditorStateHash() {
    const date = document.getElementById('rmReportDateInput') ? document.getElementById('rmReportDateInput').value.trim() : '';
    const rake = document.getElementById('rmReportRakeSelect') ? document.getElementById('rmReportRakeSelect').value.trim() : '';
    const train = typeof getRmReportTrainValue === 'function' ? getRmReportTrainValue() : '';
    const staff = document.getElementById('rmReportStaffInput') ? document.getElementById('rmReportStaffInput').value.trim() : '';
    const sse = document.getElementById('rmEditorSupervisorInput') ? document.getElementById('rmEditorSupervisorInput').value.trim() : '';

    const cards = (rmReportEditorCards || []).map(c => ({
        CoachNo: c.CoachNo || '',
        SeatNo: c.SeatNo || '',
        RMReferenceNo: c.RMReferenceNo || '',
        MainCategory: c.MainCategory || '',
        SubCategory: c.SubCategory || '',
        ComplaintDescription: c.ComplaintDescription || '',
        ActionTaken: c.ActionTaken || '',
        DepotAttention: c.DepotAttention || c.PitlineAttention || ''
    }));

    return JSON.stringify({ date, rake, train, staff, sse, cards });
}

function isRmEditorSaved() {
    if (!isRmSavedToSheet || !savedRmEditorStateHash) return false;
    return getRmEditorStateHash() === savedRmEditorStateHash;
}
window.isRmEditorSaved = isRmEditorSaved;

function hasRmEditorChanges() {
    return !isRmEditorSaved();
}
window.hasRmEditorChanges = hasRmEditorChanges;

async function saveRailMadadFeedbackDetails(fromPdf = false) {
    if (!currentPassword) {
        handleSessionExpired();
        return false;
    }

    const date = document.getElementById('rmReportDateInput') ? document.getElementById('rmReportDateInput').value.trim() : '';
    const rake = document.getElementById('rmReportRakeSelect') ? document.getElementById('rmReportRakeSelect').value.trim() : '';
    const train = getRmReportTrainValue();
    const staffName = document.getElementById('rmReportStaffInput') ? document.getElementById('rmReportStaffInput').value.trim() : '';
    const sseName = document.getElementById('rmEditorSupervisorInput') ? document.getElementById('rmEditorSupervisorInput').value.trim() : '';

    if (!date || !rake || !train) {
        Swal.fire({
            icon: 'warning',
            title: 'Incomplete Details',
            text: 'Please ensure Date, Rake No, and Train No are selected before saving.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return false;
    }

    if (!sseName) {
        Swal.fire({
            icon: 'warning',
            title: 'SSE Name Required',
            text: 'Please enter the Name of the SSE before saving.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        const sseInput = document.getElementById('rmEditorSupervisorInput');
        if (sseInput) {
            sseInput.focus();
            sseInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return false;
    }

    if (!rmReportEditorCards || rmReportEditorCards.length === 0) {
        Swal.fire({
            icon: 'warning',
            title: 'No Complaints to Save',
            text: 'There are no Rail Madad complaints to save.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return false;
    }

    // Prepare payload without any photos (strictly text only)
    const payload = {
        action: 'save_rail_madad_feedback',
        password: currentPassword,
        train: rake,
        basic: {
            Date: date,
            RakeNo: rake,
            TrainNo: train,
            StaffName: staffName,
            SseName: sseName,
            Timestamp: new Date().toISOString()
        },
        railMadad: (() => {
            const seenPayloadRefs = new Set();
            const list = [];
            (rmReportEditorCards || []).forEach(c => {
                const ref = String(c.RMReferenceNo || '').trim().replace(/\.0$/, '').replace(/\s+/g, '').toLowerCase();
                if (ref) {
                    if (seenPayloadRefs.has(ref)) return;
                    seenPayloadRefs.add(ref);
                }
                list.push({
                    CoachNo: c.CoachNo || '',
                    SeatNo: c.SeatNo || '',
                    RMReferenceNo: c.RMReferenceNo || '',
                    MainCategory: c.MainCategory || '',
                    SubCategory: c.SubCategory || '',
                    ComplaintDescription: c.ComplaintDescription || '',
                    ActionTaken: c.ActionTaken || '',
                    DepotAttention: c.DepotAttention || c.PitlineAttention || ''
                });
            });
            return list;
        })()
    };

    const btn = document.getElementById('rmSaveDetailsBtn');
    let btnText, spinner;
    if (btn) {
        btnText = btn.querySelector('span');
        spinner = btn.querySelector('.spinner');
        btn.disabled = true;
        if (btnText) btnText.textContent = 'Saving to Sheet...';
        if (spinner) spinner.classList.remove('hidden');
    }

    try {
        const targetUrl = ARRIVAL_REPORT_WEB_APP_URL || getWebAppUrl(rake);
        const response = await fetch(targetUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (result.status === 'unauthorized') {
            handleSessionExpired();
            return false;
        }

        if (result.status === 'success') {
            savedRmEditorStateHash = getRmEditorStateHash();
            isRmSavedToSheet = true;
            isRmLoadedFromSheet = true;
            if (!fromPdf) {
                Swal.fire({
                    icon: 'success',
                    title: 'Saved Successfully!',
                    text: result.message || 'Rail Madad details synced to sheet successfully.',
                    background: 'var(--surface)',
                    color: 'var(--text-main)',
                    confirmButtonColor: '#10b981'
                });
            }
            return true;
        } else {
            throw new Error(result.message || 'Failed to save to sheet');
        }
    } catch (err) {
        Swal.fire({
            icon: 'error',
            title: 'Save Failed',
            text: err.message || 'Error syncing Rail Madad details to sheet.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return false;
    } finally {
        if (btn) {
            btn.disabled = false;
            if (btnText) btnText.textContent = '💾 Save Details to Sheet';
            if (spinner) spinner.classList.add('hidden');
        }
    }
}
window.saveRailMadadFeedbackDetails = saveRailMadadFeedbackDetails;

async function generateRailMadadFeedbackPdf() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
        Swal.fire({
            icon: 'error',
            title: 'PDF Library Not Loaded',
            text: 'Please check your internet connection and refresh the app.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    const date = document.getElementById('rmReportDateInput') ? document.getElementById('rmReportDateInput').value.trim() : '';
    const rake = document.getElementById('rmReportRakeSelect') ? document.getElementById('rmReportRakeSelect').value.trim() : '';
    const train = getRmReportTrainValue();
    const supervisor = document.getElementById('rmEditorSupervisorInput') ? document.getElementById('rmEditorSupervisorInput').value.trim() : '';

    if (!date || !rake || !train) {
        Swal.fire({
            icon: 'warning',
            title: 'Missing Basic Details',
            text: 'Please ensure Date, Rake No, and Train No are selected.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    if (!supervisor) {
        Swal.fire({
            icon: 'warning',
            title: 'SSE Name Required',
            text: 'Please enter the Name of the SSE before generating the PDF report.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        const sseInput = document.getElementById('rmEditorSupervisorInput');
        if (sseInput) {
            sseInput.focus();
            sseInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
    }

    if (!rmReportEditorCards || rmReportEditorCards.length === 0) {
        Swal.fire({
            icon: 'warning',
            title: 'No Complaints to Export',
            text: 'Please add or load at least one Rail Madad complaint to generate the report.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    // Allow to generate PDF only if data is saved in Google Sheet
    // If previous data was loaded and no change was made, it is already saved so generate PDF directly without demanding to save
    if (!isRmEditorSaved()) {
        const confirmSave = await Swal.fire({
            icon: 'info',
            title: 'Save Required Before Generating PDF',
            text: 'Please save your feedback details to Google Sheet before generating the PDF report.',
            showCancelButton: true,
            confirmButtonText: '💾 Save & Generate PDF',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#10b981',
            cancelButtonColor: '#64748b',
            background: 'var(--surface)',
            color: 'var(--text-main)'
        });

        if (!confirmSave.isConfirmed) {
            return; // Only allow generating PDF if data is saved
        }

        const saved = await saveRailMadadFeedbackDetails(true);
        if (!saved) {
            return; // Stop if saving failed
        }
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const marginX = 12;
    const contentWidth = pageWidth - (marginX * 2);

    const cleanStr = (s) => String(s || '').replace(/[\u00A0\u202F\u200B]/g, ' ');

    const hasVfsRoboto = Boolean(window.pdfMake && window.pdfMake.vfs && window.pdfMake.vfs['Roboto-Regular.ttf']);
    let fontName = 'helvetica';
    if (hasVfsRoboto) {
        try {
            doc.addFileToVFS('Roboto-Regular.ttf', window.pdfMake.vfs['Roboto-Regular.ttf']);
            doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
            if (window.pdfMake.vfs['Roboto-Medium.ttf']) {
                doc.addFileToVFS('Roboto-Medium.ttf', window.pdfMake.vfs['Roboto-Medium.ttf']);
                doc.addFont('Roboto-Medium.ttf', 'Roboto', 'bold');
            }
            fontName = 'Roboto';
        } catch (e) {
            fontName = 'helvetica';
        }
    }

    const now = new Date();
    const timestampStr = formatToDDMMYYYY(now) + ' ' + now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    function drawPageHeader() {
        doc.setFillColor(15, 23, 42); // Navy
        doc.rect(0, 0, pageWidth, 24, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont(fontName, 'bold');
        doc.setFontSize(13);
        doc.text('VANDE BHARAT - RAIL MADAD COMPLAINT FEEDBACK REPORT', marginX, 11);
        doc.setFont(fontName, 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(148, 163, 184);
        doc.text(`South Western Railway  |  SBC Coaching Depot  |  Generated: ${timestampStr}`, marginX, 18);
    }

    function drawPageFooter(pageNum, totalPages) {
        doc.setFont(fontName, 'normal');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(`Page ${pageNum} of ${totalPages}`, pageWidth - marginX - 18, pageHeight - 8);
        doc.text('Vande Bharat Escorting & Depot Maintenance Management System', marginX, pageHeight - 8);
    }

    const totalComplaints = rmReportEditorCards.length;

    // Put ONE COMPLAINT PER PAGE
    rmReportEditorCards.forEach((c, i) => {
        if (i > 0) {
            doc.addPage();
        }

        drawPageHeader();

        // 1. Header Table in exact requested order:
        // Date of Journey, Train No, Rake No, Number of Complaints, Name of the SSE
        doc.autoTable({
            startY: 28,
            margin: { left: marginX, right: marginX },
            theme: 'grid',
            styles: { font: fontName },
            head: [['Date of Journey', 'Train No', 'Rake No', 'Number of Complaints', 'Name of the SSE']],
            body: [[
                cleanStr(date),
                cleanStr(train),
                cleanStr(rake),
                String(totalComplaints),
                cleanStr(supervisor) || '-'
            ]],
            headStyles: {
                font: fontName,
                fillColor: [180, 83, 9], // Amber/Dark Orange for Rail Madad
                textColor: 255,
                fontStyle: 'bold',
                fontSize: 9,
                cellPadding: 3
            },
            bodyStyles: {
                font: fontName,
                fontSize: 9.5,
                fontStyle: 'bold',
                textColor: [15, 23, 42],
                cellPadding: 3.5
            }
        });

        let currentY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : 48) + 6;

        // Complaint Item Banner
        doc.setFillColor(30, 41, 59);
        doc.roundedRect(marginX, currentY, contentWidth, 7.5, 1.5, 1.5, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont(fontName, 'bold');
        doc.setFontSize(9.5);
        const coachPart = c.CoachNo ? `  |  Coach: ${cleanStr(c.CoachNo)}${c.SeatNo ? ` (Seat: ${cleanStr(c.SeatNo)})` : ''}` : '';
        doc.text(`Complaint Item #${i + 1} of ${totalComplaints}${coachPart}`, marginX + 3.5, currentY + 5.2);
        if (c.RMReferenceNo) {
            doc.setFont(fontName, 'normal');
            doc.setFontSize(8.5);
            doc.setTextColor(251, 191, 36);
            doc.text(`RM Ref: ${cleanStr(c.RMReferenceNo)}`, pageWidth - marginX - 4, currentY + 5.2, { align: 'right' });
        }

        currentY += 10;

        // 2. Complaint details in exact requested order:
        // RM reference number, Coach Number, main category, sub category, complaint description, enroute attention remarks, depot attention remarks
        const rows = [
            ['RM Reference Number:', cleanStr(c.RMReferenceNo || '-')],
            ['Coach Number:', cleanStr(c.CoachNo || '-') + (c.SeatNo ? ` (Seat: ${cleanStr(c.SeatNo)})` : '')],
            ['Main Category:', cleanStr(c.MainCategory || '-')],
            ['Sub Category:', cleanStr(c.SubCategory || '-')],
            ['Complaint Description:', cleanStr(c.ComplaintDescription || 'No description provided')],
            ['Enroute Attention Remarks:', cleanStr(c.ActionTaken || 'Not recorded enroute')],
            ['Depot Attention Remarks:', cleanStr(c.DepotAttention || c.PitlineAttention || 'Inspected, attended, and verified at SBC Depot.')]
        ];

        doc.autoTable({
            startY: currentY,
            margin: { left: marginX, right: marginX },
            theme: 'grid',
            styles: { font: fontName, fontSize: 8.8, cellPadding: 2.8 },
            columnStyles: {
                0: { cellWidth: 52, fontStyle: 'bold', textColor: [30, 41, 59], fillColor: [241, 245, 249] },
                1: { textColor: [15, 23, 42] }
            },
            body: rows,
            didParseCell: function (data) {
                // Highlight Depot Attention Remarks (index 6)
                if (data.row.index === 6) {
                    if (data.column.index === 0) {
                        data.cell.styles.textColor = [3, 105, 161];
                        data.cell.styles.fillColor = [224, 242, 254];
                    } else {
                        data.cell.styles.fillColor = [240, 249, 255];
                        data.cell.styles.fontStyle = 'bold';
                        data.cell.styles.textColor = [12, 74, 110];
                    }
                } else if (data.row.index === 5) { // Enroute Attention Remarks (index 5)
                    if (data.column.index === 0) {
                        data.cell.styles.textColor = [4, 120, 87];
                        data.cell.styles.fillColor = [236, 253, 245];
                    } else {
                        data.cell.styles.fillColor = [240, 253, 244];
                    }
                }
            }
        });

        currentY = doc.lastAutoTable.finalY + 5;

        // Calculate dimensions preserving original image aspect ratio
        function getImageAspectDims(p, maxW, maxH) {
            let w = p.width;
            let h = p.height;
            if (!w || !h) {
                try {
                    const props = doc.getImageProperties(p.dataUrl);
                    if (props && props.width && props.height) {
                        w = props.width;
                        h = props.height;
                    }
                } catch (e) {
                    w = 4;
                    h = 3;
                }
            }
            if (!w || !h || w <= 0 || h <= 0) {
                w = 4;
                h = 3;
            }
            const ratio = w / h;
            let fitW = maxW;
            let fitH = fitW / ratio;
            if (fitH > maxH) {
                fitH = maxH;
                fitW = fitH * ratio;
            }
            return { w: fitW, h: fitH };
        }

        // Photo drawing helper preserving natural aspect ratio and keeping heading with photos
        function drawPhotoGroup(groupTitle, photos, titleColorRgb) {
            if (!photos || photos.length === 0) return;

            // Calculate height of the first photo / photo row before drawing heading
            let firstRowH = 0;
            if (photos.length === 1) {
                const dims = getImageAspectDims(photos[0], 110, 75);
                firstRowH = dims.h;
            } else {
                const dims1 = getImageAspectDims(photos[0], 88, 65);
                const dims2 = photos[1] ? getImageAspectDims(photos[1], 88, 65) : null;
                firstRowH = Math.max(dims1.h, dims2 ? dims2.h : 0);
            }

            // If heading (6mm) + first photo (firstRowH) won't fit on this page, start fresh on next page
            if (currentY + 6 + firstRowH > pageHeight - 15) {
                doc.addPage();
                drawPageHeader();
                currentY = 30;
            }

            // Draw group heading
            doc.setFont(fontName, 'bold');
            doc.setFontSize(9);
            doc.setTextColor(titleColorRgb[0], titleColorRgb[1], titleColorRgb[2]);
            doc.text(`${groupTitle} (${photos.length} photo${photos.length === 1 ? '' : 's'}):`, marginX, currentY);
            currentY += 4.5;

            // Single photo: display with generous dimensions
            if (photos.length === 1) {
                const p = photos[0];
                const dims = getImageAspectDims(p, 110, 75);
                try {
                    doc.addImage(p.dataUrl, 'JPEG', marginX, currentY, dims.w, dims.h);
                    doc.setDrawColor(203, 213, 225);
                    doc.rect(marginX, currentY, dims.w, dims.h);
                } catch (e) {
                    console.warn('Failed to add image to PDF:', e);
                }
                currentY += dims.h + 6;
                return;
            }

            // 2 or more photos: arrange in pairs keeping exact aspect ratio
            const slotW = 88;
            const maxSlotH = 65;
            const gap = 8;

            for (let pIdx = 0; pIdx < photos.length; pIdx += 2) {
                const p1 = photos[pIdx];
                const p2 = photos[pIdx + 1];

                const dims1 = getImageAspectDims(p1, slotW, maxSlotH);
                const dims2 = p2 ? getImageAspectDims(p2, slotW, maxSlotH) : null;
                const rowH = Math.max(dims1.h, dims2 ? dims2.h : 0);

                // Check page fit for subsequent rows (pIdx > 0)
                if (pIdx > 0 && currentY + rowH + 6 > pageHeight - 15) {
                    doc.addPage();
                    drawPageHeader();
                    currentY = 30;
                }

                try {
                    doc.addImage(p1.dataUrl, 'JPEG', marginX, currentY, dims1.w, dims1.h);
                    doc.setDrawColor(203, 213, 225);
                    doc.rect(marginX, currentY, dims1.w, dims1.h);
                } catch (e) {
                    console.warn('Failed to add image 1 to PDF:', e);
                }

                if (p2 && dims2) {
                    try {
                        const x2 = marginX + slotW + gap;
                        doc.addImage(p2.dataUrl, 'JPEG', x2, currentY, dims2.w, dims2.h);
                        doc.setDrawColor(203, 213, 225);
                        doc.rect(x2, currentY, dims2.w, dims2.h);
                    } catch (e) {
                        console.warn('Failed to add image 2 to PDF:', e);
                    }
                }

                currentY += rowH + 6;
            }
        }

        // 7. Passenger Feedback Photo
        drawPhotoGroup('Passenger Feedback Photo', c.passengerFeedbackPhotos || [], [180, 83, 9]);

        // 8. Before Attention Photo
        drawPhotoGroup('Before Attention Photo', c.attentionPhotos || [], [5, 150, 105]);

        // 9. After Attention Photo
        const allAfterAttention = (c.supportingPhotos || []).concat((!c.passengerFeedbackPhotos?.length && !c.attentionPhotos?.length && !c.supportingPhotos?.length && c.photos?.length) ? c.photos : []);
        drawPhotoGroup('After Attention Photo', allAfterAttention, [109, 40, 217]);
    });

    const totalPages = doc.internal.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
        doc.setPage(p);
        drawPageFooter(p, totalPages);
    }

    const safeTrain = String(train || '').replace(/[^a-zA-Z0-9_-]+/g, '-');
    const safeRake = String(rake || '').replace(/[^a-zA-Z0-9_-]+/g, '-');
    const fileName = `Rail_Madad_Feedback_${safeRake}_${safeTrain}_${date}.pdf`;

    let pdfBlob;
    if (hasVfsRoboto) {
        pdfBlob = doc.output('blob');
    } else {
        const rawString = doc.output();
        const patchedString = rawString.replace(/\/FirstChar 32\r?\n\/LastChar 255\r?\n/g, '');
        const bytes = new Uint8Array(patchedString.length);
        for (let i = 0; i < patchedString.length; i++) {
            bytes[i] = patchedString.charCodeAt(i) & 0xff;
        }
        pdfBlob = new Blob([bytes], { type: 'application/pdf' });
    }
    const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });

    generatedPdfState.blob = pdfBlob;
    generatedPdfState.file = pdfFile;
    generatedPdfState.fileName = fileName;
    generatedPdfState.summaryText =
        `VB Rail Madad Feedback Report\nDate: ${date}\nRake: ${rake} | Train: ${train}\n` +
        `Supervisor: ${supervisor || '-'}\nTotal Complaints Addressed: ${rmReportEditorCards.length}`;

    openGeneratedPdfPreview(fileName, pdfBlob);
}
window.generateRailMadadFeedbackPdf = generateRailMadadFeedbackPdf;

// ============================================================================
// SETTINGS SCREEN & DROPDOWN CATEGORIES MANAGEMENT
// ============================================================================
let currentSettingsPassword = "";
let settingsEditState = {
    activeCategory: 'mainCategories',
    mainCategories: [],
    subCategories: [],
    defectCategories: [],
    detentionCategories: [],
    staffTokens: [],
    maintenanceCategories: {},
    selectedMaintMainCat: 'Interior',
    hasUnsavedChanges: false
};

const CATEGORY_CONFIG = {
    mainCategories: {
        title: 'RM complaint main category',
        subtitle: 'Values stored in "drop down data" sheet (Column C)',
        placeholder: 'e.g. Coach Cleanliness, Water Availability...',
        cacheKey: 'mainCategories'
    },
    subCategories: {
        title: 'Sub category',
        subtitle: 'Values stored in "drop down data" sheet (Column D)',
        placeholder: 'e.g. Tap Leaking, Window/Door Broken...',
        cacheKey: 'subCategories'
    },
    defectCategories: {
        title: 'defect category',
        subtitle: 'Values stored in "drop down data" sheet (Column E)',
        placeholder: 'e.g. IC door, Plug door, CCTV, Propulsion...',
        cacheKey: 'defectCategories'
    },
    detentionCategories: {
        title: 'Detention category',
        subtitle: 'Values stored in "drop down data" sheet (Column F)',
        placeholder: 'e.g. Air Brake, Plug door, Undergear...',
        cacheKey: 'detentionCategories'
    },
    maintenanceCategories: {
        title: 'Maintenance Defect Sub Category',
        subtitle: 'Values stored in "Maintenance Categories" sheet',
        placeholder: 'e.g. Passenger Seat, AC Blower, Brake Disc...',
        cacheKey: 'maintenanceCategories'
    },
    staffTokens: {
        title: 'Staff Token Numbers',
        subtitle: 'Values stored in "drop down data" sheet (Staff Token No)',
        placeholder: 'e.g. 921, 305, 469...',
        cacheKey: 'staffTokens'
    },
    makeList: {
        title: 'Rake Assembly & Sub-Assembly Make List',
        subtitle: 'Define component makes for each Rake (stored in "Rake Make List" sheet)',
        placeholder: '',
        cacheKey: 'rakeMakes'
    }
};

async function openSettingsPrompt() {
    const { value: pass } = await Swal.fire({
        title: 'Settings Access',
        html: '<p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 0.5rem;">Enter the Settings password (stored in cell A3 of "pass" sheet):</p>',
        input: 'password',
        inputPlaceholder: 'Settings password',
        inputAttributes: {
            autocapitalize: 'off',
            autocorrect: 'off'
        },
        showCancelButton: true,
        confirmButtonText: 'Unlock Settings',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#f59e0b',
        cancelButtonColor: 'rgba(255, 255, 255, 0.1)',
        background: 'var(--surface)',
        color: 'var(--text-main)',
        showLoaderOnConfirm: true,
        preConfirm: async (enteredPassword) => {
            if (!enteredPassword || !enteredPassword.trim()) {
                Swal.showValidationMessage('Please enter the Settings password');
                return false;
            }
            try {
                const targetUrl = ARRIVAL_REPORT_WEB_APP_URL || OLD_WEB_APP_URL;
                const verifyUrl = `${targetUrl}?action=verify_settings_password&settings_password=${encodeURIComponent(enteredPassword.trim())}`;
                const res = await fetch(verifyUrl);
                const result = await res.json();
                if (result && result.status === 'success') {
                    return enteredPassword.trim();
                } else {
                    Swal.showValidationMessage(result.message || 'Incorrect Settings password (verified from cell A3)');
                    return false;
                }
            } catch (err) {
                Swal.showValidationMessage('Verification error: ' + (err.message || 'Network error'));
                return false;
            }
        },
        allowOutsideClick: () => !Swal.isLoading()
    });

    if (pass) {
        currentSettingsPassword = pass;
        openSettingsScreen();
    }
}

function openSettingsScreen() {
    pushNavState({ screen: 'settings' });
    hideAllScreens();
    const settingsScreen = document.getElementById('settingsScreen');
    if (settingsScreen) {
        settingsScreen.style.display = 'flex';
        initSettingsState();
        fetchRakeMakes();
        renderSettingsView();
        refreshManualsCacheStats();
    }
}

function initSettingsState() {
    settingsEditState.mainCategories = [...(cachedDropdownData.mainCategories || DEFAULT_DROPDOWN_DATA.mainCategories)];
    settingsEditState.subCategories = [...(cachedDropdownData.subCategories || DEFAULT_DROPDOWN_DATA.subCategories)];
    settingsEditState.defectCategories = [...(cachedDropdownData.defectCategories || DEFAULT_DROPDOWN_DATA.defectCategories)];
    settingsEditState.detentionCategories = [...(cachedDropdownData.detentionCategories || DEFAULT_DROPDOWN_DATA.detentionCategories)];
    settingsEditState.staffTokens = [...(cachedDropdownData.staffTokens || DEFAULT_DROPDOWN_DATA.staffTokens || DEFAULT_STAFF_TOKENS)];
    settingsEditState.staffTokens.sort((a, b) => {
        const numA = parseInt(a, 10);
        const numB = parseInt(b, 10);
        if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
        return String(a).localeCompare(String(b));
    });
    settingsEditState.maintenanceCategories = JSON.parse(JSON.stringify(cachedMaintenanceCategories || DEFAULT_MAINTENANCE_CATEGORIES));
    const mainKeys = Object.keys(settingsEditState.maintenanceCategories);
    if (!settingsEditState.selectedMaintMainCat || !settingsEditState.maintenanceCategories[settingsEditState.selectedMaintMainCat]) {
        settingsEditState.selectedMaintMainCat = mainKeys.length > 0 ? mainKeys[0] : 'Interior';
    }
    settingsEditState.hasUnsavedChanges = false;
}

function switchSettingsTab(catKey) {
    if (!CATEGORY_CONFIG[catKey]) return;
    settingsEditState.activeCategory = catKey;
    renderSettingsView();
}
window.switchSettingsTab = switchSettingsTab;

function populateMaintSettingsMainSelect() {
    const select = document.getElementById('maintSettingsMainSelect');
    if (!select) return;
    const cats = Object.keys(settingsEditState.maintenanceCategories || {});
    if (cats.length === 0) {
        cats.push('Interior', 'UG - Air', 'Propulsion');
    }
    const currentVal = settingsEditState.selectedMaintMainCat || cats[0];
    select.innerHTML = cats.map(c => `<option value="${escapeHtml(c)}" ${c === currentVal ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('');
    settingsEditState.selectedMaintMainCat = select.value;
}

function handleMaintSettingsMainCatChange() {
    const select = document.getElementById('maintSettingsMainSelect');
    if (!select) return;
    settingsEditState.selectedMaintMainCat = select.value;
    renderSettingsView();
}
window.handleMaintSettingsMainCatChange = handleMaintSettingsMainCatChange;

async function addNewMainCategoryPrompt() {
    const { value: newCat } = await Swal.fire({
        title: 'Add Defect Main Category',
        text: 'Enter the name of the new defect main category:',
        input: 'text',
        inputPlaceholder: 'e.g. Electrical, HVAC, Pantry...',
        showCancelButton: true,
        confirmButtonText: 'Add Category',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#10b981',
        background: 'var(--surface)',
        color: 'var(--text-main)',
        inputValidator: (value) => {
            if (!value || !value.trim()) return 'Main Category name cannot be empty';
            const trimmed = value.trim();
            const existing = Object.keys(settingsEditState.maintenanceCategories || {});
            if (existing.some(k => k.toLowerCase() === trimmed.toLowerCase())) {
                return `Category "${trimmed}" already exists`;
            }
        }
    });

    if (newCat && newCat.trim()) {
        const trimmed = newCat.trim();
        if (!settingsEditState.maintenanceCategories[trimmed]) {
            settingsEditState.maintenanceCategories[trimmed] = [];
        }
        settingsEditState.selectedMaintMainCat = trimmed;
        settingsEditState.hasUnsavedChanges = true;
        renderSettingsView();
    }
}
window.addNewMainCategoryPrompt = addNewMainCategoryPrompt;

function renderSettingsView() {
    const activeCat = settingsEditState.activeCategory;
    const config = CATEGORY_CONFIG[activeCat];
    if (!config) return;

    // Update tab buttons
    document.querySelectorAll('.settings-tab-btn').forEach(btn => {
        if (btn.id === `tab-${activeCat}`) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    const standardView = document.getElementById('standardCategoriesView');
    const makeListView = document.getElementById('makeListView');
    const saveBtnText = document.getElementById('saveCategoriesBtnText');

    if (activeCat === 'makeList') {
        if (standardView) standardView.style.display = 'none';
        if (makeListView) makeListView.style.display = 'block';
        if (saveBtnText) saveBtnText.textContent = 'Save Make List to Google Sheet';
        renderMakeListView();
        return;
    } else {
        if (standardView) standardView.style.display = 'block';
        if (makeListView) makeListView.style.display = 'none';
        if (saveBtnText) saveBtnText.textContent = 'Save Categories to Google Sheet';
    }

    // Update header & count
    const parentBox = document.getElementById('maintCategoryParentBox');
    const titleEl = document.getElementById('currentCategoryTitle');
    const subEl = document.getElementById('currentCategorySubtitle');
    const inputEl = document.getElementById('newCategoryInput');
    const countEl = document.getElementById('categoryItemCount');
    const listEl = document.getElementById('categoryItemsList');
    const statusEl = document.getElementById('settingsSaveStatus');

    let items = [];

    if (activeCat === 'maintenanceCategories') {
        if (parentBox) parentBox.style.display = 'block';
        populateMaintSettingsMainSelect();
        const mainCat = settingsEditState.selectedMaintMainCat;
        items = (settingsEditState.maintenanceCategories && settingsEditState.maintenanceCategories[mainCat]) || [];
        if (titleEl) titleEl.textContent = `Defect Sub Category (${mainCat})`;
        if (subEl) subEl.textContent = `Subcategories for "${mainCat}" stored in "Maintenance Categories" sheet`;
        if (inputEl) {
            inputEl.placeholder = `New subcategory under ${mainCat}...`;
            inputEl.value = '';
        }
    } else {
        if (parentBox) parentBox.style.display = 'none';
        items = settingsEditState[activeCat] || [];
        if (titleEl) titleEl.textContent = config.title;
        if (subEl) subEl.textContent = config.subtitle;
        if (inputEl) {
            inputEl.placeholder = config.placeholder;
            inputEl.value = '';
        }
    }

    if (countEl) {
        countEl.textContent = `${items.length} ${items.length === 1 ? 'item' : 'items'}`;
    }

    // Render list
    if (listEl) {
        if (items.length === 0) {
            listEl.innerHTML = '<div class="settings-empty-notice">No items in this category. Type above and click "+ Add" to create one.</div>';
        } else {
            listEl.innerHTML = items.map((item, idx) => `
                <div class="settings-item-row" data-index="${idx}">
                    <span class="settings-item-index">${idx + 1}.</span>
                    <span class="settings-item-name">${escapeHtml(item)}</span>
                    <div class="settings-item-actions">
                        <button type="button" class="item-action-btn edit-btn" title="Edit name" onclick="editCategoryItem(${idx})">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                        </button>
                        <button type="button" class="item-action-btn delete-btn" title="Delete" onclick="deleteCategoryItem(${idx})">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"/>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                                <line x1="10" y1="11" x2="10" y2="17"/>
                                <line x1="14" y1="11" x2="14" y2="17"/>
                            </svg>
                        </button>
                    </div>
                </div>
            `).join('');
        }
    }

    if (statusEl) {
        if (settingsEditState.hasUnsavedChanges) {
            statusEl.innerHTML = '<span style="color: #fbbf24; font-weight: 600;">● Unsaved changes in categories</span>';
        } else {
            statusEl.innerHTML = activeCat === 'maintenanceCategories'
                ? '<span style="color: var(--text-muted);">Synced with Google Sheet "Maintenance Categories"</span>'
                : '<span style="color: var(--text-muted);">Synced with Google Sheet "drop down data"</span>';
        }
    }
}
window.renderSettingsView = renderSettingsView;

function addCurrentCategoryItem() {
    const inputEl = document.getElementById('newCategoryInput');
    if (!inputEl) return;
    const val = inputEl.value.trim();
    if (!val) {
        Swal.fire({
            icon: 'warning',
            title: 'Empty Field',
            text: 'Please enter a name for the category item.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: '#f59e0b'
        });
        return;
    }

    const activeCat = settingsEditState.activeCategory;
    let list;
    if (activeCat === 'maintenanceCategories') {
        const mainCat = settingsEditState.selectedMaintMainCat;
        if (!settingsEditState.maintenanceCategories[mainCat]) {
            settingsEditState.maintenanceCategories[mainCat] = [];
        }
        list = settingsEditState.maintenanceCategories[mainCat];
    } else {
        list = settingsEditState[activeCat];
    }

    if (list.some(item => item.trim().toLowerCase() === val.toLowerCase())) {
        Swal.fire({
            icon: 'info',
            title: 'Already Exists',
            text: `"${val}" is already present in this category.`,
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: '#f59e0b'
        });
        return;
    }

    list.push(val);
    if (activeCat === 'staffTokens') {
        settingsEditState.staffTokens.sort((a, b) => {
            const numA = parseInt(a, 10);
            const numB = parseInt(b, 10);
            if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
            return String(a).localeCompare(String(b));
        });
    }
    settingsEditState.hasUnsavedChanges = true;
    inputEl.value = '';
    renderSettingsView();
}
window.addCurrentCategoryItem = addCurrentCategoryItem;

async function editCategoryItem(index) {
    const activeCat = settingsEditState.activeCategory;
    let list;
    if (activeCat === 'maintenanceCategories') {
        const mainCat = settingsEditState.selectedMaintMainCat;
        list = settingsEditState.maintenanceCategories[mainCat] || [];
    } else {
        list = settingsEditState[activeCat];
    }
    if (index < 0 || index >= list.length) return;

    const currentText = list[index];

    const { value: updatedText } = await Swal.fire({
        title: 'Edit Category Item',
        input: 'text',
        inputValue: currentText,
        inputPlaceholder: 'Enter updated item name',
        showCancelButton: true,
        confirmButtonText: 'Update',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#f59e0b',
        background: 'var(--surface)',
        color: 'var(--text-main)',
        inputValidator: (value) => {
            if (!value || !value.trim()) {
                return 'Item name cannot be empty';
            }
        }
    });

    if (updatedText && updatedText.trim() && updatedText.trim() !== currentText) {
        const trimmed = updatedText.trim();
        if (list.some((item, i) => i !== index && item.trim().toLowerCase() === trimmed.toLowerCase())) {
            Swal.fire({
                icon: 'warning',
                title: 'Duplicate Item',
                text: `"${trimmed}" already exists in this category.`,
                background: 'var(--surface)',
                color: 'var(--text-main)',
                confirmButtonColor: '#f59e0b'
            });
            return;
        }

        list[index] = trimmed;
        if (activeCat === 'staffTokens') {
            settingsEditState.staffTokens.sort((a, b) => {
                const numA = parseInt(a, 10);
                const numB = parseInt(b, 10);
                if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
                return String(a).localeCompare(String(b));
            });
        }
        settingsEditState.hasUnsavedChanges = true;
        renderSettingsView();
    }
}
window.editCategoryItem = editCategoryItem;

async function deleteCategoryItem(index) {
    const activeCat = settingsEditState.activeCategory;
    let list;
    if (activeCat === 'maintenanceCategories') {
        const mainCat = settingsEditState.selectedMaintMainCat;
        list = settingsEditState.maintenanceCategories[mainCat] || [];
    } else {
        list = settingsEditState[activeCat];
    }
    if (index < 0 || index >= list.length) return;

    const currentText = list[index];

    const result = await Swal.fire({
        title: 'Remove Item?',
        html: `Are you sure you want to remove <strong>"${escapeHtml(currentText)}"</strong>?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Remove',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#ef4444',
        background: 'var(--surface)',
        color: 'var(--text-main)'
    });

    if (result.isConfirmed) {
        list.splice(index, 1);
        settingsEditState.hasUnsavedChanges = true;
        renderSettingsView();
    }
}
window.deleteCategoryItem = deleteCategoryItem;

// ============================================================================
// MAKE LIST SETTINGS TAB LOGIC
// ============================================================================
function getMakeListRakes() {
    const fromDropdown = (cachedDropdownData.rakeNos && cachedDropdownData.rakeNos.length > 0)
        ? cachedDropdownData.rakeNos
        : DEFAULT_DROPDOWN_DATA.rakeNos;
    const defaults = ["IC2008", "IC2015", "IC2021", "IC2006", "IC2029", "IC2058", "IC2059"];
    return Array.from(new Set([...fromDropdown, ...defaults]));
}

let selectedMakeListRake = '';

function renderMakeListView() {
    const rakeSelect = document.getElementById('makeListRakeSelect');
    const container = document.getElementById('makeListAssembliesContainer');
    const countBadge = document.getElementById('makeListItemCount');
    if (!container) return;

    const rakes = getMakeListRakes();
    if (!selectedMakeListRake || !rakes.includes(selectedMakeListRake)) {
        selectedMakeListRake = rakes[0] || 'IC2008';
    }

    if (rakeSelect) {
        rakeSelect.innerHTML = rakes.map(r => `<option value="${escapeHtml(r)}" ${r === selectedMakeListRake ? 'selected' : ''}>${escapeHtml(r)}</option>`).join('');
    }

    const categories = cachedMaintenanceCategories || DEFAULT_MAINTENANCE_CATEGORIES;
    const mainCats = Object.keys(categories);
    // Sort with Interior, Propulsion, UG- Air first
    const priorityOrder = ['Interior', 'Propulsion', 'UG- Air', 'UG - Air'];
    mainCats.sort((a, b) => {
        const idxA = priorityOrder.findIndex(p => p.toLowerCase() === a.toLowerCase());
        const idxB = priorityOrder.findIndex(p => p.toLowerCase() === b.toLowerCase());
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;
        return a.localeCompare(b);
    });

    const getIcon = (cat) => {
        const c = cat.toLowerCase();
        if (c.includes('interior')) return '🚪';
        if (c.includes('propulsion')) return '⚡';
        if (c.includes('ug') || c.includes('air')) return '🛞';
        return '🔧';
    };

    let totalMakesCount = 0;
    let html = '';

    mainCats.forEach(mainCat => {
        const subs = categories[mainCat] || [];
        const validSubs = subs.filter(s => s && s.toLowerCase() !== 'others' && s.toLowerCase() !== 'other');
        if (validSubs.length === 0) return;

        let subCardsHtml = '';
        validSubs.forEach(sub => {
            const currentMake = getRakeMake(selectedMakeListRake, mainCat, sub);
            if (currentMake) totalMakesCount++;

            subCardsHtml += `
                <div class="make-item-row">
                    <div class="make-item-subname">
                        <span>${escapeHtml(sub)}</span>
                    </div>
                    <input type="text" 
                           class="make-item-input" 
                           data-main="${escapeHtml(mainCat)}" 
                           data-sub="${escapeHtml(sub)}" 
                           placeholder="Enter make (e.g. Faiveley, Knorr, Medha...)" 
                           value="${escapeHtml(currentMake)}"
                           oninput="handleMakeInputChange()">
                </div>
            `;
        });

        html += `
            <div class="make-assembly-card">
                <div class="make-assembly-header">
                    <h3 class="make-assembly-title">
                        <span>${getIcon(mainCat)}</span>
                        <span>${escapeHtml(mainCat)}</span>
                    </h3>
                    <span class="make-assembly-badge">${validSubs.length} sub-assemblies</span>
                </div>
                <div class="make-sub-grid">
                    ${subCardsHtml}
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
    if (countBadge) {
        countBadge.textContent = `${totalMakesCount} make${totalMakesCount === 1 ? '' : 's'} defined`;
    }
}
window.renderMakeListView = renderMakeListView;

function handleMakeListRakeChange() {
    const rakeSelect = document.getElementById('makeListRakeSelect');
    if (!rakeSelect) return;
    selectedMakeListRake = rakeSelect.value;
    renderMakeListView();
}
window.handleMakeListRakeChange = handleMakeListRakeChange;

function handleMakeInputChange() {
    settingsEditState.hasUnsavedChanges = true;
    updateMakeListCountBadge();
}
window.handleMakeInputChange = handleMakeInputChange;

function updateMakeListCountBadge() {
    const countBadge = document.getElementById('makeListItemCount');
    if (!countBadge) return;
    const inputs = document.querySelectorAll('#makeListAssembliesContainer .make-item-input');
    let filled = 0;
    inputs.forEach(inp => {
        if (inp.value && inp.value.trim()) filled++;
    });
    countBadge.textContent = `${filled} make${filled === 1 ? '' : 's'} defined`;
}

async function saveMakeListToSheet() {
    if (!currentSettingsPassword) {
        await openSettingsPrompt();
        if (!currentSettingsPassword) return;
    }

    const rakeSelect = document.getElementById('makeListRakeSelect');
    const rake = rakeSelect ? rakeSelect.value.trim() : selectedMakeListRake;
    if (!rake) {
        Swal.fire({
            icon: 'warning',
            title: 'No Rake Selected',
            text: 'Please select a Rake Number before saving.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    const saveBtn = document.getElementById('saveCategoriesBtn');
    const btnText = document.getElementById('saveCategoriesBtnText');
    const spinner = saveBtn ? saveBtn.querySelector('.spinner') : null;
    const statusEl = document.getElementById('settingsSaveStatus');

    if (saveBtn) saveBtn.disabled = true;
    if (btnText) btnText.textContent = 'Saving Make List to Google Sheet...';
    if (spinner) spinner.classList.remove('hidden');

    try {
        const inputs = document.querySelectorAll('#makeListAssembliesContainer .make-item-input');
        const rakeMakesMap = {};

        inputs.forEach(inp => {
            const mainCat = inp.dataset.main;
            const subCat = inp.dataset.sub;
            const val = inp.value.trim();
            if (mainCat && subCat) {
                if (!rakeMakesMap[mainCat]) rakeMakesMap[mainCat] = {};
                if (val) {
                    rakeMakesMap[mainCat][subCat] = val;
                }
            }
        });

        // Update local cache
        if (!cachedRakeMakes[rake]) cachedRakeMakes[rake] = {};
        cachedRakeMakes[rake] = rakeMakesMap;
        try {
            localStorage.setItem('vb_rake_makes', JSON.stringify(cachedRakeMakes));
        } catch (e) { }

        const targetUrl = ARRIVAL_REPORT_WEB_APP_URL || OLD_WEB_APP_URL;
        const payload = {
            action: 'save_rake_makes',
            password: currentPassword,
            settingsPassword: currentSettingsPassword,
            rakeNo: rake,
            makes: rakeMakesMap
        };

        const response = await fetch(targetUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'text/plain;charset=utf-8'
            },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (result && result.status === 'success') {
            settingsEditState.hasUnsavedChanges = false;
            updateMakeListCountBadge();
            if (statusEl) {
                statusEl.textContent = `✓ Make list for ${rake} saved successfully!`;
                statusEl.style.color = '#10b981';
            }
            Swal.fire({
                icon: 'success',
                title: 'Make List Saved!',
                text: `Component makes for ${rake} saved to "Rake Make List" sheet and cached locally.`,
                background: 'var(--surface)',
                color: 'var(--text-main)',
                confirmButtonColor: '#10b981'
            });
        } else if (result && result.status === 'unauthorized') {
            Swal.fire({
                icon: 'error',
                title: 'Unauthorized',
                text: result.message || 'Incorrect Settings password.',
                background: 'var(--surface)',
                color: 'var(--text-main)',
                confirmButtonColor: '#ef4444'
            });
            currentSettingsPassword = '';
        } else {
            throw new Error(result.message || 'Unknown save error');
        }
    } catch (err) {
        if (statusEl) {
            statusEl.textContent = 'Error saving make list: ' + err.message;
            statusEl.style.color = '#ef4444';
        }
        Swal.fire({
            icon: 'error',
            title: 'Save Failed',
            text: 'Could not save to Google Sheets: ' + (err.message || 'Network error'),
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: '#ef4444'
        });
    } finally {
        if (saveBtn) saveBtn.disabled = false;
        if (btnText) btnText.textContent = 'Save Make List to Google Sheet';
        if (spinner) spinner.classList.add('hidden');
    }
}
window.saveMakeListToSheet = saveMakeListToSheet;

async function saveCategoriesToSheet() {
    if (settingsEditState.activeCategory === 'makeList') {
        return await saveMakeListToSheet();
    }

    if (!currentSettingsPassword) {
        await openSettingsPrompt();
        if (!currentSettingsPassword) return;
    }

    const saveBtn = document.getElementById('saveCategoriesBtn');
    const btnText = saveBtn ? saveBtn.querySelector('span') : null;
    const spinner = saveBtn ? saveBtn.querySelector('.spinner') : null;

    if (saveBtn) saveBtn.disabled = true;
    if (btnText) btnText.textContent = 'Saving to Google Sheet...';
    if (spinner) spinner.classList.remove('hidden');

    try {
        const targetUrl = ARRIVAL_REPORT_WEB_APP_URL || OLD_WEB_APP_URL;

        if (settingsEditState.activeCategory === 'maintenanceCategories') {
            settingsEditState.maintenanceCategories = sanitizeMaintenanceCategories(settingsEditState.maintenanceCategories);
            const payload = {
                action: "save_maintenance_categories",
                password: currentPassword,
                settingsPassword: currentSettingsPassword,
                categories: settingsEditState.maintenanceCategories
            };

            const response = await fetch(targetUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'text/plain;charset=utf-8'
                },
                body: JSON.stringify(payload)
            });

            const result = await response.json();

            if (result && result.status === "success") {
                const finalCats = sanitizeMaintenanceCategories(result.categories || settingsEditState.maintenanceCategories);
                settingsEditState.maintenanceCategories = JSON.parse(JSON.stringify(finalCats));
                cachedMaintenanceCategories = JSON.parse(JSON.stringify(finalCats));
                try {
                    localStorage.setItem('vb_maint_categories', JSON.stringify(cachedMaintenanceCategories));
                } catch (e) { }

                refreshAllMaintCategoryDropdowns();
                settingsEditState.hasUnsavedChanges = false;
                renderSettingsView();

                Swal.fire({
                    icon: 'success',
                    title: 'Saved Successfully!',
                    text: 'Maintenance categories updated in "Maintenance Categories" sheet and applied across the app.',
                    background: 'var(--surface)',
                    color: 'var(--text-main)',
                    confirmButtonColor: '#10b981'
                });
            } else if (result && result.status === "unauthorized") {
                Swal.fire({
                    icon: 'error',
                    title: 'Unauthorized',
                    text: result.message || 'Incorrect Settings password (from cell A3 in "pass" sheet).',
                    background: 'var(--surface)',
                    color: 'var(--text-main)',
                    confirmButtonColor: '#ef4444'
                });
                currentSettingsPassword = "";
            } else {
                throw new Error(result.message || 'Unknown save error');
            }
        } else {
            const payload = {
                action: "save_dropdown_categories",
                password: currentPassword,
                settingsPassword: currentSettingsPassword,
                mainCategories: settingsEditState.mainCategories,
                subCategories: settingsEditState.subCategories,
                defectCategories: settingsEditState.defectCategories,
                detentionCategories: settingsEditState.detentionCategories,
                staffTokens: settingsEditState.staffTokens
            };

            const response = await fetch(targetUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'text/plain;charset=utf-8'
                },
                body: JSON.stringify(payload)
            });

            const result = await response.json();

            if (result && result.status === "success") {
                cachedDropdownData.mainCategories = [...settingsEditState.mainCategories];
                cachedDropdownData.subCategories = [...settingsEditState.subCategories];
                cachedDropdownData.defectCategories = [...settingsEditState.defectCategories];
                cachedDropdownData.detentionCategories = [...settingsEditState.detentionCategories];
                if (Array.isArray(settingsEditState.staffTokens)) {
                    cachedDropdownData.staffTokens = [...settingsEditState.staffTokens];
                }

                try {
                    localStorage.setItem(DROPDOWN_CACHE_KEY, JSON.stringify(cachedDropdownData));
                } catch (e) {
                    console.warn('LocalStorage save error:', e);
                }

                populateArrivalDropdowns();
                refreshRailMadadDropdowns();
                refreshDefectDropdowns();
                refreshDetentionDropdowns();
                if (typeof populateTechnicianSelect === 'function') {
                    populateTechnicianSelect(trainSelect ? trainSelect.value : '');
                }

                settingsEditState.hasUnsavedChanges = false;
                renderSettingsView();

                Swal.fire({
                    icon: 'success',
                    title: 'Saved Successfully!',
                    text: 'Categories updated in "drop down data" sheet and applied across the app.',
                    background: 'var(--surface)',
                    color: 'var(--text-main)',
                    confirmButtonColor: '#f59e0b'
                });
            } else if (result && result.status === "unauthorized") {
                Swal.fire({
                    icon: 'error',
                    title: 'Unauthorized',
                    text: result.message || 'Incorrect Settings password (from cell A3 in "pass" sheet).',
                    background: 'var(--surface)',
                    color: 'var(--text-main)',
                    confirmButtonColor: '#ef4444'
                });
                currentSettingsPassword = "";
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Save Failed',
                    text: result.message || 'Could not update categories in Google Sheet.',
                    background: 'var(--surface)',
                    color: 'var(--text-main)',
                    confirmButtonColor: '#ef4444'
                });
            }
        }
    } catch (err) {
        Swal.fire({
            icon: 'error',
            title: 'Network Error',
            text: 'Could not connect to Google Sheets: ' + (err.message || 'Unknown network error'),
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: '#ef4444'
        });
    } finally {
        if (saveBtn) saveBtn.disabled = false;
        if (btnText) btnText.textContent = 'Save Categories to Google Sheet';
        if (spinner) spinner.classList.add('hidden');
    }
}
window.saveCategoriesToSheet = saveCategoriesToSheet;


// Enter key binding for adding items in settings
document.addEventListener('DOMContentLoaded', () => {
    const newCatInput = document.getElementById('newCategoryInput');
    if (newCatInput) {
        newCatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                addCurrentCategoryItem();
            }
        });
    }

    // Wire Rail Madad Modal subcategory toggle
    const rmModalSubCat = document.getElementById('rmModalSubCatSelect');
    const rmModalCustom = document.getElementById('rmModalSubCatCustom');
    if (rmModalSubCat && rmModalCustom) {
        rmModalSubCat.addEventListener('change', () => {
            if (rmModalSubCat.value === 'Other' || rmModalSubCat.value === 'Others:') {
                rmModalCustom.style.display = 'block';
                rmModalCustom.focus();
            } else {
                rmModalCustom.style.display = 'none';
                rmModalCustom.value = '';
            }
        });
    }

    // Wire Detention Modal time calculation
    const detModalFrom = document.getElementById('detentionModalFromInput');
    const detModalTo = document.getElementById('detentionModalToInput');
    const detModalTotal = document.getElementById('detentionModalTotalInput');
    if (detModalFrom && detModalTo && detModalTotal) {
        const updateModalDetentionCalc = () => {
            detModalTotal.value = calculateDetentionDuration(detModalFrom.value, detModalTo.value);
        };
        const formatTimeInp = (inp) => {
            let val = inp.value;
            if (val.includes(';') || val.includes('.')) {
                val = val.replace(/[;\.]/g, ':');
                inp.value = val;
            }
            if (/^\d{4}$/.test(val)) {
                inp.value = val.slice(0, 2) + ':' + val.slice(2);
            }
        };
        [detModalFrom, detModalTo].forEach(inp => {
            inp.addEventListener('input', () => {
                formatTimeInp(inp);
                updateModalDetentionCalc();
            });
            inp.addEventListener('blur', () => {
                const parsed = parseTimeComponents(inp.value);
                if (parsed) {
                    inp.value = parsed.formatted;
                }
                updateModalDetentionCalc();
            });
        });
    }
});


// ============================================================================
// INDEXEDDB OFFLINE STORAGE FOR MANUALS & PDFS
// ============================================================================
const MANUALS_CACHE_DB_NAME = 'VB_Manuals_Cache_v1';
const MANUALS_CACHE_STORE = 'manuals';

function openManualsCacheDB() {
    return new Promise((resolve, reject) => {
        if (!window.indexedDB) {
            reject(new Error('IndexedDB not supported'));
            return;
        }
        const request = indexedDB.open(MANUALS_CACHE_DB_NAME, 1);
        request.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(MANUALS_CACHE_STORE)) {
                db.createObjectStore(MANUALS_CACHE_STORE, { keyPath: 'fileId' });
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function getCachedManual(fileId) {
    try {
        const db = await openManualsCacheDB();
        return new Promise((resolve) => {
            const tx = db.transaction(MANUALS_CACHE_STORE, 'readonly');
            const store = tx.objectStore(MANUALS_CACHE_STORE);
            const req = store.get(fileId);
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => resolve(null);
        });
    } catch (e) {
        console.warn('Error reading from IndexedDB manual cache:', e);
        return null;
    }
}

async function saveCachedManual(fileId, fileName, mimeType, arrayBuffer, size) {
    try {
        const db = await openManualsCacheDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(MANUALS_CACHE_STORE, 'readwrite');
            const store = tx.objectStore(MANUALS_CACHE_STORE);
            const record = {
                fileId: fileId,
                fileName: fileName,
                mimeType: mimeType,
                bytes: arrayBuffer,
                size: size || (arrayBuffer ? arrayBuffer.byteLength : 0),
                cachedAt: Date.now()
            };
            const req = store.put(record);
            req.onsuccess = () => resolve(true);
            req.onerror = () => reject(req.error);
        });
    } catch (e) {
        console.warn('Error saving to IndexedDB manual cache:', e);
    }
}

async function deleteCachedManual(fileId) {
    try {
        const db = await openManualsCacheDB();
        return new Promise((resolve) => {
            const tx = db.transaction(MANUALS_CACHE_STORE, 'readwrite');
            const store = tx.objectStore(MANUALS_CACHE_STORE);
            const req = store.delete(fileId);
            req.onsuccess = () => resolve(true);
            req.onerror = () => resolve(false);
        });
    } catch (e) {
        return false;
    }
}

async function getAllCachedManuals() {
    try {
        const db = await openManualsCacheDB();
        return new Promise((resolve) => {
            const tx = db.transaction(MANUALS_CACHE_STORE, 'readonly');
            const store = tx.objectStore(MANUALS_CACHE_STORE);
            const req = store.getAll();
            req.onsuccess = () => resolve(req.result || []);
            req.onerror = () => resolve([]);
        });
    } catch (e) {
        return [];
    }
}

async function clearAllCachedManuals() {
    try {
        const db = await openManualsCacheDB();
        return new Promise((resolve) => {
            const tx = db.transaction(MANUALS_CACHE_STORE, 'readwrite');
            const store = tx.objectStore(MANUALS_CACHE_STORE);
            const req = store.clear();
            req.onsuccess = () => resolve(true);
            req.onerror = () => resolve(false);
        });
    } catch (e) {
        return false;
    }
}

async function refreshManualsCacheStats() {
    const countBadge = document.getElementById('manualsCacheCountBadge');
    const sizeText = document.getElementById('manualsCacheSizeText');
    if (!countBadge && !sizeText) return;

    const list = await getAllCachedManuals();
    const totalBytes = list.reduce((acc, item) => acc + (item.size || 0), 0);
    const totalMB = (totalBytes / (1024 * 1024)).toFixed(1);

    if (countBadge) countBadge.textContent = `${list.length} ${list.length === 1 ? 'file' : 'files'}`;
    if (sizeText) sizeText.textContent = `Total cached offline: ${list.length} files (${totalMB} MB)`;
}
window.refreshManualsCacheStats = refreshManualsCacheStats;

async function promptClearManualsCache() {
    const list = await getAllCachedManuals();
    if (list.length === 0) {
        Swal.fire({
            icon: 'info',
            title: 'No Cached Manuals',
            text: 'There are currently no manuals stored in offline cache.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    const { isConfirmed } = await Swal.fire({
        title: 'Clear Offline Manuals?',
        text: `This will remove ${list.length} cached PDF(s) from this device storage. They will be downloaded again from Google Drive when opened.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Clear Storage',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#ef4444',
        cancelButtonColor: 'rgba(255, 255, 255, 0.15)',
        background: 'var(--surface)',
        color: 'var(--text-main)'
    });

    if (isConfirmed) {
        await clearAllCachedManuals();
        refreshManualsCacheStats();
        Swal.fire({
            icon: 'success',
            title: 'Storage Cleared',
            text: 'Offline manuals cache has been emptied.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
    }
}
window.promptClearManualsCache = promptClearManualsCache;

// ============================================================
// MANUALS SCREEN — Google Drive File Browser with Search
// ============================================================

// ---- CONFIGURATION: paste your root Google Drive folder ID here ----
// Get it from the folder URL: https://drive.google.com/drive/folders/FOLDER_ID_HERE
const MANUALS_ROOT_FOLDER_ID = '12Sm9fR3NZ1D61RtqSidMoFPhyn0HT7PH';

// Which Apps Script URL to call for Drive browsing (uses the same as arrival report)
const MANUALS_WEB_APP_URL = ARRIVAL_REPORT_WEB_APP_URL;

// State for the file browser
const manualsBrowserState = {
    stack: [],       // breadcrumb stack: [{id, name}]
    searchMode: false,
    searchQuery: ''
};

// --- Open / Close ---
function openManualsScreen() {
    pushNavState({ screen: 'manuals' });
    hideAllScreens();
    const manualsScreen = document.getElementById('manualsScreen');
    if (manualsScreen) {
        manualsScreen.style.display = 'flex';
        // Reset to root on open
        manualsBrowserState.stack = [];
        manualsBrowserState.searchMode = false;
        manualsBrowserState.searchQuery = '';
        const searchInput = document.getElementById('manualsSearchInput');
        if (searchInput) searchInput.value = '';
        loadFolder(MANUALS_ROOT_FOLDER_ID, 'Manuals', true);
    }
}
window.openManualsScreen = openManualsScreen;

// --- Folder navigation ---
function loadFolder(folderId, folderName, isRoot) {
    if (!isRoot) {
        pushNavState({ screen: 'manualsFolder', folderId: folderId });
        manualsBrowserState.stack.push({ id: folderId, name: folderName });
    } else {
        manualsBrowserState.stack = [{ id: folderId, name: folderName }];
    }
    manualsBrowserState.searchMode = false;
    fetchAndRenderFolder(folderId);
}
window.loadFolder = loadFolder;

function manualsGoBack() {
    triggerAppBack();
}
window.manualsGoBack = manualsGoBack;

// --- Fetch folder contents from Apps Script ---
async function fetchAndRenderFolder(folderId) {
    if (!MANUALS_ROOT_FOLDER_ID || MANUALS_ROOT_FOLDER_ID === 'REPLACE_WITH_GOOGLE_DRIVE_FOLDER_ID') {
        renderManualsError('Root folder not configured. Please set MANUALS_ROOT_FOLDER_ID in app.js.');
        return;
    }
    const cacheKey = 'manuals_folder_' + folderId;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
        try {
            renderFolderContents(JSON.parse(cached));
        } catch (e) { }
    } else {
        renderManualsLoading();
    }
    try {
        const url = `${MANUALS_WEB_APP_URL}?action=list_drive_folder&folderId=${encodeURIComponent(folderId)}`;
        const resp = await fetch(url);
        const data = await resp.json();
        if (data.status !== 'success') {
            if (!cached) renderManualsError(data.message || 'Failed to load folder.');
            return;
        }
        try { sessionStorage.setItem(cacheKey, JSON.stringify(data)); } catch (e) { }
        renderFolderContents(data);
    } catch (err) {
        if (!cached) renderManualsError('Network error: ' + err.message);
    }
}

// --- Search ---
let manualsSearchTimeout = null;
function onManualsSearchInput(val) {
    clearTimeout(manualsSearchTimeout);
    if (!val.trim()) {
        manualsBrowserState.searchMode = false;
        const currentFolder = manualsBrowserState.stack[manualsBrowserState.stack.length - 1];
        if (currentFolder) fetchAndRenderFolder(currentFolder.id);
        return;
    }
    manualsSearchTimeout = setTimeout(() => {
        doManualsSearch(val.trim());
    }, 400);
}
window.onManualsSearchInput = onManualsSearchInput;

async function doManualsSearch(query) {
    if (!MANUALS_ROOT_FOLDER_ID || MANUALS_ROOT_FOLDER_ID === 'REPLACE_WITH_GOOGLE_DRIVE_FOLDER_ID') return;
    manualsBrowserState.searchMode = true;
    manualsBrowserState.searchQuery = query;
    renderManualsLoading('Searching...');
    try {
        const url = `${MANUALS_WEB_APP_URL}?action=search_drive&folderId=${encodeURIComponent(MANUALS_ROOT_FOLDER_ID)}&query=${encodeURIComponent(query)}`;
        const resp = await fetch(url);
        const data = await resp.json();
        if (data.status !== 'success') {
            renderManualsError(data.message || 'Search failed.');
            return;
        }
        renderSearchResults(data.results, query);
    } catch (err) {
        renderManualsError('Search error: ' + err.message);
    }
}

// --- Render helpers ---
function renderManualsLoading(msg) {
    const container = document.getElementById('manualsListContainer');
    if (!container) return;
    updateManualsBreadcrumb();
    container.innerHTML = `
        <div class="manuals-loading">
            <div class="manuals-spinner"></div>
            <span>${msg || 'Loading...'}</span>
        </div>
    `;
}

function renderManualsError(msg) {
    const container = document.getElementById('manualsListContainer');
    if (!container) return;
    updateManualsBreadcrumb();
    container.innerHTML = `<div class="manuals-error">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        <span>${msg}</span>
    </div>`;
}

function createFolderCardElement(folder) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'manual-card manual-folder-card';
    btn.innerHTML = `
        <div class="manual-card-icon manual-folder-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
            </svg>
        </div>
        <div class="manual-card-info">
            <span class="manual-card-title">${escapeHtml(folder.name)}</span>
        </div>
        <div class="manual-card-arrow">›</div>
    `;
    btn.addEventListener('click', () => loadFolder(folder.id, folder.name, false));
    return btn;
}

function createFileCardElement(file, showPath = false) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'manual-card';
    const icon = getFileIcon(file.mimeType);
    btn.innerHTML = `
        <div class="manual-card-icon">${icon}</div>
        <div class="manual-card-info">
            <span class="manual-card-title">${escapeHtml(file.name)}</span>
            ${showPath && file.path ? `<span class="manual-card-desc">${escapeHtml(file.path)}</span>` : ''}
        </div>
        <div class="manual-card-arrow">›</div>
    `;
    btn.addEventListener('click', () => openPdfViewer(file.id, file.name, file.mimeType));
    return btn;
}

function renderFolderContents(data) {
    const container = document.getElementById('manualsListContainer');
    if (!container) return;
    updateManualsBreadcrumb();
    container.innerHTML = '';

    if (data.folders.length === 0 && data.files.length === 0) {
        container.innerHTML = '<div class="manuals-empty">This folder is empty.</div>';
        return;
    }

    // Folders first
    if (data.folders.length > 0) {
        if (data.files.length > 0) {
            const label = document.createElement('div');
            label.className = 'manual-category-label';
            label.textContent = 'Folders';
            container.appendChild(label);
        }
        data.folders.forEach(folder => {
            container.appendChild(createFolderCardElement(folder));
        });
    }

    // Files
    if (data.files.length > 0) {
        if (data.folders.length > 0) {
            const label = document.createElement('div');
            label.className = 'manual-category-label';
            label.style.marginTop = '0.5rem';
            label.textContent = 'Files';
            container.appendChild(label);
        }
        data.files.forEach(file => {
            container.appendChild(createFileCardElement(file, false));
        });
    }
}

function renderSearchResults(results, query) {
    const container = document.getElementById('manualsListContainer');
    if (!container) return;
    updateManualsBreadcrumb();
    container.innerHTML = '';

    if (results.length === 0) {
        container.innerHTML = `<div class="manuals-empty">No files found for "<strong>${escapeHtml(query)}</strong>".</div>`;
        return;
    }

    const label = document.createElement('div');
    label.className = 'manual-category-label';
    label.textContent = `${results.length} result${results.length !== 1 ? 's' : ''} for "${query}"`;
    container.appendChild(label);

    results.forEach(file => {
        container.appendChild(createFileCardElement(file, true));
    });
}

function updateManualsBreadcrumb() {
    const bc = document.getElementById('manualsBreadcrumb');
    if (!bc) return;
    if (manualsBrowserState.searchMode) {
        bc.textContent = `Search: "${manualsBrowserState.searchQuery}"`;
        return;
    }
    bc.textContent = manualsBrowserState.stack.map(s => s.name).join(' › ');
}

function getFileIcon(mimeType) {
    // PDF
    if (mimeType === 'application/pdf') {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
        </svg>`;
    }
    // Generic doc icon
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
    </svg>`;
}

function escapeHtml(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// --- PDF / File Viewer (PDF.js with Text Finder + Drive Iframe Fallback) ---
if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

const pdfViewerState = {
    fileId: null,
    title: '',
    fileName: '',
    pdfBlob: null,
    file: null,
    pdfDoc: null,
    numPages: 0,
    zoomScale: 1.0,
    baseFitScale: 1.0,
    pageWrappers: [],
    renderedPages: new Set(),
    renderingPages: new Map(), // pageNum -> Promise
    pageSearchTexts: [],       // 1-indexed lowercase text per page
    matches: [],               // [{ pageNum, matchIdxOnPage }]
    activeMatchIdx: -1,
    searchQuery: '',
    observer: null,
    loadToken: 0,
    isPdfJsMode: false
};

function resetPdfViewerState() {
    pdfViewerState.loadToken++;
    if (pdfViewerState.observer) {
        pdfViewerState.observer.disconnect();
        pdfViewerState.observer = null;
    }
    if (pdfViewerState.pdfDoc) {
        try { pdfViewerState.pdfDoc.destroy(); } catch (e) { }
        pdfViewerState.pdfDoc = null;
    }
    pdfViewerState.fileId = null;
    pdfViewerState.title = '';
    pdfViewerState.mimeType = '';
    pdfViewerState.fileName = '';
    pdfViewerState.pdfBlob = null;
    pdfViewerState.file = null;
    pdfViewerState.numPages = 0;
    pdfViewerState.zoomScale = 1.0;
    pdfViewerState.baseFitScale = 1.0;
    pdfViewerState.pageWrappers = [];
    pdfViewerState.renderedPages.clear();
    pdfViewerState.renderingPages.clear();
    pdfViewerState.pageSearchTexts = [];
    pdfViewerState.matches = [];
    pdfViewerState.activeMatchIdx = -1;
    pdfViewerState.searchQuery = '';
    pdfViewerState.isPdfJsMode = false;

    const pagesContainer = document.getElementById('pdfPagesContainer');
    if (pagesContainer) pagesContainer.innerHTML = '';

    const findInput = document.getElementById('pdfFindInput');
    if (findInput) findInput.value = '';
    updatePdfSearchUI();

    const offlineBadge = document.getElementById('pdfOfflineBadge');
    if (offlineBadge) offlineBadge.style.display = 'none';
    const refreshBtn = document.getElementById('pdfRefreshBtn');
    if (refreshBtn) refreshBtn.style.display = 'none';
}

async function openPdfViewer(fileId, title, mimeType) {
    pushNavState({ screen: 'pdfViewer', fileId: fileId });
    resetPdfViewerState();
    const myToken = pdfViewerState.loadToken;
    pdfViewerState.fileId = fileId;
    pdfViewerState.title = title || 'Manual';
    pdfViewerState.mimeType = mimeType || 'application/pdf';
    const cleanFileName = title ? (title.toLowerCase().endsWith('.pdf') ? title : `${title}.pdf`) : 'Manual.pdf';
    pdfViewerState.fileName = cleanFileName;

    const overlay = document.getElementById('pdfViewerOverlay');
    const titleEl = document.getElementById('pdfViewerTitle');
    const extLink = document.getElementById('pdfExternalLinkBtn');
    const findToggleBtn = document.getElementById('pdfFindToggleBtn');
    const searchBar = document.getElementById('pdfSearchBar');
    const loadingEl = document.getElementById('pdfJsLoading');
    const loadingText = document.getElementById('pdfJsLoadingText');
    const jsContainer = document.getElementById('pdfJsContainer');
    const bottomControls = document.getElementById('pdfBottomControls');
    const iframe = document.getElementById('pdfIframe');
    const offlineBadge = document.getElementById('pdfOfflineBadge');
    const refreshBtn = document.getElementById('pdfRefreshBtn');

    if (titleEl) titleEl.textContent = title || 'File';
    if (extLink) extLink.href = `https://drive.google.com/file/d/${fileId}/view`;
    if (overlay) overlay.style.display = 'flex';

    // Reset visibility
    if (iframe) { iframe.style.display = 'none'; iframe.src = ''; }
    if (jsContainer) jsContainer.style.display = 'none';
    if (bottomControls) bottomControls.style.display = 'none';

    const canTryPdfJs = (mimeType === 'application/pdf' || (title && title.toLowerCase().endsWith('.pdf'))) && Boolean(window.pdfjsLib);

    if (!canTryPdfJs) {
        openFallbackDrivePreview(fileId);
        return;
    }

    // Show PDF.js loading + search bar immediately
    if (findToggleBtn) {
        findToggleBtn.style.display = 'flex';
        findToggleBtn.classList.add('active');
    }
    if (searchBar) searchBar.style.display = 'flex';
    if (loadingEl) loadingEl.style.display = 'flex';
    if (loadingText) loadingText.textContent = 'Checking local cache...';

    try {
        let bytes = null;
        let fromCache = false;

        // 1. Check local persistent IndexedDB storage first (Instant offline access)
        const cached = await getCachedManual(fileId);
        if (myToken !== pdfViewerState.loadToken) return;

        if (cached && cached.bytes) {
            bytes = new Uint8Array(cached.bytes);
            fromCache = true;
            if (loadingText) loadingText.textContent = '⚡ Loading instantly from offline storage...';
        } else {
            if (loadingText) loadingText.textContent = 'Downloading PDF from Google Drive...';
            const url = `${MANUALS_WEB_APP_URL}?action=get_drive_file&fileId=${encodeURIComponent(fileId)}`;
            const resp = await fetch(url);
            const result = await resp.json();

            if (myToken !== pdfViewerState.loadToken) return;

            if (result.status !== 'success' || !result.data) {
                // Too large (>20 MB) or error -> seamless fallback to Drive preview
                openFallbackDrivePreview(fileId);
                return;
            }

            if (loadingText) loadingText.textContent = 'Saving for offline & preparing pages...';

            // Decode Base64 to Uint8Array
            const binaryStr = atob(result.data);
            const len = binaryStr.length;
            bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
                bytes[i] = binaryStr.charCodeAt(i);
            }

            // Save to IndexedDB asynchronously so it's instantly available next time & offline
            saveCachedManual(fileId, cleanFileName, mimeType || 'application/pdf', bytes.buffer, bytes.length)
                .then(() => refreshManualsCacheStats())
                .catch(e => console.warn('Could not save PDF to IndexedDB cache:', e));
        }

        const pdfBlob = new Blob([bytes], { type: 'application/pdf' });
        pdfViewerState.pdfBlob = pdfBlob;
        try {
            pdfViewerState.file = new File([pdfBlob], cleanFileName, { type: 'application/pdf' });
        } catch (e) {
            pdfViewerState.file = null;
        }

        const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
        if (myToken !== pdfViewerState.loadToken) {
            try { pdf.destroy(); } catch (e) { }
            return;
        }

        pdfViewerState.pdfDoc = pdf;
        pdfViewerState.numPages = pdf.numPages;
        pdfViewerState.isPdfJsMode = true;

        if (offlineBadge) offlineBadge.style.display = fromCache ? 'inline-flex' : 'none';
        if (refreshBtn) refreshBtn.style.display = 'flex';

        if (loadingEl) loadingEl.style.display = 'none';
        if (jsContainer) jsContainer.style.display = 'block';
        if (bottomControls) bottomControls.style.display = 'flex';

        await buildPdfPagePlaceholders(myToken);
        if (myToken !== pdfViewerState.loadToken) return;

        // Index text for all pages in the background so search works across the entire PDF
        indexAllPdfPages(myToken);
    } catch (err) {
        console.warn('PDF.js load failed, falling back to Drive preview:', err);
        if (myToken === pdfViewerState.loadToken) {
            openFallbackDrivePreview(fileId);
        }
    }
}
window.openPdfViewer = openPdfViewer;

async function forceRefreshCurrentPdf() {
    if (!pdfViewerState.fileId) return;
    const fileId = pdfViewerState.fileId;
    const title = pdfViewerState.title;
    const mimeType = pdfViewerState.mimeType || 'application/pdf';

    const refreshBtn = document.getElementById('pdfRefreshBtn');
    if (refreshBtn) {
        refreshBtn.classList.add('spinning');
    }

    try {
        await deleteCachedManual(fileId);
        refreshManualsCacheStats();
    } catch (e) {
        console.warn('Failed to delete cache before reload:', e);
    }

    await openPdfViewer(fileId, title, mimeType);

    if (refreshBtn) {
        refreshBtn.classList.remove('spinning');
    }
}
window.forceRefreshCurrentPdf = forceRefreshCurrentPdf;

function openFallbackDrivePreview(fileId) {
    pdfViewerState.isPdfJsMode = false;
    const findToggleBtn = document.getElementById('pdfFindToggleBtn');
    const searchBar = document.getElementById('pdfSearchBar');
    const loadingEl = document.getElementById('pdfJsLoading');
    const jsContainer = document.getElementById('pdfJsContainer');
    const bottomControls = document.getElementById('pdfBottomControls');
    const iframe = document.getElementById('pdfIframe');

    if (findToggleBtn) findToggleBtn.style.display = 'none';
    if (searchBar) searchBar.style.display = 'none';
    if (loadingEl) loadingEl.style.display = 'none';
    if (jsContainer) jsContainer.style.display = 'none';
    if (bottomControls) bottomControls.style.display = 'none';
    if (iframe) {
        iframe.style.display = 'block';
        iframe.src = `https://drive.google.com/file/d/${fileId}/preview`;
    }
}

async function buildPdfPagePlaceholders(myToken) {
    const jsContainer = document.getElementById('pdfJsContainer');
    const pagesContainer = document.getElementById('pdfPagesContainer');
    if (!jsContainer || !pagesContainer || !pdfViewerState.pdfDoc) return;

    const firstPage = await pdfViewerState.pdfDoc.getPage(1);
    if (myToken !== pdfViewerState.loadToken) return;

    const vp1 = firstPage.getViewport({ scale: 1.0 });
    const availWidth = Math.max(280, Math.min(jsContainer.clientWidth - 20, 920));
    pdfViewerState.baseFitScale = availWidth / vp1.width;
    const effectiveScale = pdfViewerState.baseFitScale * pdfViewerState.zoomScale;

    pagesContainer.innerHTML = '';
    pdfViewerState.pageWrappers = [];
    pdfViewerState.renderedPages.clear();
    pdfViewerState.renderingPages.clear();

    const defaultW = Math.floor(vp1.width * effectiveScale);
    const defaultH = Math.floor(vp1.height * effectiveScale);

    for (let pageNum = 1; pageNum <= pdfViewerState.numPages; pageNum++) {
        const wrapper = document.createElement('div');
        wrapper.className = 'pdf-page-wrapper';
        wrapper.dataset.pageNum = String(pageNum);
        wrapper.style.width = `${defaultW}px`;
        wrapper.style.height = `${defaultH}px`;
        wrapper.style.setProperty('--scale-factor', String(effectiveScale));
        pagesContainer.appendChild(wrapper);
        pdfViewerState.pageWrappers[pageNum] = wrapper;
    }

    updatePdfBottomControls(1);
    setupPdfIntersectionObserver(myToken);
    renderPdfPage(1, myToken);
}

function setupPdfIntersectionObserver(myToken) {
    const jsContainer = document.getElementById('pdfJsContainer');
    if (!jsContainer) return;
    if (pdfViewerState.observer) pdfViewerState.observer.disconnect();

    pdfViewerState.observer = new IntersectionObserver((entries) => {
        if (myToken !== pdfViewerState.loadToken) return;
        let topVisiblePage = null;
        entries.forEach(entry => {
            const pNum = parseInt(entry.target.dataset.pageNum, 10);
            if (entry.isIntersecting) {
                renderPdfPage(pNum, myToken);
                if (topVisiblePage === null || pNum < topVisiblePage) {
                    topVisiblePage = pNum;
                }
            }
        });
        if (topVisiblePage !== null) {
            updatePdfBottomControls(topVisiblePage);
        }
    }, {
        root: jsContainer,
        rootMargin: '400px 0px',
        threshold: 0.05
    });

    for (let i = 1; i <= pdfViewerState.numPages; i++) {
        if (pdfViewerState.pageWrappers[i]) {
            pdfViewerState.observer.observe(pdfViewerState.pageWrappers[i]);
        }
    }
}

function renderPdfPage(pageNum, myToken) {
    if (myToken !== pdfViewerState.loadToken || !pdfViewerState.pdfDoc) return Promise.resolve();
    if (pdfViewerState.renderedPages.has(pageNum)) return Promise.resolve();
    if (pdfViewerState.renderingPages.has(pageNum)) return pdfViewerState.renderingPages.get(pageNum);

    const task = (async () => {
        try {
            const page = await pdfViewerState.pdfDoc.getPage(pageNum);
            if (myToken !== pdfViewerState.loadToken) return;

            const wrapper = pdfViewerState.pageWrappers[pageNum];
            if (!wrapper) return;

            const effectiveScale = pdfViewerState.baseFitScale * pdfViewerState.zoomScale;
            const viewport = page.getViewport({ scale: effectiveScale });
            const dpr = Math.min(window.devicePixelRatio || 1, 2);

            wrapper.style.width = `${Math.floor(viewport.width)}px`;
            wrapper.style.height = `${Math.floor(viewport.height)}px`;
            wrapper.style.setProperty('--scale-factor', String(effectiveScale));
            wrapper.innerHTML = '';

            const canvas = document.createElement('canvas');
            canvas.width = Math.floor(viewport.width * dpr);
            canvas.height = Math.floor(viewport.height * dpr);
            wrapper.appendChild(canvas);

            const ctx = canvas.getContext('2d');
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            await page.render({ canvasContext: ctx, viewport: viewport }).promise;
            if (myToken !== pdfViewerState.loadToken) return;

            // Render selectable text layer for copying & search highlighting
            const textContent = await page.getTextContent();
            if (myToken !== pdfViewerState.loadToken) return;

            // Cache searchable text if not yet indexed
            if (!pdfViewerState.pageSearchTexts[pageNum]) {
                pdfViewerState.pageSearchTexts[pageNum] = extractPageSearchText(textContent);
            }

            const textLayerDiv = document.createElement('div');
            textLayerDiv.className = 'textLayer';
            wrapper.appendChild(textLayerDiv);

            await pdfjsLib.renderTextLayer({
                textContentSource: textContent,
                container: textLayerDiv,
                viewport: viewport,
                textDivs: []
            }).promise;
            if (myToken !== pdfViewerState.loadToken) return;

            // Snapshot original text of leaf spans for fast re-highlighting
            const leafSpans = Array.from(textLayerDiv.querySelectorAll('span')).filter(s => s.childElementCount === 0);
            leafSpans.forEach(s => {
                s.dataset.rawText = s.textContent;
            });

            pdfViewerState.renderedPages.add(pageNum);

            // Apply any active search highlights on this newly rendered page
            if (pdfViewerState.searchQuery) {
                highlightPageMatches(pageNum);
            }
        } catch (err) {
            console.warn(`Error rendering PDF page ${pageNum}:`, err);
        } finally {
            pdfViewerState.renderingPages.delete(pageNum);
        }
    })();

    pdfViewerState.renderingPages.set(pageNum, task);
    return task;
}

function extractPageSearchText(textContent) {
    if (!textContent || !textContent.items) return '';
    return textContent.items.map(it => it.str || '').join('').toLowerCase();
}

async function indexAllPdfPages(myToken) {
    if (!pdfViewerState.pdfDoc) return;
    for (let p = 1; p <= pdfViewerState.numPages; p++) {
        if (myToken !== pdfViewerState.loadToken) return;
        if (!pdfViewerState.pageSearchTexts[p]) {
            try {
                const page = await pdfViewerState.pdfDoc.getPage(p);
                if (myToken !== pdfViewerState.loadToken) return;
                const tc = await page.getTextContent();
                if (myToken !== pdfViewerState.loadToken) return;
                pdfViewerState.pageSearchTexts[p] = extractPageSearchText(tc);
            } catch (e) {
                pdfViewerState.pageSearchTexts[p] = '';
            }
        }
        // Yield periodically to keep UI responsive
        if (p % 5 === 0) {
            await new Promise(r => setTimeout(r, 0));
        }
    }
    // If user already typed a search query while indexing, refresh matches cleanly
    if (myToken === pdfViewerState.loadToken && pdfViewerState.searchQuery) {
        performPdfSearch(pdfViewerState.searchQuery, false);
    }
}

// --- PDF Text Finder Logic ---
function togglePdfSearchBar() {
    const bar = document.getElementById('pdfSearchBar');
    const btn = document.getElementById('pdfFindToggleBtn');
    const input = document.getElementById('pdfFindInput');
    if (!bar) return;

    const isHidden = bar.style.display === 'none' || !bar.style.display;
    if (isHidden) {
        bar.style.display = 'flex';
        if (btn) btn.classList.add('active');
        if (input) setTimeout(() => input.focus(), 50);
    } else {
        bar.style.display = 'none';
        if (btn) btn.classList.remove('active');
    }
}
window.togglePdfSearchBar = togglePdfSearchBar;

function clearPdfSearch() {
    const input = document.getElementById('pdfFindInput');
    if (input) {
        input.value = '';
        input.focus();
    }
    performPdfSearch('');
}
window.clearPdfSearch = clearPdfSearch;

function performPdfSearch(rawQuery, shouldJump = true) {
    const query = String(rawQuery || '').trim().toLowerCase();
    pdfViewerState.searchQuery = query;
    pdfViewerState.matches = [];
    pdfViewerState.activeMatchIdx = -1;

    // Clear existing highlights on all rendered pages
    pdfViewerState.renderedPages.forEach(pNum => highlightPageMatches(pNum));

    if (!query) {
        updatePdfSearchUI();
        return;
    }

    // Find all occurrences across all indexed pages
    for (let p = 1; p <= pdfViewerState.numPages; p++) {
        const pageStr = pdfViewerState.pageSearchTexts[p] || '';
        if (!pageStr) continue;
        let startIdx = 0;
        let matchIdxOnPage = 0;
        while ((startIdx = pageStr.indexOf(query, startIdx)) !== -1) {
            pdfViewerState.matches.push({ pageNum: p, matchIdxOnPage: matchIdxOnPage });
            matchIdxOnPage++;
            startIdx += query.length;
        }
    }

    // Highlight matches on currently rendered pages
    pdfViewerState.renderedPages.forEach(pNum => highlightPageMatches(pNum));

    if (pdfViewerState.matches.length > 0) {
        pdfViewerState.activeMatchIdx = 0;
        updatePdfSearchUI();
        if (shouldJump) {
            scrollToPdfMatch(0);
        } else {
            highlightActiveMark();
        }
    } else {
        updatePdfSearchUI();
    }
}

function highlightPageMatches(pageNum) {
    const wrapper = pdfViewerState.pageWrappers[pageNum];
    if (!wrapper) return;
    const textLayer = wrapper.querySelector('.textLayer');
    if (!textLayer) return;

    const leafSpans = Array.from(textLayer.querySelectorAll('span')).filter(s => s.childElementCount === 0);
    const query = pdfViewerState.searchQuery;

    // Reset all spans to original text first
    leafSpans.forEach(s => {
        if (s.dataset.rawText !== undefined) {
            s.textContent = s.dataset.rawText;
        }
    });

    if (!query) return;

    // Build concatenated text and character offset map back to spans
    let fullText = '';
    const spanMap = [];
    leafSpans.forEach(span => {
        const raw = span.dataset.rawText !== undefined ? span.dataset.rawText : span.textContent;
        const start = fullText.length;
        fullText += raw;
        const end = fullText.length;
        spanMap.push({ span, raw, start, end, ranges: [] });
    });

    const lowerFull = fullText.toLowerCase();
    let idx = 0;
    let matchIdxOnPage = 0;
    const qLen = query.length;

    while ((idx = lowerFull.indexOf(query, idx)) !== -1) {
        const mStart = idx;
        const mEnd = idx + qLen;

        for (let i = 0; i < spanMap.length; i++) {
            const item = spanMap[i];
            if (item.end <= mStart) continue;
            if (item.start >= mEnd) break;
            const localStart = Math.max(0, mStart - item.start);
            const localEnd = Math.min(item.raw.length, mEnd - item.start);
            if (localEnd > localStart) {
                item.ranges.push({ start: localStart, end: localEnd, matchIdx: matchIdxOnPage });
            }
        }

        matchIdxOnPage++;
        idx = mEnd;
    }

    // Apply <mark> highlights to spans that contain match ranges
    spanMap.forEach(item => {
        if (item.ranges.length === 0) return;
        const raw = item.raw;
        let html = '';
        let cursor = 0;
        item.ranges.forEach(r => {
            if (r.start > cursor) {
                html += escapeHtml(raw.slice(cursor, r.start));
            }
            html += `<mark class="pdf-match" data-page="${pageNum}" data-match-idx="${r.matchIdx}">${escapeHtml(raw.slice(r.start, r.end))}</mark>`;
            cursor = r.end;
        });
        if (cursor < raw.length) {
            html += escapeHtml(raw.slice(cursor));
        }
        item.span.innerHTML = html;
    });

    highlightActiveMark();
}

function highlightActiveMark() {
    const pagesContainer = document.getElementById('pdfPagesContainer');
    if (!pagesContainer) return;

    pagesContainer.querySelectorAll('mark.pdf-match.active').forEach(m => m.classList.remove('active'));

    if (pdfViewerState.activeMatchIdx < 0 || pdfViewerState.activeMatchIdx >= pdfViewerState.matches.length) return;
    const match = pdfViewerState.matches[pdfViewerState.activeMatchIdx];

    const marks = pagesContainer.querySelectorAll(
        `mark.pdf-match[data-page="${match.pageNum}"][data-match-idx="${match.matchIdxOnPage}"]`
    );
    marks.forEach(m => m.classList.add('active'));
    return marks[0] || null;
}

async function scrollToPdfMatch(matchIdx) {
    if (matchIdx < 0 || matchIdx >= pdfViewerState.matches.length) return;
    const match = pdfViewerState.matches[matchIdx];
    const wrapper = pdfViewerState.pageWrappers[match.pageNum];
    if (!wrapper) return;

    // Ensure the target page is rendered before scrolling to the exact mark
    await renderPdfPage(match.pageNum, pdfViewerState.loadToken);
    updatePdfBottomControls(match.pageNum);

    const activeMark = highlightActiveMark();
    if (activeMark) {
        activeMark.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
        wrapper.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function navigatePdfMatch(delta) {
    const total = pdfViewerState.matches.length;
    if (total === 0) return;

    pdfViewerState.activeMatchIdx = (pdfViewerState.activeMatchIdx + delta + total) % total;
    updatePdfSearchUI();
    scrollToPdfMatch(pdfViewerState.activeMatchIdx);
}
window.navigatePdfMatch = navigatePdfMatch;

function updatePdfSearchUI() {
    const countEl = document.getElementById('pdfFindCount');
    const clearBtn = document.getElementById('pdfFindClearBtn');
    const prevBtn = document.getElementById('pdfFindPrevBtn');
    const nextBtn = document.getElementById('pdfFindNextBtn');
    const input = document.getElementById('pdfFindInput');

    const hasQuery = Boolean(pdfViewerState.searchQuery || (input && input.value.trim()));
    const total = pdfViewerState.matches.length;

    if (clearBtn) clearBtn.style.display = hasQuery ? 'inline-flex' : 'none';
    if (prevBtn) prevBtn.disabled = total === 0;
    if (nextBtn) nextBtn.disabled = total === 0;

    if (countEl) {
        countEl.classList.remove('has-match', 'no-match');
        if (!pdfViewerState.searchQuery) {
            countEl.textContent = '';
        } else if (total === 0) {
            countEl.textContent = '0 / 0';
            countEl.classList.add('no-match');
        } else {
            countEl.textContent = `${pdfViewerState.activeMatchIdx + 1} / ${total}`;
            countEl.classList.add('has-match');
        }
    }
}

function updatePdfBottomControls(currentPage) {
    const pageEl = document.getElementById('pdfPageIndicator');
    const zoomEl = document.getElementById('pdfZoomLabel');
    if (pageEl && pdfViewerState.numPages > 0) {
        pageEl.textContent = `Page ${currentPage} / ${pdfViewerState.numPages}`;
    }
    if (zoomEl) {
        zoomEl.textContent = `${Math.round(pdfViewerState.zoomScale * 100)}%`;
    }
}

async function changePdfZoom(delta) {
    if (!pdfViewerState.isPdfJsMode || !pdfViewerState.pdfDoc) return;
    const nextZoom = Math.max(0.6, Math.min(2.6, +(pdfViewerState.zoomScale + delta).toFixed(2)));
    if (nextZoom === pdfViewerState.zoomScale) return;

    pdfViewerState.zoomScale = nextZoom;
    const myToken = pdfViewerState.loadToken;
    await buildPdfPagePlaceholders(myToken);
    if (pdfViewerState.activeMatchIdx >= 0) {
        scrollToPdfMatch(pdfViewerState.activeMatchIdx);
    }
}
window.changePdfZoom = changePdfZoom;

function closePdfViewer() {
    triggerAppBack();
}
window.closePdfViewer = closePdfViewer;

function downloadCurrentManualPdf() {
    if (!pdfViewerState.fileId && !pdfViewerState.pdfBlob) return;
    const fileName = pdfViewerState.fileName || (pdfViewerState.title ? `${pdfViewerState.title}.pdf` : 'Manual.pdf');
    if (pdfViewerState.pdfBlob) {
        const url = URL.createObjectURL(pdfViewerState.pdfBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
    } else if (pdfViewerState.fileId) {
        window.open(`https://drive.google.com/uc?export=download&id=${pdfViewerState.fileId}`, '_blank');
    }
}
window.downloadCurrentManualPdf = downloadCurrentManualPdf;

async function shareCurrentManualPdf() {
    if (!pdfViewerState.fileId && !pdfViewerState.file && !pdfViewerState.pdfBlob) return;

    const title = pdfViewerState.title || 'Manual';
    const fileName = pdfViewerState.fileName || `${title}.pdf`;
    const driveUrl = pdfViewerState.fileId ? `https://drive.google.com/file/d/${pdfViewerState.fileId}/view?usp=sharing` : '';
    const shareText = `VB Manual: ${title}${driveUrl ? '\n' + driveUrl : ''}`.trim();

    // 1. Native OS share sheet with actual PDF attachment (Mobile WhatsApp, Telegram, Gmail, etc.)
    if (pdfViewerState.file && navigator.canShare && navigator.canShare({ files: [pdfViewerState.file] })) {
        try {
            await navigator.share({
                files: [pdfViewerState.file],
                title: title,
                text: shareText
            });
            return;
        } catch (err) {
            if (err && err.name === 'AbortError') return; // User cancelled
            console.warn('File share failed, falling back:', err);
        }
    }

    // 2. Web Share API URL share
    if (navigator.share && driveUrl) {
        try {
            await navigator.share({
                title: title,
                text: `VB Manual: ${title}`,
                url: driveUrl
            });
            return;
        } catch (err) {
            if (err && err.name === 'AbortError') return;
            console.warn('URL share failed, falling back to modal:', err);
        }
    }

    // 3. Fallback modal for desktop or unsupported browsers (WhatsApp, Telegram, Email, Copy Link)
    if (pdfViewerState.pdfBlob) {
        downloadCurrentManualPdf();
    }

    const encodedText = encodeURIComponent(shareText);
    const encodedSubject = encodeURIComponent(`VB Manual: ${title}`);

    Swal.fire({
        icon: 'info',
        title: 'Share Manual',
        html: `
            <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 1rem;">
                ${pdfViewerState.pdfBlob ? `<strong>${escapeHtml(fileName)}</strong> has been downloaded to your device. You can attach or share it via:` : `Share link to <strong>${escapeHtml(title)}</strong> via:`}
            </p>
            <div style="display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap;">
                <a href="https://wa.me/?text=${encodedText}" target="_blank" rel="noopener"
                   style="display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.6rem 1rem; background: #25D366; color: white; border-radius: 0.5rem; text-decoration: none; font-weight: 600; font-size: 0.85rem;">
                    WhatsApp
                </a>
                <a href="https://t.me/share/url?url=${encodeURIComponent(driveUrl)}&text=${encodedText}" target="_blank" rel="noopener"
                   style="display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.6rem 1rem; background: #0088cc; color: white; border-radius: 0.5rem; text-decoration: none; font-weight: 600; font-size: 0.85rem;">
                    Telegram
                </a>
                <a href="mailto:?subject=${encodedSubject}&body=${encodedText}"
                   style="display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.6rem 1rem; background: #64748b; color: white; border-radius: 0.5rem; text-decoration: none; font-weight: 600; font-size: 0.85rem;">
                    Email
                </a>
            </div>
            ${driveUrl ? `
                <div style="margin-top: 1rem;">
                    <button type="button" class="btn btn-secondary btn-sm" onclick="navigator.clipboard.writeText('${driveUrl}'); Swal.showValidationMessage('Link copied to clipboard!');" style="font-size: 0.8rem; padding: 0.4rem 0.8rem; cursor: pointer; border-radius: 0.4rem;">
                        📋 Copy Drive Link
                    </button>
                </div>
            ` : ''}
        `,
        background: 'var(--card-bg)',
        color: 'var(--text-main)',
        confirmButtonColor: 'var(--primary)',
        confirmButtonText: 'Done'
    });
}
window.shareCurrentManualPdf = shareCurrentManualPdf;

// Bind PDF Find Input events
document.addEventListener('DOMContentLoaded', () => {
    const findInput = document.getElementById('pdfFindInput');
    if (findInput) {
        let findTimer = null;
        findInput.addEventListener('input', () => {
            clearTimeout(findTimer);
            const val = findInput.value;
            findTimer = setTimeout(() => {
                performPdfSearch(val);
            }, 220);
        });
        findInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                if (pdfViewerState.searchQuery !== findInput.value.trim().toLowerCase()) {
                    performPdfSearch(findInput.value);
                } else {
                    navigatePdfMatch(e.shiftKey ? -1 : 1);
                }
            } else if (e.key === 'Escape') {
                clearPdfSearch();
            }
        });
    }
});


// ============================================================
// ARRIVAL REPORT PDF GENERATION, PREVIEW & SHARE
// ============================================================

const generatedPdfState = {
    blob: null,
    file: null,
    fileName: '',
    summaryText: ''
};

function generateArrivalReportPdf() {
    if (!isArrivalReportSaved) {
        Swal.fire({
            icon: 'warning',
            title: 'Please save before generating PDF',
            text: 'You have unsaved changes or new entries. Please save the Arrival Report to Google Sheets before generating or sharing the PDF.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    if (!window.jspdf || !window.jspdf.jsPDF) {
        Swal.fire({
            icon: 'error',
            title: 'PDF Library Not Loaded',
            text: 'Please check your internet connection and refresh the app.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    const report = collectArrivalReportData();
    const { basic, defects, railMadad, detentions } = report;

    if (!basic.Date || !basic.RakeNo || !basic.TrainNo) {
        Swal.fire({
            icon: 'warning',
            title: 'Missing Basic Details',
            text: 'Please select Date, Rake Number, and Train Number before generating the PDF.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const marginX = 12;

    // Helper to sanitize any unusual space characters (e.g. non-breaking spaces)
    const cleanStr = (s) => String(s || '').replace(/[\u00A0\u202F\u200B]/g, ' ');

    // Cross-platform font setup: Embed Roboto TrueType font if available from pdfMake VFS.
    // This ensures full character metrics (/Widths & /FontDescriptor) are embedded,
    // which prevents Android / Xiaomi / Mi Doc Viewer / WPS Office from treating spaces as 0-width.
    const hasVfsRoboto = Boolean(window.pdfMake && window.pdfMake.vfs && window.pdfMake.vfs['Roboto-Regular.ttf']);
    let fontName = 'helvetica';
    if (hasVfsRoboto) {
        try {
            doc.addFileToVFS('Roboto-Regular.ttf', window.pdfMake.vfs['Roboto-Regular.ttf']);
            doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
            if (window.pdfMake.vfs['Roboto-Medium.ttf']) {
                doc.addFileToVFS('Roboto-Medium.ttf', window.pdfMake.vfs['Roboto-Medium.ttf']);
                doc.addFont('Roboto-Medium.ttf', 'Roboto', 'bold');
            }
            fontName = 'Roboto';
        } catch (e) {
            console.warn('Failed to embed Roboto in jsPDF, falling back to standard font:', e);
            fontName = 'helvetica';
        }
    }

    // 1. Header Banner
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageWidth, 24, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont(fontName, 'bold');
    doc.setFontSize(13.5);
    doc.text('VANDE BHARAT ESCORTING - ARRIVAL REPORT', marginX, 11);
    doc.setFont(fontName, 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(148, 163, 184);
    doc.text(`SBC Coaching Depot  |  Generated: ${cleanStr(basic.Timestamp)}`, marginX, 18);

    // 2. Top Basic Details Table
    doc.autoTable({
        startY: 28,
        margin: { left: marginX, right: marginX },
        theme: 'grid',
        styles: { font: fontName },
        head: [['Date', 'Rake No', 'Train No', 'Data Entered By']],
        body: [[
            cleanStr(basic.Date) || '-',
            cleanStr(basic.RakeNo) || '-',
            cleanStr(basic.TrainNo) || '-',
            cleanStr(basic.DataEnteredBy) || '-'
        ]],
        headStyles: {
            font: fontName,
            fillColor: [30, 58, 138],
            textColor: 255,
            fontStyle: 'bold',
            fontSize: 9,
            cellPadding: 3
        },
        bodyStyles: {
            font: fontName,
            fontSize: 9.5,
            fontStyle: 'bold',
            textColor: [15, 23, 42],
            cellPadding: 3.5
        }
    });

    function drawSectionTitle(title) {
        let y = (doc.lastAutoTable ? doc.lastAutoTable.finalY : 50) + 8;
        if (y > 265) {
            doc.addPage();
            y = 16;
        }
        doc.setFont(fontName, 'bold');
        doc.setFontSize(10.5);
        doc.setTextColor(15, 23, 42);
        doc.text(title, marginX, y);
        return y + 2.5;
    }

    // 3. Section 1: Defects Table
    const sec1Y = drawSectionTitle(`Section 1: Defects (${defects.length})`);
    const defectBody = defects.length > 0
        ? defects.map((d, i) => [
            String(i + 1),
            cleanStr(d.CoachNo) || '-',
            cleanStr(d.Category) || '-',
            cleanStr(d.IssueDescription) || '-'
        ])
        : [[{ content: 'NIL - No Defects Reported', colSpan: 4, styles: { halign: 'center', fontStyle: 'italic', textColor: [100, 116, 139] } }]];

    doc.autoTable({
        startY: sec1Y,
        margin: { left: marginX, right: marginX },
        theme: 'grid',
        styles: { font: fontName },
        head: [['S.No', 'Coach No', 'Defect Category', 'Issue Description']],
        body: defectBody,
        headStyles: { font: fontName, fillColor: [51, 65, 85], textColor: 255, fontStyle: 'bold', fontSize: 8.5 },
        bodyStyles: { font: fontName, fontSize: 8.5, textColor: [30, 41, 59], cellPadding: 2.5 },
        columnStyles: {
            0: { cellWidth: 12, halign: 'center' },
            1: { cellWidth: 28 },
            2: { cellWidth: 38 },
            3: { cellWidth: 'auto' }
        }
    });

    // 4. Section 2: Rail Madad Complaints Table
    const sec2Y = drawSectionTitle(`Section 2: Rail Madad Complaints (${railMadad.length})`);
    const rmBody = railMadad.length > 0
        ? railMadad.map((rm, i) => [
            String(i + 1),
            cleanStr(rm.CoachNo) + (rm.SeatNo ? '\nSeat: ' + cleanStr(rm.SeatNo) : '') || '-',
            cleanStr(rm.RMReferenceNo) || '-',
            [cleanStr(rm.MainCategory), cleanStr(rm.SubCategory)].filter(Boolean).join('\n') || '-',
            cleanStr(rm.ComplaintDescription) || '-',
            cleanStr(rm.ActionTaken) || '-'
        ])
        : [[{ content: 'NIL - No Rail Madad Complaints Reported', colSpan: 6, styles: { halign: 'center', fontStyle: 'italic', textColor: [100, 116, 139] } }]];

    doc.autoTable({
        startY: sec2Y,
        margin: { left: marginX, right: marginX },
        theme: 'grid',
        styles: { font: fontName },
        head: [['S.No', 'Coach', 'RM Ref', 'Category', 'Complaint Description', 'Action Taken']],
        body: rmBody,
        headStyles: { font: fontName, fillColor: [51, 65, 85], textColor: 255, fontStyle: 'bold', fontSize: 8.5 },
        bodyStyles: { font: fontName, fontSize: 8, textColor: [30, 41, 59], cellPadding: 2.5 },
        columnStyles: {
            0: { cellWidth: 11, halign: 'center' },
            1: { cellWidth: 22 },
            2: { cellWidth: 24 },
            3: { cellWidth: 32 },
            4: { cellWidth: 'auto' },
            5: { cellWidth: 42 }
        }
    });

    // 5. Section 3: Detentions Table
    const sec3Y = drawSectionTitle(`Section 3: Detentions (${detentions.length})`);
    const detBody = detentions.length > 0
        ? detentions.map((dt, i) => [
            String(i + 1),
            cleanStr(dt.CoachNo) || '-',
            cleanStr(dt.Station) || '-',
            `${cleanStr(dt.TimeFrom) || '-'} - ${cleanStr(dt.TimeTo) || '-'}\n(${cleanStr(dt.TotalDetention) || '-'})`,
            cleanStr(dt.Category) || '-',
            [
                dt.IssueDescription ? `Reason: ${cleanStr(dt.IssueDescription)}` : '',
                dt.ActionTaken ? `Action: ${cleanStr(dt.ActionTaken)}` : ''
            ].filter(Boolean).join('\n') || '-'
        ])
        : [[{ content: 'NIL - No Detentions Reported', colSpan: 6, styles: { halign: 'center', fontStyle: 'italic', textColor: [100, 116, 139] } }]];

    doc.autoTable({
        startY: sec3Y,
        margin: { left: marginX, right: marginX },
        theme: 'grid',
        styles: { font: fontName },
        head: [['S.No', 'Coach', 'Station', 'Time (Total)', 'Category', 'Reason & Action Taken']],
        body: detBody,
        headStyles: { font: fontName, fillColor: [51, 65, 85], textColor: 255, fontStyle: 'bold', fontSize: 8.5 },
        bodyStyles: { font: fontName, fontSize: 8, textColor: [30, 41, 59], cellPadding: 2.5 },
        columnStyles: {
            0: { cellWidth: 11, halign: 'center' },
            1: { cellWidth: 22 },
            2: { cellWidth: 24 },
            3: { cellWidth: 28 },
            4: { cellWidth: 28 },
            5: { cellWidth: 'auto' }
        }
    });

    // 6. Footer on every page
    const totalPages = doc.internal.getNumberOfPages();
    const pageHeight = doc.internal.pageSize.getHeight();
    for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFont(fontName, 'normal');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text('VB APP  |  SBC Coaching Depot', marginX, pageHeight - 8);
        doc.text(`Page ${i} of ${totalPages}`, pageWidth - marginX, pageHeight - 8, { align: 'right' });
    }

    const safeTrain = String(basic.TrainNo || '').replace(/[^a-zA-Z0-9_-]+/g, '-');
    const fileName = `Arrival_Report_${basic.RakeNo}_${safeTrain}_${basic.Date}.pdf`;

    let pdfBlob;
    if (hasVfsRoboto) {
        pdfBlob = doc.output('blob');
    } else {
        // Fallback: strip buggy Type 1 font entries
        const rawString = doc.output();
        const patchedString = rawString.replace(/\/FirstChar 32\r?\n\/LastChar 255\r?\n/g, '');
        const bytes = new Uint8Array(patchedString.length);
        for (let i = 0; i < patchedString.length; i++) {
            bytes[i] = patchedString.charCodeAt(i) & 0xff;
        }
        pdfBlob = new Blob([bytes], { type: 'application/pdf' });
    }
    const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });

    generatedPdfState.blob = pdfBlob;
    generatedPdfState.file = pdfFile;
    generatedPdfState.fileName = fileName;
    generatedPdfState.summaryText =
        `VB Arrival Report\nDate: ${basic.Date}\nRake: ${basic.RakeNo} | Train: ${basic.TrainNo}\n` +
        `Defects: ${defects.length} | Rail Madad: ${railMadad.length} | Detentions: ${detentions.length}`;

    openGeneratedPdfPreview(fileName, pdfBlob);
}
window.generateArrivalReportPdf = generateArrivalReportPdf;

function collectMaintenanceReportData() {
    const date = document.getElementById('maintDateInput') ? document.getElementById('maintDateInput').value.trim() : '';
    const rake = document.getElementById('maintRakeSelect') ? document.getElementById('maintRakeSelect').value.trim() : '';
    const train = typeof getMaintTrainValue === 'function' ? getMaintTrainValue() : (document.getElementById('maintTrainInput') ? document.getElementById('maintTrainInput').value.trim() : '');
    const sse = document.getElementById('maintSseInput') ? document.getElementById('maintSseInput').value.trim() : '';

    const todayRemarks = [];
    const container = document.getElementById('maintEntriesContainer');
    if (container) {
        const cards = container.querySelectorAll('.maint-entry-card');
        cards.forEach(card => {
            const coach = card.querySelector('.maint-coach-select') ? card.querySelector('.maint-coach-select').value : '';
            const mainCat = card.querySelector('.maint-main-cat') ? card.querySelector('.maint-main-cat').value : '';
            const subCatSelect = card.querySelector('.maint-sub-cat');
            const customInput = card.querySelector('.maint-sub-cat-custom');
            let subCat = subCatSelect ? subCatSelect.value : '';
            if (subCat === 'Other' && customInput && customInput.value.trim()) {
                subCat = customInput.value.trim();
            }
            const desc = card.querySelector('.maint-desc') ? card.querySelector('.maint-desc').value.trim() : '';
            const action = card.querySelector('.maint-action') ? card.querySelector('.maint-action').value.trim() : '';
            const makeHidden = card.querySelector('.maint-make');
            const make = makeHidden ? makeHidden.value.trim() : (getRakeMake(rake, mainCat, subCat) || '');
            const statusSelect = card.querySelector('.maint-status-select');
            const attentionStatus = statusSelect ? statusSelect.value : 'Attended';
            const attendedDateVal = (attentionStatus === 'Pending') ? '' : date;

            if (coach || mainCat || desc || action) {
                todayRemarks.push({
                    CoachNo: coach,
                    MainCategory: mainCat,
                    SubCategory: subCat,
                    Make: make,
                    DefectDescription: desc,
                    AttentionGiven: action,
                    AttentionStatus: attentionStatus,
                    AttendedDate: attendedDateVal
                });
            }
        });
    }

    const previousPending = [];
    const pendingCards = document.querySelectorAll('#maintPendingContainer .maint-pending-card');
    pendingCards.forEach((pCard, idx) => {
        const orig = (loadedPendingRemarks && loadedPendingRemarks[idx]) || {};
        const coachSel = pCard.querySelector('.pending-coach-select');
        const mainSel = pCard.querySelector('.pending-main-cat');
        const subSel = pCard.querySelector('.pending-sub-cat');
        const customSub = pCard.querySelector('.pending-sub-cat-custom');
        const descText = pCard.querySelector('.pending-desc-text');
        const pStatusSelect = pCard.querySelector('.pending-status-select');
        const pAttentionText = pCard.querySelector('.pending-attention-text');

        let subVal = subSel ? subSel.value : (orig.SubCategory || '');
        if (subVal === 'Other' && customSub && customSub.value.trim()) {
            subVal = customSub.value.trim();
        }

        const newStatus = pStatusSelect ? pStatusSelect.value : (orig.AttentionStatus || 'Pending');
        const coachVal = coachSel ? coachSel.value : (orig.CoachNo || '');
        const mainVal = mainSel ? mainSel.value : (orig.MainCategory || '');
        const descVal = descText ? descText.value.trim() : (orig.DefectDescription || '');
        const attentionGivenVal = pAttentionText ? pAttentionText.value.trim() : (orig.AttentionGiven || '');
        const origDate = orig.OriginalDate || '';
        const pMakeHidden = pCard.querySelector('.pending-make') || pCard.querySelector('.maint-make');
        const pMake = (pMakeHidden ? pMakeHidden.value.trim() : '') || orig.Make || getRakeMake(rake, mainVal, subVal) || '';

        previousPending.push({
            OriginalDate: origDate,
            CoachNo: coachVal,
            MainCategory: mainVal,
            SubCategory: subVal,
            Make: pMake,
            DefectDescription: descVal,
            AttentionStatus: newStatus,
            AttentionGiven: attentionGivenVal,
            AttendedDate: (newStatus === 'Attended') ? date : ''
        });
    });

    return {
        basic: {
            Date: date,
            RakeNo: rake,
            TrainNo: train,
            SseName: sse,
            Timestamp: formatToDDMMYYYY(new Date()) + ' ' + new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
        },
        todayRemarks,
        previousPending
    };
}

function generateMaintenanceRemarksPdf() {
    if (!isMaintenanceRemarksSaved) {
        Swal.fire({
            icon: 'warning',
            title: 'Please save before generating PDF',
            text: 'You have unsaved changes or new entries. Please save Maintenance Remarks to Google Sheets before generating or sharing the PDF.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    if (!window.jspdf || !window.jspdf.jsPDF) {
        Swal.fire({
            icon: 'error',
            title: 'PDF Library Not Loaded',
            text: 'Please check your internet connection and refresh the app.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    const report = collectMaintenanceReportData();
    const { basic, todayRemarks, previousPending } = report;

    if (!basic.Date || !basic.RakeNo || !basic.TrainNo) {
        Swal.fire({
            icon: 'warning',
            title: 'Missing Basic Details',
            text: 'Please select Date, Rake Number, and Train Number before generating the PDF.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const marginX = 12;

    const cleanStr = (s) => String(s || '').replace(/[\u00A0\u202F\u200B]/g, ' ');

    const hasVfsRoboto = Boolean(window.pdfMake && window.pdfMake.vfs && window.pdfMake.vfs['Roboto-Regular.ttf']);
    let fontName = 'helvetica';
    if (hasVfsRoboto) {
        try {
            doc.addFileToVFS('Roboto-Regular.ttf', window.pdfMake.vfs['Roboto-Regular.ttf']);
            doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
            if (window.pdfMake.vfs['Roboto-Medium.ttf']) {
                doc.addFileToVFS('Roboto-Medium.ttf', window.pdfMake.vfs['Roboto-Medium.ttf']);
                doc.addFont('Roboto-Medium.ttf', 'Roboto', 'bold');
            }
            fontName = 'Roboto';
        } catch (e) {
            console.warn('Failed to embed Roboto in jsPDF, falling back to standard font:', e);
            fontName = 'helvetica';
        }
    }

    // 1. Header Banner
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageWidth, 24, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont(fontName, 'bold');
    doc.setFontSize(13);
    doc.text('VANDE BHARAT - MAINTENANCE REMARKS REPORT', marginX, 11);
    doc.setFont(fontName, 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(148, 163, 184);
    doc.text(`SBC Coaching Depot  |  Generated: ${cleanStr(basic.Timestamp)}`, marginX, 18);

    // 2. Top Basic Details Table
    doc.autoTable({
        startY: 28,
        margin: { left: marginX, right: marginX },
        theme: 'grid',
        styles: { font: fontName },
        head: [['Date', 'Rake No', 'Train No', 'SSE Incharge Name']],
        body: [[
            cleanStr(basic.Date) || '-',
            cleanStr(basic.RakeNo) || '-',
            cleanStr(basic.TrainNo) || '-',
            cleanStr(basic.SseName) || '-'
        ]],
        headStyles: {
            font: fontName,
            fillColor: [30, 58, 138],
            textColor: 255,
            fontStyle: 'bold',
            fontSize: 9,
            cellPadding: 3
        },
        bodyStyles: {
            font: fontName,
            fontSize: 9.5,
            fontStyle: 'bold',
            textColor: [15, 23, 42],
            cellPadding: 3.5
        }
    });

    function drawSectionTitle(title, color) {
        let y = (doc.lastAutoTable ? doc.lastAutoTable.finalY : 50) + 8;
        if (y > 265) {
            doc.addPage();
            y = 16;
        }
        doc.setFont(fontName, 'bold');
        doc.setFontSize(10.5);
        doc.setTextColor(...(color || [15, 23, 42]));
        doc.text(title, marginX, y);
        return y + 2.5;
    }

    // 3. Section 1: Today's Defect Remarks
    const sec1Y = drawSectionTitle(`1. Today's Defect Remarks (${todayRemarks.length})`, [15, 23, 42]);
    const todayBody = todayRemarks.length > 0
        ? todayRemarks.map((r, i) => [
            String(i + 1),
            cleanStr(r.CoachNo) || '-',
            ([cleanStr(r.MainCategory), cleanStr(r.SubCategory)].filter(Boolean).join(' - ') + (r.Make ? `\n(Make: ${cleanStr(r.Make)})` : '')) || '-',
            cleanStr(r.DefectDescription) || '-',
            cleanStr(r.AttentionStatus) || 'Attended',
            cleanStr(r.AttentionGiven) || '-',
            cleanStr(r.AttendedDate) || '-'
        ])
        : [[{ content: 'NIL - No Remarks Reported for Today', colSpan: 7, styles: { halign: 'center', fontStyle: 'italic', textColor: [100, 116, 139] } }]];

    doc.autoTable({
        startY: sec1Y,
        margin: { left: marginX, right: marginX },
        theme: 'grid',
        styles: { font: fontName },
        head: [['S.No', 'Coach', 'Category', 'Defect Description', 'Status', 'Attention Given', 'Attended Date']],
        body: todayBody,
        headStyles: { font: fontName, fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold', fontSize: 8.5 },
        bodyStyles: { font: fontName, fontSize: 8, textColor: [30, 41, 59], cellPadding: 2.5 },
        columnStyles: {
            0: { cellWidth: 10, halign: 'center' },
            1: { cellWidth: 18 },
            2: { cellWidth: 28 },
            3: { cellWidth: 'auto' },
            4: { cellWidth: 18, halign: 'center' },
            5: { cellWidth: 36 },
            6: { cellWidth: 20, halign: 'center' }
        },
        didParseCell: function (data) {
            if (data.section === 'body' && data.column.index === 4) {
                const txt = String(data.cell.raw || '');
                if (txt === 'Pending') {
                    data.cell.styles.textColor = [217, 119, 6];
                    data.cell.styles.fontStyle = 'bold';
                } else if (txt === 'Attended') {
                    data.cell.styles.textColor = [16, 149, 102];
                    data.cell.styles.fontStyle = 'bold';
                }
            }
        }
    });

    // 4. Section 2: Pending Defects from Previous Dates
    const sec2Y = drawSectionTitle(`2. Pending Defects - Previous Dates (${previousPending.length})`, [180, 83, 9]);
    const pendingBody = previousPending.length > 0
        ? previousPending.map((p, i) => [
            String(i + 1),
            cleanStr(p.OriginalDate) || '-',
            cleanStr(p.CoachNo) || '-',
            ([cleanStr(p.MainCategory), cleanStr(p.SubCategory)].filter(Boolean).join(' - ') + (p.Make ? `\n(Make: ${cleanStr(p.Make)})` : '')) || '-',
            cleanStr(p.DefectDescription) || '-',
            cleanStr(p.AttentionStatus) || 'Pending',
            cleanStr(p.AttentionGiven) || (p.AttentionStatus === 'Attended' ? `Attended on ${basic.Date}` : '-')
        ])
        : [[{ content: 'NIL - No Pending Defects from Previous Dates for this Rake', colSpan: 7, styles: { halign: 'center', fontStyle: 'italic', textColor: [100, 116, 139] } }]];

    doc.autoTable({
        startY: sec2Y,
        margin: { left: marginX, right: marginX },
        theme: 'grid',
        styles: { font: fontName },
        head: [['S.No', 'Logged Date', 'Coach', 'Category', 'Defect Description', 'Status', 'Attention Given / Remarks']],
        body: pendingBody,
        headStyles: { font: fontName, fillColor: [180, 83, 9], textColor: 255, fontStyle: 'bold', fontSize: 8.5 },
        bodyStyles: { font: fontName, fontSize: 8, textColor: [30, 41, 59], cellPadding: 2.5 },
        columnStyles: {
            0: { cellWidth: 10, halign: 'center' },
            1: { cellWidth: 20, halign: 'center' },
            2: { cellWidth: 18 },
            3: { cellWidth: 28 },
            4: { cellWidth: 'auto' },
            5: { cellWidth: 18, halign: 'center' },
            6: { cellWidth: 38 }
        },
        didParseCell: function (data) {
            if (data.section === 'body' && data.column.index === 5) {
                const txt = String(data.cell.raw || '');
                if (txt === 'Pending') {
                    data.cell.styles.textColor = [217, 119, 6];
                    data.cell.styles.fontStyle = 'bold';
                } else if (txt === 'Attended') {
                    data.cell.styles.textColor = [16, 149, 102];
                    data.cell.styles.fontStyle = 'bold';
                }
            }
        }
    });

    // 5. Footer on every page
    const totalPages = doc.internal.getNumberOfPages();
    const pageHeight = doc.internal.pageSize.getHeight();
    for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFont(fontName, 'normal');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text('VB APP  |  SBC Coaching Depot', marginX, pageHeight - 8);
        doc.text(`Page ${i} of ${totalPages}`, pageWidth - marginX, pageHeight - 8, { align: 'right' });
    }

    const safeTrain = String(basic.TrainNo || '').replace(/[^a-zA-Z0-9_-]+/g, '-');
    const fileName = `Maintenance_Remarks_${basic.RakeNo}_${safeTrain}_${basic.Date}.pdf`;

    let pdfBlob;
    if (hasVfsRoboto) {
        pdfBlob = doc.output('blob');
    } else {
        const rawString = doc.output();
        const patchedString = rawString.replace(/\/FirstChar 32\r?\n\/LastChar 255\r?\n/g, '');
        const bytes = new Uint8Array(patchedString.length);
        for (let i = 0; i < patchedString.length; i++) {
            bytes[i] = patchedString.charCodeAt(i) & 0xff;
        }
        pdfBlob = new Blob([bytes], { type: 'application/pdf' });
    }
    const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });

    generatedPdfState.blob = pdfBlob;
    generatedPdfState.file = pdfFile;
    generatedPdfState.fileName = fileName;
    generatedPdfState.summaryText =
        `VB Maintenance Remarks Report\nDate: ${basic.Date}\nRake: ${basic.RakeNo} | Train: ${basic.TrainNo}\n` +
        `SSE: ${basic.SseName}\nToday's Defects: ${todayRemarks.length} | Previous Pending: ${previousPending.length}`;

    openGeneratedPdfPreview(fileName, pdfBlob);
}
window.generateMaintenanceRemarksPdf = generateMaintenanceRemarksPdf;

// ============================================================
// AXLE TEMPERATURE LOG PDF GENERATION, PREVIEW & SHARE
// ============================================================

function collectTemperatureReportData() {
    const train = trainSelect ? trainSelect.value.trim() : '';
    const station = stationSelect ? stationSelect.value.trim() : '';
    const dateVal = dateInput ? dateInput.value.trim() : '';
    const date = formatToDDMMYYYY(dateVal);
    const technician = technicianSelect ? technicianSelect.value.trim() : '';

    const currentCoaches = (TRAIN_COACHES[train] || []);
    const coachData = [];

    currentCoaches.forEach(coach => {
        const row = {
            coach: coach.toUpperCase(),
            L1: '', R1: '', Diff1: '',
            L2: '', R2: '', Diff2: '',
            L3: '', R3: '', Diff3: '',
            L4: '', R4: '', Diff4: '',
            maxTemp: null,
            hasRedAlert: false,
            hasOrangeAlert: false,
            filledCount: 0
        };

        let maxT = -Infinity;

        [1, 2, 3, 4].forEach(axleNum => {
            const lInput = document.querySelector(`input[name="${coach}_L${axleNum}"]`);
            const rInput = document.querySelector(`input[name="${coach}_R${axleNum}"]`);
            const lVal = lInput && lInput.value.trim() !== '' ? parseFloat(lInput.value) : null;
            const rVal = rInput && rInput.value.trim() !== '' ? parseFloat(rInput.value) : null;

            let diff = null;
            if (lVal !== null && rVal !== null && !isNaN(lVal) && !isNaN(rVal)) {
                diff = Math.abs(lVal - rVal);
                row[`Diff${axleNum}`] = diff.toFixed(1);
            }

            if (lVal !== null && !isNaN(lVal)) {
                row[`L${axleNum}`] = lVal.toFixed(1);
                row.filledCount++;
                if (lVal > maxT) maxT = lVal;
                const alertL = getTemperatureAlertLevel(lVal, diff);
                if (alertL === 'red') row.hasRedAlert = true;
                else if (alertL === 'orange') row.hasOrangeAlert = true;
            }
            if (rVal !== null && !isNaN(rVal)) {
                row[`R${axleNum}`] = rVal.toFixed(1);
                row.filledCount++;
                if (rVal > maxT) maxT = rVal;
                const alertR = getTemperatureAlertLevel(rVal, diff);
                if (alertR === 'red') row.hasRedAlert = true;
                else if (alertR === 'orange') row.hasOrangeAlert = true;
            }
        });

        if (maxT > -Infinity) row.maxTemp = maxT.toFixed(1);
        coachData.push(row);
    });

    return {
        basic: {
            TrainNo: train,
            Station: station,
            Date: date,
            Technician: technician,
            Timestamp: formatToDDMMYYYY(new Date()) + ' ' + new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
        },
        coachData
    };
}

function generateTemperaturePdf() {
    if (!isTemperatureSaved) {
        Swal.fire({
            icon: 'warning',
            title: 'Please save before generating PDF',
            text: 'You have unsaved changes or new entries. Please save records to Google Sheets before generating or sharing the PDF.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    if (!window.jspdf || !window.jspdf.jsPDF) {
        Swal.fire({
            icon: 'error',
            title: 'PDF Library Not Loaded',
            text: 'Please check your internet connection and refresh the app.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    const report = collectTemperatureReportData();
    const { basic, coachData } = report;

    if (!basic.TrainNo || !basic.Station || !basic.Date) {
        Swal.fire({
            icon: 'warning',
            title: 'Missing Details',
            text: 'Please select Train Number, Station, and Date before generating the PDF.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    const filledCoaches = coachData.filter(c => c.filledCount > 0);
    if (filledCoaches.length === 0) {
        Swal.fire({
            icon: 'warning',
            title: 'No Temperature Data',
            text: 'No temperature readings entered for any coach. Please enter or load temperature data first.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const marginX = 10;

    const cleanStr = (s) => String(s || '').replace(/[\u00A0\u202F\u200B]/g, ' ');

    const hasVfsRoboto = Boolean(window.pdfMake && window.pdfMake.vfs && window.pdfMake.vfs['Roboto-Regular.ttf']);
    let fontName = 'helvetica';
    if (hasVfsRoboto) {
        try {
            doc.addFileToVFS('Roboto-Regular.ttf', window.pdfMake.vfs['Roboto-Regular.ttf']);
            doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
            if (window.pdfMake.vfs['Roboto-Medium.ttf']) {
                doc.addFileToVFS('Roboto-Medium.ttf', window.pdfMake.vfs['Roboto-Medium.ttf']);
                doc.addFont('Roboto-Medium.ttf', 'Roboto', 'bold');
            }
            fontName = 'Roboto';
        } catch (e) {
            fontName = 'helvetica';
        }
    }

    // 1. Header Banner
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageWidth, 22, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont(fontName, 'bold');
    doc.setFontSize(13.5);
    doc.text('VANDE BHARAT ESCORTING - AXLE BOX TEMPERATURE LOG', marginX, 10);
    doc.setFont(fontName, 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(148, 163, 184);
    doc.text(`SBC Coaching Depot  |  Generated: ${cleanStr(basic.Timestamp)}`, marginX, 17);

    // 2. Top Basic Details Table
    doc.autoTable({
        startY: 25,
        margin: { left: marginX, right: marginX },
        theme: 'grid',
        styles: { font: fontName },
        head: [['Date', 'Train / Rake No', 'Station', 'Staff Token No']],
        body: [[
            cleanStr(basic.Date) || '-',
            cleanStr(basic.TrainNo) || '-',
            cleanStr(basic.Station) || '-',
            cleanStr(basic.Technician) || '-'
        ]],
        headStyles: {
            font: fontName,
            fillColor: [30, 58, 138],
            textColor: 255,
            fontStyle: 'bold',
            fontSize: 9,
            cellPadding: 2.5
        },
        bodyStyles: {
            font: fontName,
            fontSize: 9.5,
            fontStyle: 'bold',
            textColor: [15, 23, 42],
            cellPadding: 2.5
        }
    });

    // 3. Coach Temperature Table
    const tableStartY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : 40) + 4;

    const tableHead = [
        [
            { content: 'Coach', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
            { content: 'Axle 1 (°C)', colSpan: 3, styles: { halign: 'center' } },
            { content: 'Axle 2 (°C)', colSpan: 3, styles: { halign: 'center' } },
            { content: 'Axle 3 (°C)', colSpan: 3, styles: { halign: 'center' } },
            { content: 'Axle 4 (°C)', colSpan: 3, styles: { halign: 'center' } },
            { content: 'Max', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
            { content: 'Status', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } }
        ],
        [
            'L1', 'R1', 'Diff',
            'L2', 'R2', 'Diff',
            'L3', 'R3', 'Diff',
            'L4', 'R4', 'Diff'
        ]
    ];

    const tableBody = coachData.map(c => {
        let statusStr = '-';
        if (c.filledCount > 0) {
            if (c.hasRedAlert) statusStr = 'RED';
            else if (c.hasOrangeAlert) statusStr = 'ORANGE';
            else statusStr = 'GREEN';
        }
        return [
            c.coach,
            c.L1 || '-', c.R1 || '-', c.Diff1 || '-',
            c.L2 || '-', c.R2 || '-', c.Diff2 || '-',
            c.L3 || '-', c.R3 || '-', c.Diff3 || '-',
            c.L4 || '-', c.R4 || '-', c.Diff4 || '-',
            c.maxTemp !== null ? `${c.maxTemp}` : '-',
            statusStr
        ];
    });

    doc.autoTable({
        startY: tableStartY,
        margin: { left: marginX, right: marginX },
        theme: 'grid',
        styles: {
            font: fontName,
            fontSize: 8.5,
            cellPadding: 2,
            halign: 'center',
            valign: 'middle'
        },
        columnStyles: {
            0: { halign: 'left', fontStyle: 'bold', cellWidth: 32 },
            1: { cellWidth: 17 }, 2: { cellWidth: 17 }, 3: { cellWidth: 17 },
            4: { cellWidth: 17 }, 5: { cellWidth: 17 }, 6: { cellWidth: 17 },
            7: { cellWidth: 17 }, 8: { cellWidth: 17 }, 9: { cellWidth: 17 },
            10: { cellWidth: 17 }, 11: { cellWidth: 17 }, 12: { cellWidth: 17 },
            13: { cellWidth: 18, fontStyle: 'bold' },
            14: { cellWidth: 18, fontStyle: 'bold' }
        },
        head: tableHead,
        headStyles: {
            font: fontName,
            fillColor: [15, 23, 42],
            textColor: 255,
            fontStyle: 'bold',
            fontSize: 8.5,
            cellPadding: 2.2
        },
        body: tableBody,
        didParseCell: function (data) {
            if (data.section === 'body') {
                const colIdx = data.column.index;
                const cellVal = parseFloat(data.cell.text[0]);

                // Map L & R columns to their respective Diff column:
                // Axle 1: L1(1), R1(2) -> Diff1(3)
                // Axle 2: L2(4), R2(5) -> Diff2(6)
                // Axle 3: L3(7), R3(8) -> Diff3(9)
                // Axle 4: L4(10), R4(11) -> Diff4(12)
                const axleMapping = { 1: 3, 2: 3, 4: 6, 5: 6, 7: 9, 8: 9, 10: 12, 11: 12 };

                if (axleMapping[colIdx] !== undefined && !isNaN(cellVal)) {
                    const diffCol = axleMapping[colIdx];
                    const rawDiff = data.row.raw[diffCol];
                    const diffVal = (rawDiff !== '-' && rawDiff !== undefined) ? parseFloat(rawDiff) : null;
                    const alertLevel = getTemperatureAlertLevel(cellVal, !isNaN(diffVal) ? diffVal : null);

                    if (alertLevel === 'red') {
                        data.cell.styles.fillColor = [254, 226, 226];
                        data.cell.styles.textColor = [185, 28, 28];
                        data.cell.styles.fontStyle = 'bold';
                    } else if (alertLevel === 'orange') {
                        data.cell.styles.fillColor = [255, 237, 213];
                        data.cell.styles.textColor = [194, 65, 12];
                        data.cell.styles.fontStyle = 'bold';
                    }
                }

                // Diff values (3, 6, 9, 12)
                if ([3, 6, 9, 12].includes(colIdx) && !isNaN(cellVal)) {
                    if (cellVal > 20) {
                        data.cell.styles.fillColor = [255, 237, 213];
                        data.cell.styles.textColor = [194, 65, 12];
                        data.cell.styles.fontStyle = 'bold';
                    }
                }

                // Max Temp column (13)
                if (colIdx === 13 && !isNaN(cellVal)) {
                    if (cellVal > 80) {
                        data.cell.styles.textColor = [185, 28, 28];
                        data.cell.styles.fontStyle = 'bold';
                    } else if (cellVal > 65) {
                        data.cell.styles.textColor = [194, 65, 12];
                        data.cell.styles.fontStyle = 'bold';
                    }
                }

                // Status column (14)
                if (colIdx === 14) {
                    const statusText = (data.cell.text[0] || '').trim().toUpperCase();
                    if (statusText === 'RED' || statusText === 'ALERT') {
                        data.cell.styles.fillColor = [254, 226, 226];
                        data.cell.styles.textColor = [185, 28, 28];
                        data.cell.styles.fontStyle = 'bold';
                    } else if (statusText === 'ORANGE' || statusText === 'WARN') {
                        data.cell.styles.fillColor = [255, 237, 213];
                        data.cell.styles.textColor = [194, 65, 12];
                        data.cell.styles.fontStyle = 'bold';
                    } else if (statusText === 'GREEN' || statusText === 'OK') {
                        data.cell.styles.fillColor = [236, 253, 245];
                        data.cell.styles.textColor = [5, 150, 105];
                        data.cell.styles.fontStyle = 'bold';
                    }
                }
            }
        }
    });

    // 4. Legend & Summary
    let legendY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : 170) + 5;
    if (legendY > 188) {
        doc.addPage();
        legendY = 15;
    }
    doc.setFont(fontName, 'bold');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    doc.text('Temperature Color Coding & Alert Thresholds:', marginX, legendY);

    doc.setFont(fontName, 'normal');
    doc.setFontSize(7.5);

    // Red Alert Line
    doc.setTextColor(185, 28, 28);
    doc.text('● RED: Temperature > 80°C  |  OR  Temperature ≥ 50°C with Axle Difference |L - R| > 20°C  (Coach should be withdrawn from service)', marginX + 2, legendY + 4.5);

    // Orange Warning Line
    doc.setTextColor(194, 65, 12);
    doc.text('● ORANGE: Temperature > 65°C with Axle Diff |L - R| ≤ 20°C  |  OR  Temperature < 50°C with Axle Diff |L - R| > 20°C  (check temperature at next halting station)', marginX + 2, legendY + 8.5);

    // Normal Line
    doc.setTextColor(5, 150, 105);
    doc.text('● GREEN: Temperature ≤ 65°C and Axle Difference |L - R| ≤ 20°C', marginX + 2, legendY + 12.5);

    // Save and preview
    const safeTrain = String(basic.TrainNo || '').replace(/[^a-zA-Z0-9_-]+/g, '-');
    const safeStation = String(basic.Station || '').replace(/[^a-zA-Z0-9_-]+/g, '-');
    const fileName = `Axle_Temp_Log_${safeTrain}_${safeStation}_${basic.Date}.pdf`;

    let pdfBlob;
    if (hasVfsRoboto) {
        pdfBlob = doc.output('blob');
    } else {
        const rawString = doc.output();
        const patchedString = rawString.replace(/\/FirstChar 32\r?\n\/LastChar 255\r?\n/g, '');
        const bytes = new Uint8Array(patchedString.length);
        for (let i = 0; i < patchedString.length; i++) {
            bytes[i] = patchedString.charCodeAt(i) & 0xff;
        }
        pdfBlob = new Blob([bytes], { type: 'application/pdf' });
    }
    const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });

    generatedPdfState.blob = pdfBlob;
    generatedPdfState.file = pdfFile;
    generatedPdfState.fileName = fileName;
    generatedPdfState.summaryText =
        `VB Axle Temperature Log\nDate: ${basic.Date} | Station: ${basic.Station}\n` +
        `Train/Rake: ${basic.TrainNo} | Staff Token: ${basic.Technician || '-'}\n` +
        `Coaches Logged: ${filledCoaches.length} / ${coachData.length}`;

    openGeneratedPdfPreview(fileName, pdfBlob);
}
window.generateTemperaturePdf = generateTemperaturePdf;

async function openGeneratedPdfPreview(fileName, pdfBlob) {
    pushNavState({ screen: 'generatedPdf', fileName: fileName });
    const overlay = document.getElementById('generatedPdfOverlay');
    const titleEl = document.getElementById('generatedPdfTitle');
    const pagesContainer = document.getElementById('generatedPdfPagesContainer');
    const bodyEl = document.getElementById('generatedPdfBody');
    if (!overlay || !pagesContainer) return;

    if (titleEl) titleEl.textContent = fileName;
    pagesContainer.innerHTML = '<div class="manuals-loading"><div class="manuals-spinner"></div><span>Rendering PDF preview...</span></div>';
    overlay.style.display = 'flex';

    try {
        if (!window.pdfjsLib) throw new Error('PDF.js unavailable');
        const arrayBuf = await pdfBlob.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuf }).promise;
        pagesContainer.innerHTML = '';

        const availWidth = Math.max(280, Math.min((bodyEl ? bodyEl.clientWidth : window.innerWidth) - 24, 860));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        for (let p = 1; p <= pdf.numPages; p++) {
            const page = await pdf.getPage(p);
            const vp1 = page.getViewport({ scale: 1.0 });
            const scale = availWidth / vp1.width;
            const viewport = page.getViewport({ scale });

            const wrapper = document.createElement('div');
            wrapper.className = 'pdf-page-wrapper';
            wrapper.style.width = `${Math.floor(viewport.width)}px`;
            wrapper.style.height = `${Math.floor(viewport.height)}px`;

            const canvas = document.createElement('canvas');
            canvas.width = Math.floor(viewport.width * dpr);
            canvas.height = Math.floor(viewport.height * dpr);
            wrapper.appendChild(canvas);
            pagesContainer.appendChild(wrapper);

            const ctx = canvas.getContext('2d');
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            await page.render({ canvasContext: ctx, viewport }).promise;
        }
        try { pdf.destroy(); } catch (e) { }
    } catch (err) {
        pagesContainer.innerHTML = `
            <div class="manuals-empty">
                <p>PDF generated successfully: <strong>${escapeHtml(fileName)}</strong></p>
                <p style="margin-top:0.5rem;">Tap <strong>Share</strong> or <strong>Save</strong> above.</p>
            </div>
        `;
    }
}

function downloadGeneratedArrivalPdf() {
    if (!generatedPdfState.blob) return;
    const url = URL.createObjectURL(generatedPdfState.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = generatedPdfState.fileName || 'Arrival_Report.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
}
window.downloadGeneratedArrivalPdf = downloadGeneratedArrivalPdf;

async function shareGeneratedArrivalPdf() {
    if (!generatedPdfState.file) return;

    const shareData = {
        files: [generatedPdfState.file],
        title: generatedPdfState.fileName,
        text: generatedPdfState.summaryText
    };

    if (navigator.canShare && navigator.canShare({ files: [generatedPdfState.file] })) {
        try {
            await navigator.share(shareData);
            return;
        } catch (err) {
            if (err && err.name === 'AbortError') return; // User closed share sheet
            console.warn('Web Share API failed, falling back:', err);
        }
    }

    // Fallback for desktop browsers that do not support sharing PDF files directly
    downloadGeneratedArrivalPdf();
    const encodedText = encodeURIComponent(generatedPdfState.summaryText);
    Swal.fire({
        icon: 'info',
        title: 'PDF Downloaded',
        html: `
            <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 1rem;">
                Your browser doesn't support attaching PDF files directly to the OS share menu, so <strong>${escapeHtml(generatedPdfState.fileName)}</strong> has been downloaded. You can attach it in:
            </p>
            <div style="display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap;">
                <a href="https://wa.me/?text=${encodedText}" target="_blank" rel="noopener"
                   style="padding: 0.6rem 1rem; background: #25D366; color: #fff; border-radius: 0.5rem; text-decoration: none; font-weight: 600;">
                   WhatsApp
                </a>
                <a href="https://t.me/share/url?url=&text=${encodedText}" target="_blank" rel="noopener"
                   style="padding: 0.6rem 1rem; background: #0088cc; color: #fff; border-radius: 0.5rem; text-decoration: none; font-weight: 600;">
                   Telegram
                </a>
            </div>
        `,
        background: 'var(--surface)',
        color: 'var(--text-main)',
        confirmButtonColor: 'var(--primary)',
        confirmButtonText: 'OK'
    });
}
window.shareGeneratedArrivalPdf = shareGeneratedArrivalPdf;

function closeGeneratedPdfPreview() {
    triggerAppBack();
}
window.closeGeneratedPdfPreview = closeGeneratedPdfPreview;

// ============================================================================
// LOCONET CENTRAL SERVER FAULT DATA VIEWER & API CLIENT
// ============================================================================
let lnState = {
    meta: null,
    allSummary: [],
    allRows: [],
    filteredSummary: [],
    filteredRows: [],
    selectedModule: 'ALL',
    renderedGroups: [],
    groupRowsCache: {},
    expandedGroupKeys: {},
    selectedGroupKeys: {},
    coachIndications: {},
    viewMode: 'grouped',
    allRowsLoaded: false,
    allRowsChronological: [],
    viewAllSelectedModules: null,
    viewAllFilteredRows: [],
    viewAllDisplayLimit: 200,
    availableModulesList: [],
    selectedAllRowSeqs: {}
};

function openLocoNetFaults() {
    pushNavState({ screen: 'loconetFaults' });
    hideAllScreens();
    document.body.classList.add('arrival-report-active');

    const screen = document.getElementById('loconetFaultsScreen');
    if (screen) screen.style.display = 'flex';

    updateFaultWebAppConfigUI();

    if (lnDatePicker && typeof lnDatePicker.setDate === 'function' && !document.getElementById('lnDateInput')?.value) {
        lnDatePicker.setDate(new Date(), false);
    }
    window.scrollTo(0, 0);
}
window.openLocoNetFaults = openLocoNetFaults;

function getFaultWebAppUrl() {
    if (FAULT_WEB_APP_URL && FAULT_WEB_APP_URL.trim()) return FAULT_WEB_APP_URL.trim();
    try {
        return (localStorage.getItem('vb_fault_webapp_url') || '').trim();
    } catch (e) {
        return '';
    }
}

function updateFaultWebAppConfigUI() {
    const inp = document.getElementById('lnWebAppUrlInput');
    const badge = document.getElementById('lnUrlSavedBadge');
    const box = document.getElementById('lnWebAppConfigBox');
    const saved = getFaultWebAppUrl();
    if (inp && saved && !inp.value) inp.value = saved;
    if (badge) {
        badge.textContent = saved ? '✓ Connected to VB fault code' : 'Paste deployed FAULT_appscript URL';
        badge.style.color = saved ? '#10b981' : 'var(--text-muted)';
    }
    // Keep config box collapsible if hardcoded in code, visible when setting up
    if (box && FAULT_WEB_APP_URL && FAULT_WEB_APP_URL.trim()) {
        box.style.display = 'none';
    }
}

function saveFaultWebAppUrl() {
    const inp = document.getElementById('lnWebAppUrlInput');
    const val = inp ? inp.value.trim() : '';
    if (!val || !val.startsWith('https://script.google.com/')) {
        Swal.fire({
            icon: 'warning',
            title: 'Invalid URL',
            text: 'Please paste the deployed Web App URL from FAULT_appscript (starts with https://script.google.com/...).',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }
    try {
        localStorage.setItem('vb_fault_webapp_url', val);
    } catch (e) { }
    updateFaultWebAppConfigUI();
    Swal.fire({
        icon: 'success',
        title: 'Fault API URL Saved',
        text: 'Ready to load fault data from VB fault code sheet.',
        background: 'var(--surface)',
        color: 'var(--text-main)',
        confirmButtonColor: '#10b981'
    });
}
window.saveFaultWebAppUrl = saveFaultWebAppUrl;

function handleLnLocoChange() {
    const sel = document.getElementById('lnLocoSelect');
    const otherGroup = document.getElementById('lnOtherLocoGroup');
    if (sel && otherGroup) {
        otherGroup.style.display = (sel.value === 'Other') ? 'block' : 'none';
    }
}
window.handleLnLocoChange = handleLnLocoChange;

function getLnSelectedLoco() {
    const sel = document.getElementById('lnLocoSelect');
    if (sel && sel.value === 'Other') {
        const inp = document.getElementById('lnOtherLocoInput');
        return inp ? inp.value.trim() : '';
    }
    return sel ? sel.value.trim() : '235291';
}

function buildFaultSheetApiUrl(action = 'get_faults', mode = 'compact', syncIfMissing = false) {
    const targetUrl = getFaultWebAppUrl();
    const loco = getLnSelectedLoco() || '235291';
    const dateVal = document.getElementById('lnDateInput')?.value.trim() || '';
    return `${targetUrl}?action=${encodeURIComponent(action)}&password=${encodeURIComponent(currentPassword || '')}&loco=${encodeURIComponent(loco)}&date=${encodeURIComponent(dateVal)}&mode=${encodeURIComponent(mode)}&syncIfMissing=${syncIfMissing ? 'true' : 'false'}`;
}

async function loadLocoNetFaults(forceSyncFromLocoNet = false) {
    if (!currentPassword) {
        handleSessionExpired();
        return;
    }

    const faultUrl = getFaultWebAppUrl();
    if (!faultUrl) {
        Swal.fire({
            icon: 'info',
            title: 'Connect "VB fault code" Sheet First',
            text: 'Paste the deployed FAULT_appscript Web App URL in the box above and click "Save URL".',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        document.getElementById('lnWebAppUrlInput')?.focus();
        return;
    }

    const loco = getLnSelectedLoco();
    const dateVal = document.getElementById('lnDateInput')?.value.trim() || '';
    const statusEl = document.getElementById('lnLoadStatus');
    const loadBtn = document.getElementById('lnLoadBtn');
    const syncBtn = document.getElementById('lnSyncNowBtn');
    const activeBtn = forceSyncFromLocoNet ? syncBtn : loadBtn;
    const btnText = activeBtn?.querySelector('span');
    const spinner = activeBtn?.querySelector('.spinner');

    if (!loco || !dateVal) {
        Swal.fire({
            icon: 'warning',
            title: 'Incomplete Selection',
            text: 'Please select Loco Number and Fault Date.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    if (loadBtn) loadBtn.disabled = true;
    if (syncBtn) syncBtn.disabled = true;
    if (btnText) btnText.textContent = forceSyncFromLocoNet ? 'Syncing LocoNet -> Sheet...' : 'Loading from Google Sheet...';
    if (spinner) spinner.classList.remove('hidden');
    if (statusEl) {
        statusEl.textContent = forceSyncFromLocoNet
            ? `Downloading ${loco} faults for ${dateVal} from loconet.in and saving to sheet ${loco}_${dateVal}...`
            : `Reading sheet "${loco}_${dateVal}" from VB fault code...`;
        statusEl.style.color = '#38bdf8';
    }

    try {
        const action = forceSyncFromLocoNet ? 'sync_loconet_faults' : 'get_faults';
        const url = buildFaultSheetApiUrl(action, 'summary', false);
        const res = await fetch(url);
        const result = await res.json();

        if (result.status === 'unauthorized') {
            handleSessionExpired();
            return;
        }

        if (result.status === 'not_found') {
            if (statusEl) {
                statusEl.textContent = `Sheet "${result.sheetName}" does not exist yet in VB fault code.`;
                statusEl.style.color = '#fbbf24';
            }
            const choice = await Swal.fire({
                icon: 'question',
                title: `Sheet "${escapeHtml(result.sheetName)}" Not Found`,
                text: `The scheduled trigger hasn't saved faults for ${loco} on ${dateVal} yet. Download from loconet.in and create sheet "${result.sheetName}" now?`,
                showCancelButton: true,
                confirmButtonText: '🔄 Sync from LocoNet Now',
                cancelButtonText: 'Cancel',
                confirmButtonColor: '#e11d48',
                background: 'var(--surface)',
                color: 'var(--text-main)'
            });
            if (choice.isConfirmed) {
                setTimeout(() => loadLocoNetFaults(true), 50);
            }
            return;
        }

        if (result.status !== 'success') {
            throw new Error(result.message || 'Failed to load fault data');
        }

        lnState.meta = result.meta || {};
        lnState.coachIndications = (result.coachIndications && typeof result.coachIndications === 'object')
            ? result.coachIndications
            : (lnState.meta.coachIndications && typeof lnState.meta.coachIndications === 'object' ? lnState.meta.coachIndications : {});
        lnState.allSummary = Array.isArray(result.summary) ? result.summary : [];
        lnState.allRows = Array.isArray(result.rows) ? result.rows : [];
        lnState.selectedModule = 'ALL';
        lnState.renderedGroups = [];
        lnState.groupRowsCache = {};
        lnState.expandedGroupKeys = {};
        lnState.selectedGroupKeys = {};
        lnState.viewMode = 'grouped';
        lnState.allRowsLoaded = false;
        lnState.allRowsChronological = [];
        lnState.viewAllSelectedModules = null;
        lnState.viewAllFilteredRows = [];
        lnState.viewAllDisplayLimit = 200;
        lnState.availableModulesList = [];
        lnState.selectedAllRowSeqs = {};

        const groupedBtn = document.getElementById('lnModeGroupedBtn');
        const allBtn = document.getElementById('lnModeAllBtn');
        if (groupedBtn) groupedBtn.classList.add('active');
        if (allBtn) allBtn.classList.remove('active');

        const searchInp = document.getElementById('lnFaultSearchInput');
        if (searchInp) searchInp.value = '';
        const fromTimeInp = document.getElementById('lnFromTimeInput');
        if (fromTimeInp) fromTimeInp.value = '';
        const toTimeInp = document.getElementById('lnToTimeInput');
        if (toTimeInp) toTimeInp.value = '';
        const timeBox = document.getElementById('lnAllTimeFilterBox');
        if (timeBox) timeBox.style.display = 'none';
        const clearTimeBtn = document.getElementById('lnClearTimeFilterBtn');
        if (clearTimeBtn) clearTimeBtn.style.display = 'none';

        const sumList = document.getElementById('lnSummaryList');
        if (sumList) sumList.style.display = 'flex';
        const allList = document.getElementById('lnAllFaultsList');
        if (allList) allList.style.display = 'none';
        const allPg = document.getElementById('lnAllFaultsPagination');
        if (allPg) allPg.style.display = 'none';
        const selTb = document.getElementById('lnSelectionToolbar');
        if (selTb) selTb.style.display = 'flex';
        const allTb = document.getElementById('lnAllFaultsToolbar');
        if (allTb) allTb.style.display = 'none';

        applyLocoNetFilters();

        const wrapper = document.getElementById('lnResultsWrapper');
        if (wrapper) wrapper.style.display = 'block';

        const total = lnState.meta.totalRawFaults || lnState.allRows.length || 0;
        const uniq = lnState.meta.uniqueFaults || lnState.allSummary.length || 0;
        const secs = lnState.meta.elapsedMs ? (lnState.meta.elapsedMs / 1000).toFixed(1) + 's' : '';
        const sheetName = result.sheetName || `${loco}_${dateVal}`;
        if (statusEl) {
            statusEl.textContent = total > 0
                ? `✓ Loaded ${total.toLocaleString()} faults (${uniq} unique groups) from sheet "${sheetName}"${secs ? ' in ' + secs : ''}.`
                : `Sheet "${sheetName}" has 0 faults for ${dateVal} — click "🔄 Sync from LocoNet" to fetch from server.`;
            statusEl.style.color = total > 0 ? '#10b981' : 'var(--text-muted)';
        }
    } catch (err) {
        if (statusEl) {
            statusEl.textContent = 'Error: ' + (err.message || 'Network error');
            statusEl.style.color = '#f87171';
        }
        Swal.fire({
            icon: 'error',
            title: 'Load Failed',
            text: err.message || 'Could not read fault data from VB fault code sheet.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: '#ef4444'
        });
    } finally {
        if (loadBtn) {
            loadBtn.disabled = false;
            const sp = loadBtn.querySelector('span');
            if (sp) sp.textContent = '🔍 Load Faults from Google Sheet';
            const sn = loadBtn.querySelector('.spinner');
            if (sn) sn.classList.add('hidden');
        }
        if (syncBtn) {
            syncBtn.disabled = false;
            const sp = syncBtn.querySelector('span');
            if (sp) sp.textContent = '🔄 Sync from LocoNet';
            const sn = syncBtn.querySelector('.spinner');
            if (sn) sn.classList.add('hidden');
        }
    }
}
window.loadLocoNetFaults = loadLocoNetFaults;

function syncLocoNetFaultsNow() {
    return loadLocoNetFaults(true);
}
window.syncLocoNetFaultsNow = syncLocoNetFaultsNow;

function getLnCoachIndication(coachNo, explicitIndication) {
    const exp = String(explicitIndication || '').trim().toUpperCase();
    if (exp) return exp;
    const cleanCoach = String(coachNo || '').replace(/_x0000_/g, '').replace(/\u0000/g, '').trim();
    if (!cleanCoach || cleanCoach === '-') return '';
    const map = lnState.coachIndications || {};
    return String(map[cleanCoach] || '').trim().toUpperCase();
}

function formatLnCoachBadge(coachNo, coachType, explicitIndication, typeSep = ' ') {
    const cleanCoach = String(coachNo || '').replace(/_x0000_/g, '').replace(/\u0000/g, '').trim();
    const ind = getLnCoachIndication(cleanCoach, explicitIndication);
    const cleanType = String(coachType || '').trim();
    const base = ind
        ? (cleanCoach ? `${ind} - ${cleanCoach}` : ind)
        : (cleanCoach || '-');
    return cleanType ? `${base}${typeSep}(${cleanType})` : base;
}

function matchesLnFaultSearch(s, query) {
    if (!query) return true;
    const hay = [
        s.faultCode,
        s.faultDescription,
        s.coachNo,
        getLnCoachIndication(s.coachNo, s.coachIndication),
        s.coachType,
        s.moduleName,
        s.basicUnit,
        ...(Array.isArray(s.locations) ? s.locations : [])
    ].join(' ').toLowerCase();
    return hay.indexOf(query) !== -1;
}

function clearLnFaultSearch() {
    const inp = document.getElementById('lnFaultSearchInput');
    if (inp) inp.value = '';
    applyLocoNetFilters();
}
window.clearLnFaultSearch = clearLnFaultSearch;

function matchesLnRawFaultSearch(r, query) {
    if (!query) return true;
    return r.searchHay.indexOf(query) !== -1;
}

function isLnViewAllModuleChecked(modName) {
    if (lnState.viewAllSelectedModules === null) return true;
    return Boolean(lnState.viewAllSelectedModules[modName]);
}

function parseLnTimeInputSeconds(timeStr, isEnd = false) {
    const clean = String(timeStr || '').trim();
    if (!clean) return null;
    const parts = clean.split(':');
    const hh = parseInt(parts[0], 10);
    const mm = parseInt(parts[1] || '0', 10);
    if (Number.isNaN(hh) || Number.isNaN(mm)) return null;
    const ss = parts.length >= 3 ? (parseInt(parts[2], 10) || 0) : (isEnd ? 59 : 0);
    return hh * 3600 + mm * 60 + ss;
}

function getLnRowTimeOfDaySeconds(tsStr, tsMs) {
    if (typeof tsMs === 'number' && !Number.isNaN(tsMs)) {
        const d = new Date(tsMs);
        return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
    }
    const m = String(tsStr || '').match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
    if (!m) return null;
    return (parseInt(m[1], 10) || 0) * 3600 + (parseInt(m[2], 10) || 0) * 60 + (parseInt(m[3] || '0', 10) || 0);
}

function handleLnTimeFilterChange() {
    lnState.viewAllDisplayLimit = 200;
    applyLocoNetFilters();
}
window.handleLnTimeFilterChange = handleLnTimeFilterChange;

function clearLnTimeFilter() {
    const fromInp = document.getElementById('lnFromTimeInput');
    const toInp = document.getElementById('lnToTimeInput');
    if (fromInp) fromInp.value = '';
    if (toInp) toInp.value = '';
    lnState.viewAllDisplayLimit = 200;
    applyLocoNetFilters();
}
window.clearLnTimeFilter = clearLnTimeFilter;

function applyLocoNetFilters() {
    const modFilter = lnState.selectedModule || 'ALL';
    const rawQuery = (document.getElementById('lnFaultSearchInput')?.value || '').trim();
    const q = rawQuery.toLowerCase();
    const clearBtn = document.getElementById('lnFaultSearchClearBtn');
    if (clearBtn) clearBtn.style.display = q ? 'inline-block' : 'none';

    const fromTimeVal = document.getElementById('lnFromTimeInput')?.value || '';
    const toTimeVal = document.getElementById('lnToTimeInput')?.value || '';
    const fromSec = parseLnTimeInputSeconds(fromTimeVal, false);
    const toSec = parseLnTimeInputSeconds(toTimeVal, true);
    const hasTimeFilter = (fromSec !== null || toSec !== null);
    const clearTimeBtn = document.getElementById('lnClearTimeFilterBtn');
    if (clearTimeBtn) clearTimeBtn.style.display = hasTimeFilter ? 'inline-block' : 'none';

    lnState.filteredRows = lnState.allRows.filter(f => {
        const mod = f[5];
        if (modFilter !== 'ALL' && mod !== modFilter) return false;
        if (q && f.join(' ').toLowerCase().indexOf(q) === -1) return false;
        return true;
    });

    lnState.filteredSummary = lnState.allSummary.filter(s => {
        if (modFilter !== 'ALL' && s.moduleName !== modFilter) return false;
        if (!matchesLnFaultSearch(s, q)) return false;
        return true;
    });

    if (lnState.viewMode === 'all') {
        lnState.viewAllFilteredRows = (lnState.allRowsChronological || []).filter(r => {
            if (!isLnViewAllModuleChecked(r.mod)) return false;
            if (hasTimeFilter) {
                if (r.timeOfDaySec === null) return false;
                if (fromSec !== null && r.timeOfDaySec < fromSec) return false;
                if (toSec !== null && r.timeOfDaySec > toSec) return false;
            }
            if (!matchesLnRawFaultSearch(r, q)) return false;
            return true;
        });
    }

    const countEl = document.getElementById('lnSearchResultCount');
    if (countEl) {
        if (lnState.viewMode === 'all') {
            const matchedCount = lnState.viewAllFilteredRows.length;
            if (q || hasTimeFilter) {
                countEl.textContent = `${matchedCount.toLocaleString()} fault${matchedCount === 1 ? '' : 's'} matched`;
                countEl.style.color = matchedCount > 0 ? '#34d399' : '#f87171';
            } else {
                countEl.textContent = '';
            }
        } else {
            const matchedFaultCount = lnState.filteredSummary.reduce((sum, s) => sum + (Number(s.count) || 0), 0);
            const matchedGroupCount = lnState.filteredSummary.length;
            if (q) {
                countEl.textContent = `${matchedFaultCount.toLocaleString()} fault${matchedFaultCount === 1 ? '' : 's'} (${matchedGroupCount} group${matchedGroupCount === 1 ? '' : 's'}) matched`;
                countEl.style.color = matchedFaultCount > 0 ? '#34d399' : '#f87171';
            } else {
                countEl.textContent = '';
            }
        }
    }

    renderLocoNetMetaAndStats();
    if (lnState.viewMode === 'all') {
        renderLocoNetAllFaultsList();
    } else {
        renderLocoNetSummaryList();
    }
}
window.applyLocoNetFilters = applyLocoNetFilters;

function parseLnTimestampMs(tsStr) {
    const str = String(tsStr || '').trim();
    if (!str) return null;
    let m = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
    if (m) {
        return new Date(
            parseInt(m[3], 10),
            parseInt(m[2], 10) - 1,
            parseInt(m[1], 10),
            parseInt(m[4] || '0', 10),
            parseInt(m[5] || '0', 10),
            parseInt(m[6] || '0', 10)
        ).getTime();
    }
    m = str.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})(?:[\sT]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
    if (m) {
        return new Date(
            parseInt(m[1], 10),
            parseInt(m[2], 10) - 1,
            parseInt(m[3], 10),
            parseInt(m[4] || '0', 10),
            parseInt(m[5] || '0', 10),
            parseInt(m[6] || '0', 10)
        ).getTime();
    }
    const parsed = Date.parse(str);
    return Number.isNaN(parsed) ? null : parsed;
}

function renderLocoNetMetaAndStats() {
    const metaEl = document.getElementById('lnMetaBanner');
    const statsEl = document.getElementById('lnStatsBar');
    const modGridEl = document.getElementById('lnModuleSummaryGrid');
    const clearModBtn = document.getElementById('lnClearModuleBtn');
    const m = lnState.meta || {};
    if (metaEl) {
        const timeSource = (lnState.filteredSummary && lnState.filteredSummary.length > 0)
            ? lnState.filteredSummary
            : lnState.allSummary;
        let minTsVal = Infinity, minTsStr = '';
        let maxTsVal = -Infinity, maxTsStr = '';
        (timeSource || []).forEach(s => {
            [s.firstTime, s.lastTime].forEach(ts => {
                const tStr = String(ts || '').trim();
                if (!tStr) return;
                const ms = parseLnTimestampMs(tStr);
                if (ms !== null) {
                    if (ms < minTsVal) { minTsVal = ms; minTsStr = tStr; }
                    if (ms > maxTsVal) { maxTsVal = ms; maxTsStr = tStr; }
                }
            });
        });
        const fromDisplay = minTsStr || m.fromDate || '-';
        const toDisplay = maxTsStr || m.toDate || '-';

        metaEl.innerHTML = `
            <strong>Loco:</strong> ${escapeHtml(m.locoNo || '-')} &nbsp;|&nbsp;
            <strong>Zone/Shed:</strong> ${escapeHtml(m.zone || '-')} / ${escapeHtml(m.shed || '-')} &nbsp;|&nbsp;
            <strong>Type:</strong> ${escapeHtml(m.locoType || '-')} &nbsp;|&nbsp;
            <strong>From:</strong> ${escapeHtml(fromDisplay)} &nbsp;|&nbsp;
            <strong>To:</strong> ${escapeHtml(toDisplay)}
        `;
    }
    const isAllView = lnState.viewMode === 'all';
    const filteredTotalCount = isAllView
        ? lnState.viewAllFilteredRows.length
        : lnState.filteredSummary.reduce((sum, s) => sum + (Number(s.count) || 0), 0);
    if (statsEl) {
        const makeCard = (label, val, color) => `
            <div style="padding:0.55rem; border-radius:0.5rem; background:rgba(15,23,42,0.6); border:1px solid ${color}; text-align:center;">
                <div style="font-size:0.72rem; color:var(--text-muted);">${label}</div>
                <div style="font-size:1.05rem; font-weight:700; color:${color};">${val}</div>
            </div>
        `;
        const secondLabel = isAllView ? 'Selected Modules' : 'Unique Groups';
        const secondVal = isAllView
            ? (lnState.viewAllSelectedModules === null ? 'All' : Object.keys(lnState.viewAllSelectedModules).length)
            : lnState.filteredSummary.length;
        statsEl.innerHTML =
            makeCard('Filtered / Total', `${filteredTotalCount.toLocaleString()} / ${(m.totalRawFaults || 0).toLocaleString()}`, '#38bdf8') +
            makeCard(secondLabel, secondVal, '#a78bfa');
    }

    const modFilter = lnState.selectedModule || 'ALL';
    const q = (document.getElementById('lnFaultSearchInput')?.value || '').trim().toLowerCase();
    const secTitle = document.getElementById('lnModuleSectionTitle');
    const viewAllModActions = document.getElementById('lnViewAllModuleActions');

    if (secTitle) {
        secTitle.textContent = isAllView
            ? 'Filter Modules (tap to select / deselect modules)'
            : 'Module Fault Count (tap a module to list faults)';
    }
    if (viewAllModActions) {
        viewAllModActions.style.display = isAllView ? 'flex' : 'none';
    }
    if (clearModBtn) {
        clearModBtn.style.display = (!isAllView && modFilter !== 'ALL') ? 'inline-block' : 'none';
        if (!isAllView && modFilter !== 'ALL') clearModBtn.textContent = `✕ Clear (${modFilter})`;
    }

    if (modGridEl) {
        const modStats = {};
        let totalAllModsCount = 0;
        let totalAllModsGroups = 0;
        lnState.allSummary.forEach(s => {
            if (!matchesLnFaultSearch(s, q)) return;
            const modName = String(s.moduleName || 'Unknown').trim() || 'Unknown';
            const cnt = Number(s.count) || 0;
            if (!modStats[modName]) modStats[modName] = { count: 0, groups: 0 };
            modStats[modName].count += cnt;
            modStats[modName].groups += 1;
            totalAllModsCount += cnt;
            totalAllModsGroups += 1;
        });

        const sortedMods = Object.keys(modStats).sort((a, b) => {
            if (modStats[b].count !== modStats[a].count) return modStats[b].count - modStats[a].count;
            return a.localeCompare(b);
        });
        lnState.availableModulesList = Object.keys(
            (lnState.allSummary || []).reduce((acc, s) => {
                const modName = String(s.moduleName || 'Unknown').trim() || 'Unknown';
                acc[modName] = true;
                return acc;
            }, {})
        );

        if (sortedMods.length === 0) {
            modGridEl.innerHTML = '<div style="grid-column:1/-1; font-size:0.8rem; color:var(--text-muted); text-align:center; padding:0.4rem;">No modules match current search.</div>';
        } else if (isAllView) {
            const allChecked = lnState.viewAllSelectedModules === null;
            const allCard = `
                <button type="button" class="ln-module-btn${allChecked ? ' active' : ''}" onclick="setLnViewAllModulesPreset('ALL')">
                    <span class="ln-module-name">${allChecked ? '☑' : '☐'} All Modules</span>
                    <span class="ln-module-count">${totalAllModsCount.toLocaleString()}</span>
                </button>
            `;
            modGridEl.innerHTML = allCard + sortedMods.map(modName => {
                const st = modStats[modName];
                const isActive = isLnViewAllModuleChecked(modName);
                return `
                    <button type="button" class="ln-module-btn${isActive ? ' active' : ''}" data-module="${escapeHtml(modName)}" onclick="toggleLnViewAllModule(this.getAttribute('data-module'))">
                        <span class="ln-module-name">${isActive ? '☑' : '☐'} ${escapeHtml(modName)}</span>
                        <span class="ln-module-count">${st.count.toLocaleString()}</span>
                    </button>
                `;
            }).join('');
        } else {
            const allCard = `
                <button type="button" class="ln-module-btn${modFilter === 'ALL' ? ' active' : ''}" data-module="ALL" onclick="selectLnModuleFilter('ALL')">
                    <span class="ln-module-name">All Modules</span>
                    <span class="ln-module-count">${totalAllModsCount.toLocaleString()} (${totalAllModsGroups.toLocaleString()})</span>
                </button>
            `;
            modGridEl.innerHTML = allCard + sortedMods.map(modName => {
                const st = modStats[modName];
                const isActive = (modFilter === modName);
                return `
                    <button type="button" class="ln-module-btn${isActive ? ' active' : ''}" data-module="${escapeHtml(modName)}" onclick="selectLnModuleFilter(this.getAttribute('data-module'))">
                        <span class="ln-module-name">${escapeHtml(modName)}</span>
                        <span class="ln-module-count">${st.count.toLocaleString()} (${st.groups.toLocaleString()})</span>
                    </button>
                `;
            }).join('');
        }
    }
}

function selectLnModuleFilter(moduleName) {
    const target = moduleName || 'ALL';
    const nextMod = (target !== 'ALL' && lnState.selectedModule === target) ? 'ALL' : target;
    lnState.selectedModule = nextMod;
    applyLocoNetFilters();
    if (nextMod !== 'ALL') {
        document.getElementById('lnSummaryList')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}
window.selectLnModuleFilter = selectLnModuleFilter;

function getLnCatColors(cat) {
    if (cat === 'A') return 'background: rgba(239,68,68,0.2); color: #fca5a5; border: 1px solid rgba(239,68,68,0.45);';
    if (cat === 'B') return 'background: rgba(245,158,11,0.2); color: #fcd34d; border: 1px solid rgba(245,158,11,0.45);';
    if (cat === 'C') return 'background: rgba(16,185,129,0.2); color: #6ee7b7; border: 1px solid rgba(16,185,129,0.45);';
    return 'background: rgba(56,189,248,0.2); color: #7dd3fc; border: 1px solid rgba(56,189,248,0.45);';
}

function getLnGroupKey(s) {
    const coach = String(s.coachNo || '').replace(/_x0000_/g, '').replace(/\u0000/g, '').trim();
    const unit = String(s.basicUnit || '').trim();
    const mod = String(s.moduleName || '').trim();
    const code = String(s.faultCode || '').trim();
    const desc = String(s.faultDescription || '').trim();
    return `${coach}|${unit}|${mod}|${code}|${desc}`;
}

function renderLnGroupDrawerHtml(entries) {
    if (!entries || entries.length === 0) {
        return '<div style="padding:0.65rem; text-align:center; font-size:0.78rem; color:var(--text-muted);">No individual fault entries found for this group.</div>';
    }
    return `
        <div style="font-size:0.75rem; font-weight:600; color:#38bdf8; margin-bottom:0.45rem;">
            Showing all ${entries.length.toLocaleString()} fault${entries.length === 1 ? '' : 's'} in this group:
        </div>
        <div style="display: flex; flex-direction: column; gap: 0.35rem;">
            ${entries.map((f, i) => `
                <div style="padding: 0.45rem 0.65rem; border-radius: 0.4rem; background: rgba(15, 23, 42, 0.72); border: 1px solid rgba(148, 163, 184, 0.18); font-size: 0.78rem; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.4rem;">
                    <span style="color:#e2e8f0; font-weight:600;">
                        <span style="color:#94a3b8; margin-right:0.35rem;">#${i + 1}</span>
                        🕒 ${escapeHtml(f.timestamp || '-')}
                    </span>
                    <span style="color:#94a3b8;">📍 ${escapeHtml(f.location || '-')}</span>
                </div>
            `).join('')}
        </div>
    `;
}

async function fetchLnGroupInstances(s) {
    const key = getLnGroupKey(s);
    if (Array.isArray(lnState.groupRowsCache[key])) {
        return lnState.groupRowsCache[key];
    }

    const cleanCoach = String(s.coachNo || '').replace(/_x0000_/g, '').replace(/\u0000/g, '').trim();
    const modName = String(s.moduleName || '').trim();
    const codeStr = String(s.faultCode || '').trim();
    const descStr = String(s.faultDescription || '').trim();
    const unitStr = String(s.basicUnit || '').trim();

    const coachParam = cleanCoach ? encodeURIComponent(cleanCoach) : 'ALL';
    const modParam = modName ? encodeURIComponent(modName) : 'ALL';
    const searchTerm = codeStr || descStr;
    const searchParam = searchTerm ? `&search=${encodeURIComponent(searchTerm)}` : '';

    const allMatched = [];
    let pageNum = 1;
    let totalPages = 1;

    while (pageNum <= totalPages) {
        const url = buildFaultSheetApiUrl('get_faults', 'page', false) +
            `&coach=${coachParam}&module=${modParam}${searchParam}&page=${pageNum}&pageSize=2000`;
        const res = await fetch(url);
        const result = await res.json();
        if (result.status !== 'success') throw new Error(result.message || 'Failed to load group faults');

        totalPages = (result.pagination && result.pagination.totalPages) ? result.pagination.totalPages : 1;
        const pageFaults = Array.isArray(result.faults) ? result.faults : [];
        pageFaults.forEach(f => {
            const fCoach = String(f.coachNo || '').replace(/_x0000_/g, '').replace(/\u0000/g, '').trim();
            const fUnit = String(f.basicUnit || '').trim();
            const fMod = String(f.moduleName || '').trim();
            const fCode = String(f.faultCode || '').trim();
            const fDesc = String(f.faultDescription || '').trim();
            if (fCoach === cleanCoach && fUnit === unitStr && fMod === modName && fCode === codeStr && fDesc === descStr) {
                allMatched.push(f);
            }
        });
        pageNum++;
    }

    // Sort all instances chronologically by timestamp (earliest to latest)
    allMatched.forEach((f, idx) => {
        f._origIdx = idx;
        f._tsMs = parseLnTimestampMs(f.timestamp);
    });
    allMatched.sort((a, b) => {
        const ta = a._tsMs;
        const tb = b._tsMs;
        if (ta !== null && tb !== null && ta !== tb) return ta - tb;
        if (ta !== null && tb === null) return -1;
        if (ta === null && tb !== null) return 1;
        return a._origIdx - b._origIdx;
    });

    lnState.groupRowsCache[key] = allMatched;
    return allMatched;
}

async function toggleLnGroupDetails(idx) {
    const s = lnState.renderedGroups && lnState.renderedGroups[idx];
    if (!s) return;
    const key = getLnGroupKey(s);
    const drawer = document.getElementById(`lnGroupDrawer-${idx}`);
    const arrow = document.getElementById(`lnGroupArrow-${idx}`);
    if (!drawer) return;

    if (lnState.expandedGroupKeys[key]) {
        delete lnState.expandedGroupKeys[key];
        drawer.style.display = 'none';
        if (arrow) arrow.textContent = `▾ View all ${Number(s.count || 0).toLocaleString()}`;
        return;
    }

    lnState.expandedGroupKeys[key] = true;
    drawer.style.display = 'block';
    if (arrow) arrow.textContent = '▴ Hide faults';

    if (lnState.groupRowsCache[key]) {
        drawer.innerHTML = renderLnGroupDrawerHtml(lnState.groupRowsCache[key]);
        return;
    }

    drawer.innerHTML = `<div style="padding:0.75rem; text-align:center; font-size:0.8rem; color:#38bdf8;">Loading all ${Number(s.count || 0).toLocaleString()} faults in this group...</div>`;

    try {
        const allMatched = await fetchLnGroupInstances(s);
        if (lnState.expandedGroupKeys[key]) {
            const latestDrawer = document.getElementById(`lnGroupDrawer-${idx}`);
            if (latestDrawer) latestDrawer.innerHTML = renderLnGroupDrawerHtml(allMatched);
        }
    } catch (err) {
        if (lnState.expandedGroupKeys[key]) {
            const latestDrawer = document.getElementById(`lnGroupDrawer-${idx}`);
            if (latestDrawer) {
                latestDrawer.innerHTML = `<div style="padding:0.65rem; text-align:center; font-size:0.78rem; color:#f87171;">Error loading faults: ${escapeHtml(err.message || 'Network error')}</div>`;
            }
        }
    }
}
window.toggleLnGroupDetails = toggleLnGroupDetails;

function updateLnSelectionToolbar() {
    const selectedList = Object.values(lnState.selectedGroupKeys || {});
    const count = selectedList.length;
    const countEl = document.getElementById('lnSelectedCountText');
    const clearBtn = document.getElementById('lnClearSelBtn');
    const pdfBtn = document.getElementById('lnGeneratePdfBtn');
    if (countEl) {
        countEl.textContent = `${count} selected`;
        if (count > 0) countEl.classList.add('has-items');
        else countEl.classList.remove('has-items');
    }
    if (clearBtn) clearBtn.style.display = count > 0 ? 'inline-flex' : 'none';
    if (pdfBtn) pdfBtn.textContent = `📄 Generate PDF (${count})`;
}

function toggleLnFaultSelection(idx, isChecked) {
    const s = lnState.renderedGroups && lnState.renderedGroups[idx];
    if (!s) return;
    const key = getLnGroupKey(s);
    if (isChecked) {
        lnState.selectedGroupKeys[key] = s;
    } else {
        delete lnState.selectedGroupKeys[key];
    }
    const cardEl = document.getElementById(`lnCard-${idx}`);
    if (cardEl) {
        if (isChecked) cardEl.classList.add('ln-selected');
        else cardEl.classList.remove('ln-selected');
    }
    updateLnSelectionToolbar();
}
window.toggleLnFaultSelection = toggleLnFaultSelection;

function selectAllVisibleLnFaults() {
    const items = lnState.renderedGroups || [];
    items.forEach(s => {
        lnState.selectedGroupKeys[getLnGroupKey(s)] = s;
    });
    renderLocoNetSummaryList();
}
window.selectAllVisibleLnFaults = selectAllVisibleLnFaults;

function clearSelectedLnFaults() {
    lnState.selectedGroupKeys = {};
    renderLocoNetSummaryList();
}
window.clearSelectedLnFaults = clearSelectedLnFaults;

async function generateSelectedLocoNetFaultsPdf() {
    const selectedFaults = Object.values(lnState.selectedGroupKeys || {});
    if (selectedFaults.length === 0) {
        Swal.fire({
            icon: 'warning',
            title: 'No Faults Selected',
            text: 'Please tick the checkbox on at least one fault in the list before generating the PDF.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    if (!window.jspdf || !window.jspdf.jsPDF) {
        Swal.fire({
            icon: 'error',
            title: 'PDF Library Not Loaded',
            text: 'Please check your internet connection and refresh the app.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    const pdfBtn = document.getElementById('lnGeneratePdfBtn');
    const prevBtnText = pdfBtn ? pdfBtn.textContent : '';
    if (pdfBtn) {
        pdfBtn.disabled = true;
        pdfBtn.textContent = '⏳ Loading instances...';
    }

    Swal.fire({
        title: 'Building Selected Faults PDF',
        html: `Fetching all instances for <strong>${selectedFaults.length}</strong> selected fault group(s) and sorting by time...`,
        allowOutsideClick: false,
        showConfirmButton: false,
        background: 'var(--surface)',
        color: 'var(--text-main)',
        didOpen: () => { Swal.showLoading(); }
    });

    try {
        const groupInstanceArrays = await Promise.all(selectedFaults.map(s => fetchLnGroupInstances(s)));
        const allInstances = [];
        selectedFaults.forEach((s, gIdx) => {
            const items = groupInstanceArrays[gIdx] || [];
            items.forEach((f, itemIdx) => {
                const ts = f.timestamp || s.firstTime || '-';
                const tsMs = (typeof f._tsMs === 'number' && !Number.isNaN(f._tsMs)) ? f._tsMs : parseLnTimestampMs(ts);
                allInstances.push({
                    timestamp: ts,
                    tsMs: tsMs,
                    seq: allInstances.length,
                    coachNo: f.coachNo || s.coachNo || '-',
                    coachIndication: getLnCoachIndication(f.coachNo || s.coachNo, s.coachIndication),
                    coachType: f.coachType || s.coachType || '',
                    moduleName: f.moduleName || s.moduleName || '-',
                    basicUnit: f.basicUnit || s.basicUnit || '-',
                    faultCode: f.faultCode || s.faultCode || '-',
                    faultDescription: f.faultDescription || s.faultDescription || '-',
                    location: f.location || '-'
                });
            });
        });

        // Sort combined instances across all selected faults chronologically by time
        allInstances.sort((a, b) => {
            if (a.tsMs !== null && b.tsMs !== null && a.tsMs !== b.tsMs) return a.tsMs - b.tsMs;
            if (a.tsMs !== null && b.tsMs === null) return -1;
            if (a.tsMs === null && b.tsMs !== null) return 1;
            return a.seq - b.seq;
        });

        // Allow spinner paint before rendering PDF tables
        await new Promise(resolve => setTimeout(resolve, 30));

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const marginX = 10;
        const cleanStr = (s) => String(s || '').replace(/[\u00A0\u202F\u200B]/g, ' ').trim();

        const hasVfsRoboto = Boolean(window.pdfMake && window.pdfMake.vfs && window.pdfMake.vfs['Roboto-Regular.ttf']);
        let fontName = 'helvetica';
        if (hasVfsRoboto) {
            try {
                doc.addFileToVFS('Roboto-Regular.ttf', window.pdfMake.vfs['Roboto-Regular.ttf']);
                doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
                if (window.pdfMake.vfs['Roboto-Medium.ttf']) {
                    doc.addFileToVFS('Roboto-Medium.ttf', window.pdfMake.vfs['Roboto-Medium.ttf']);
                    doc.addFont('Roboto-Medium.ttf', 'Roboto', 'bold');
                }
                fontName = 'Roboto';
            } catch (e) {
                fontName = 'helvetica';
            }
        }

        const m = lnState.meta || {};
        const locoNo = cleanStr(m.locoNo || getLnSelectedLoco() || '-');
        const rakeLabel = locoNo === '235291' ? `${locoNo} (IC2015 / Rake 15)` : (locoNo === '235363' ? `${locoNo} (IC2021 / Rake 21)` : locoNo);
        const faultDate = cleanStr(m.date || document.getElementById('lnDateInput')?.value || '-');
        const zoneShed = `${cleanStr(m.zone || '-')} / ${cleanStr(m.shed || '-')}`;
        const totalOccurrences = allInstances.length > 0
            ? allInstances.length
            : selectedFaults.reduce((sum, f) => sum + (Number(f.count) || 0), 0);

        const now = new Date();
        const pad = n => String(n).padStart(2, '0');
        const generatedAt = `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

        // Header Banner
        doc.setFillColor(15, 23, 42);
        doc.rect(0, 0, pageWidth, 24, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont(fontName, 'bold');
        doc.setFontSize(13);
        doc.text('VB APP - LOCONET SELECTED FAULTS REPORT', marginX, 11);
        doc.setFont(fontName, 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(148, 163, 184);
        doc.text(`SBC Coaching Depot  |  Generated: ${generatedAt}`, marginX, 18);

        // Summary Metadata Table
        doc.autoTable({
            startY: 28,
            margin: { left: marginX, right: marginX },
            theme: 'grid',
            styles: { font: fontName, fontSize: 8.5, cellPadding: 2.5 },
            head: [['Loco / Rake', 'Fault Date', 'Zone / Shed', 'Selected Faults']],
            body: [[
                rakeLabel,
                faultDate,
                zoneShed,
                `${selectedFaults.length} group(s) (${totalOccurrences.toLocaleString()} instances)`
            ]],
            headStyles: {
                font: fontName,
                fillColor: [30, 58, 138],
                textColor: 255,
                fontStyle: 'bold'
            },
            bodyStyles: {
                font: fontName,
                textColor: [15, 23, 42]
            }
        });

        const tableRows = selectedFaults.map((s, i) => [
            String(i + 1),
            cleanStr(formatLnCoachBadge(s.coachNo, s.coachType, s.coachIndication, '\n')),
            cleanStr(`${s.moduleName || '-'}\n${s.basicUnit || '-'}`),
            cleanStr(`[${s.faultCode || '-'}] ${s.faultDescription || '-'}`),
            `${Number(s.count || 0).toLocaleString()}x`,
            cleanStr(`First: ${s.firstTime || '-'}\nLast: ${s.lastTime || '-'}`),
            cleanStr((s.locations && s.locations.length) ? s.locations.join(', ') : '-')
        ]);

        const afterMetaY = (doc.lastAutoTable && doc.lastAutoTable.finalY) ? doc.lastAutoTable.finalY + 5 : 48;
        doc.autoTable({
            startY: afterMetaY,
            margin: { left: marginX, right: marginX, bottom: 14 },
            theme: 'grid',
            styles: {
                font: fontName,
                fontSize: 7.8,
                cellPadding: 2.2,
                valign: 'top',
                overflow: 'linebreak'
            },
            head: [['S.No', 'Coach', 'Module / Unit', 'Fault Code & Description', 'Count', 'First / Last Time', 'Locations']],
            body: tableRows,
            headStyles: {
                font: fontName,
                fillColor: [15, 23, 42],
                textColor: 255,
                fontStyle: 'bold',
                fontSize: 8
            },
            columnStyles: {
                0: { cellWidth: 10, halign: 'center' },
                1: { cellWidth: 23 },
                2: { cellWidth: 25 },
                3: { cellWidth: 50 },
                4: { cellWidth: 14, halign: 'center', fontStyle: 'bold' },
                5: { cellWidth: 36 },
                6: { cellWidth: 32 }
            },
            alternateRowStyles: {
                fillColor: [248, 250, 252]
            }
        });

        // Chronological Instances Section
        if (allInstances.length > 0) {
            let instancesStartY = (doc.lastAutoTable && doc.lastAutoTable.finalY) ? doc.lastAutoTable.finalY + 8 : afterMetaY + 20;
            if (instancesStartY > pageHeight - 34) {
                doc.addPage();
                instancesStartY = 14;
            }

            doc.setFont(fontName, 'bold');
            doc.setFontSize(10);
            doc.setTextColor(15, 23, 42);
            doc.text(`ALL INSTANCES IN ORDER OF TIME (${allInstances.length.toLocaleString()})`, marginX, instancesStartY);

            const instanceRows = allInstances.map((inst, idx) => [
                String(idx + 1),
                cleanStr(inst.timestamp),
                cleanStr(formatLnCoachBadge(inst.coachNo, inst.coachType, inst.coachIndication, '\n')),
                cleanStr(`${inst.moduleName || '-'}\n${inst.basicUnit || '-'}`),
                cleanStr(`[${inst.faultCode || '-'}] ${inst.faultDescription || '-'}`),
                cleanStr(inst.location || '-')
            ]);

            doc.autoTable({
                startY: instancesStartY + 3,
                margin: { left: marginX, right: marginX, bottom: 14 },
                theme: 'grid',
                styles: {
                    font: fontName,
                    fontSize: 7.4,
                    cellPadding: 1.9,
                    valign: 'top',
                    overflow: 'linebreak'
                },
                head: [['S.No', 'Date & Time', 'Coach', 'Module / Unit', 'Fault Code & Description', 'Location']],
                body: instanceRows,
                headStyles: {
                    font: fontName,
                    fillColor: [30, 58, 138],
                    textColor: 255,
                    fontStyle: 'bold',
                    fontSize: 7.8
                },
                columnStyles: {
                    0: { cellWidth: 11, halign: 'center' },
                    1: { cellWidth: 34 },
                    2: { cellWidth: 24 },
                    3: { cellWidth: 28 },
                    4: { cellWidth: 61 },
                    5: { cellWidth: 32 }
                },
                alternateRowStyles: {
                    fillColor: [248, 250, 252]
                }
            });
        }

        const totalPages = doc.internal.getNumberOfPages();
        for (let i = 1; i <= totalPages; i++) {
            doc.setPage(i);
            doc.setFont(fontName, 'normal');
            doc.setFontSize(8);
            doc.setTextColor(100, 116, 139);
            doc.text('VB APP  |  SBC Coaching Depot', marginX, pageHeight - 7);
            doc.text(`Page ${i} of ${totalPages}`, pageWidth - marginX, pageHeight - 7, { align: 'right' });
        }

        const safeLoco = locoNo.replace(/[^a-zA-Z0-9_-]+/g, '-');
        const safeDate = faultDate.replace(/[^a-zA-Z0-9_-]+/g, '-');
        const fileName = `LocoNet_Selected_Faults_${safeLoco}_${safeDate}.pdf`;
        const pdfBlob = doc.output('blob');
        const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });

        generatedPdfState.blob = pdfBlob;
        generatedPdfState.file = pdfFile;
        generatedPdfState.fileName = fileName;
        generatedPdfState.summaryText =
            `VB APP - LocoNet Fault Report\nLoco: ${rakeLabel}\nDate: ${faultDate}\nSelected Faults: ${selectedFaults.length} group(s) (${totalOccurrences} instances in order of time)`;

        Swal.close();
        openGeneratedPdfPreview(fileName, pdfBlob);
    } catch (err) {
        Swal.close();
        Swal.fire({
            icon: 'error',
            title: 'PDF Generation Failed',
            text: err.message || 'Could not load all selected fault instances.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: '#ef4444'
        });
    } finally {
        if (pdfBtn) {
            pdfBtn.disabled = false;
            pdfBtn.textContent = prevBtnText || `📄 Generate PDF (${selectedFaults.length})`;
        }
    }
}
window.generateSelectedLocoNetFaultsPdf = generateSelectedLocoNetFaultsPdf;

function renderLocoNetSummaryList() {
    const container = document.getElementById('lnSummaryList');
    if (!container) return;
    if (lnState.filteredSummary.length === 0) {
        lnState.renderedGroups = [];
        container.innerHTML = '<div style="padding:1.5rem;text-align:center;color:var(--text-muted);">No matching faults found.</div>';
        updateLnSelectionToolbar();
        return;
    }
    const items = lnState.filteredSummary;
    lnState.renderedGroups = items;

    container.innerHTML = items.map((s, idx) => {
        const key = getLnGroupKey(s);
        const isExpanded = Boolean(lnState.expandedGroupKeys[key]);
        const isSelected = Boolean(lnState.selectedGroupKeys && lnState.selectedGroupKeys[key]);
        const cachedEntries = isExpanded ? lnState.groupRowsCache[key] : null;
        return `
        <div id="lnCard-${idx}" class="defect-list-item${isSelected ? ' ln-selected' : ''}" style="border-left: 3px solid ${s.category === 'A' ? '#ef4444' : s.category === 'B' ? '#f59e0b' : '#38bdf8'};">
            <div class="defect-item-main" onclick="toggleLnGroupDetails(${idx})" style="cursor:pointer;">
                <div class="defect-item-badges">
                    <input type="checkbox" class="ln-fault-chk" ${isSelected ? 'checked' : ''} title="Select fault for PDF" onclick="event.stopPropagation();" onchange="toggleLnFaultSelection(${idx}, this.checked)">
                    <span class="defect-badge-index">#${idx + 1}</span>
                    <span class="defect-badge-coach">${escapeHtml(formatLnCoachBadge(s.coachNo, s.coachType, s.coachIndication, ' '))}</span>
                    <span style="padding:0.18rem 0.5rem;border-radius:0.35rem;font-size:0.75rem;font-weight:700;${getLnCatColors(s.category)}">Cat ${escapeHtml(s.category || '-')}</span>
                    <span class="defect-badge-cat">${escapeHtml(s.moduleName || '-')} | ${escapeHtml(s.basicUnit || '-')}</span>
                    <span style="padding:0.18rem 0.5rem;border-radius:0.35rem;font-size:0.75rem;font-weight:700;background:rgba(168,85,247,0.2);color:#d8b4fe;border:1px solid rgba(168,85,247,0.4);">${s.count}x</span>
                </div>
                <div style="font-weight:600;color:#f8fafc;margin:0.35rem 0 0.2rem;font-size:0.9rem;">
                    [${escapeHtml(s.faultCode)}] ${escapeHtml(s.faultDescription)}
                </div>
                <div style="display:flex; align-items:flex-end; justify-content:space-between; gap:0.5rem; flex-wrap:wrap; font-size:0.78rem; color:var(--text-muted);">
                    <div>
                        First: ${escapeHtml(s.firstTime)} &nbsp;|&nbsp; Last: ${escapeHtml(s.lastTime)}
                        ${s.locations && s.locations.length ? `<br>Locations: ${escapeHtml(s.locations.join(', '))}` : ''}
                    </div>
                    <span id="lnGroupArrow-${idx}" style="color:#38bdf8; font-weight:600; font-size:0.76rem; white-space:nowrap;">${isExpanded ? '▴ Hide faults' : `▾ View all ${Number(s.count || 0).toLocaleString()}`}</span>
                </div>
            </div>
            <div id="lnGroupDrawer-${idx}" style="display:${isExpanded ? 'block' : 'none'}; margin-top:0.65rem; padding-top:0.65rem; border-top:1px solid rgba(148,163,184,0.2);">
                ${isExpanded && cachedEntries ? renderLnGroupDrawerHtml(cachedEntries) : ''}
            </div>
        </div>
        `;
    }).join('');
    updateLnSelectionToolbar();
}

async function setLnViewMode(mode) {
    const targetMode = mode === 'all' ? 'all' : 'grouped';
    const groupedBtn = document.getElementById('lnModeGroupedBtn');
    const allBtn = document.getElementById('lnModeAllBtn');
    const sumList = document.getElementById('lnSummaryList');
    const allList = document.getElementById('lnAllFaultsList');
    const allPg = document.getElementById('lnAllFaultsPagination');
    const selTb = document.getElementById('lnSelectionToolbar');
    const allTb = document.getElementById('lnAllFaultsToolbar');

    if (targetMode === 'all' && !lnState.allRowsLoaded) {
        Swal.fire({
            title: 'Loading All Faults...',
            text: 'Fetching all fault records sorted oldest first...',
            allowOutsideClick: false,
            showConfirmButton: false,
            background: 'var(--surface)',
            color: 'var(--text-main)',
            didOpen: () => { Swal.showLoading(); }
        });

        try {
            const url = buildFaultSheetApiUrl('get_faults', 'compact', false);
            const res = await fetch(url);
            const result = await res.json();
            if (result.status === 'unauthorized') {
                Swal.close();
                handleSessionExpired();
                return;
            }
            if (result.status !== 'success') {
                throw new Error(result.message || 'Could not load all faults');
            }

            const rawRows = Array.isArray(result.rows) ? result.rows : [];
            const mapped = rawRows.map((f, seq) => {
                const ts = String(f[0] || '').trim();
                const code = String(f[1] || '').trim();
                const desc = String(f[2] || '').trim();
                const unit = String(f[3] || '').trim();
                const cat = String(f[4] || '').trim();
                const mod = String(f[5] || 'Unknown').trim() || 'Unknown';
                const coach = String(f[6] || '').replace(/_x0000_/g, '').replace(/\u0000/g, '').trim();
                const loc = String(f[7] || '').trim();
                const cType = String(f[8] || '').trim();
                const coachInd = getLnCoachIndication(coach, '');
                const tsMs = parseLnTimestampMs(ts);
                return {
                    ts,
                    tsMs,
                    timeOfDaySec: getLnRowTimeOfDaySeconds(ts, tsMs),
                    seq,
                    code,
                    desc,
                    unit,
                    cat,
                    mod,
                    coach,
                    loc,
                    cType,
                    searchHay: [ts, code, desc, unit, mod, coach, coachInd, cType, loc].join(' ').toLowerCase()
                };
            });

            // Sort chronologically: oldest first
            mapped.sort((a, b) => {
                if (a.tsMs !== null && b.tsMs !== null && a.tsMs !== b.tsMs) return a.tsMs - b.tsMs;
                if (a.tsMs !== null && b.tsMs === null) return -1;
                if (a.tsMs === null && b.tsMs !== null) return 1;
                return a.seq - b.seq;
            });

            lnState.allRowsChronological = mapped;
            lnState.allRowsLoaded = true;
            Swal.close();
        } catch (err) {
            Swal.close();
            Swal.fire({
                icon: 'error',
                title: 'Load Failed',
                text: err.message || 'Could not load all faults for chronological view.',
                background: 'var(--surface)',
                color: 'var(--text-main)'
            });
            return;
        }
    }

    lnState.viewMode = targetMode;
    if (targetMode === 'all') {
        lnState.viewAllDisplayLimit = 200;
    }

    if (groupedBtn) groupedBtn.classList.toggle('active', targetMode === 'grouped');
    if (allBtn) allBtn.classList.toggle('active', targetMode === 'all');

    const timeBox = document.getElementById('lnAllTimeFilterBox');
    if (sumList) sumList.style.display = targetMode === 'grouped' ? 'flex' : 'none';
    if (selTb) selTb.style.display = targetMode === 'grouped' ? 'flex' : 'none';
    if (allList) allList.style.display = targetMode === 'all' ? 'flex' : 'none';
    if (allTb) allTb.style.display = targetMode === 'all' ? 'flex' : 'none';
    if (timeBox) timeBox.style.display = targetMode === 'all' ? 'block' : 'none';
    if (allPg && targetMode !== 'all') allPg.style.display = 'none';

    applyLocoNetFilters();
}
window.setLnViewMode = setLnViewMode;

function toggleLnViewAllModule(modName) {
    if (!modName) return;
    if (lnState.viewAllSelectedModules === null) {
        const map = {};
        (lnState.availableModulesList || []).forEach(m => { map[m] = true; });
        delete map[modName];
        lnState.viewAllSelectedModules = map;
    } else {
        if (lnState.viewAllSelectedModules[modName]) {
            delete lnState.viewAllSelectedModules[modName];
        } else {
            lnState.viewAllSelectedModules[modName] = true;
        }
        const allMods = lnState.availableModulesList || [];
        if (allMods.length > 0 && allMods.every(m => Boolean(lnState.viewAllSelectedModules[m]))) {
            lnState.viewAllSelectedModules = null;
        }
    }
    lnState.viewAllDisplayLimit = 200;
    applyLocoNetFilters();
}
window.toggleLnViewAllModule = toggleLnViewAllModule;

function setLnViewAllModulesPreset(preset) {
    if (preset === 'ALL') {
        lnState.viewAllSelectedModules = null;
    } else {
        lnState.viewAllSelectedModules = {};
    }
    lnState.viewAllDisplayLimit = 200;
    applyLocoNetFilters();
}
window.setLnViewAllModulesPreset = setLnViewAllModulesPreset;

function showMoreLnAllFaults(step = 200) {
    lnState.viewAllDisplayLimit = (lnState.viewAllDisplayLimit || 200) + step;
    renderLocoNetAllFaultsList();
}
window.showMoreLnAllFaults = showMoreLnAllFaults;

function updateLnAllSelectionToolbar() {
    const count = Object.keys(lnState.selectedAllRowSeqs || {}).length;
    const countEl = document.getElementById('lnAllSelectedCountText');
    const clearBtn = document.getElementById('lnAllClearSelBtn');
    const pdfBtn = document.getElementById('lnAllGeneratePdfBtn');
    if (countEl) {
        countEl.textContent = `${count} selected`;
        if (count > 0) countEl.classList.add('has-items');
        else countEl.classList.remove('has-items');
    }
    if (clearBtn) clearBtn.style.display = count > 0 ? 'inline-flex' : 'none';
    if (pdfBtn) pdfBtn.textContent = `📄 Generate PDF (${count})`;
}

function toggleLnAllFaultSelection(seq, isChecked) {
    const key = String(seq);
    if (!lnState.selectedAllRowSeqs) lnState.selectedAllRowSeqs = {};
    if (isChecked) {
        lnState.selectedAllRowSeqs[key] = true;
    } else {
        delete lnState.selectedAllRowSeqs[key];
    }
    const cardEl = document.getElementById(`lnAllCard-${key}`);
    if (cardEl) {
        if (isChecked) cardEl.classList.add('ln-selected');
        else cardEl.classList.remove('ln-selected');
    }
    updateLnAllSelectionToolbar();
}
window.toggleLnAllFaultSelection = toggleLnAllFaultSelection;

function selectVisibleLnAllFaults() {
    const items = lnState.viewAllFilteredRows || [];
    const limit = Math.min(items.length, lnState.viewAllDisplayLimit || 200);
    if (!lnState.selectedAllRowSeqs) lnState.selectedAllRowSeqs = {};
    items.slice(0, limit).forEach(r => {
        lnState.selectedAllRowSeqs[String(r.seq)] = true;
    });
    renderLocoNetAllFaultsList();
}
window.selectVisibleLnAllFaults = selectVisibleLnAllFaults;

function clearSelectedLnAllFaults() {
    lnState.selectedAllRowSeqs = {};
    renderLocoNetAllFaultsList();
}
window.clearSelectedLnAllFaults = clearSelectedLnAllFaults;

function generateSelectedLnAllFaultsPdf() {
    const selMap = lnState.selectedAllRowSeqs || {};
    const selectedItems = (lnState.allRowsChronological || []).filter(r => Boolean(selMap[String(r.seq)]));
    if (selectedItems.length === 0) {
        Swal.fire({
            icon: 'warning',
            title: 'No Faults Selected',
            text: 'Please tick the checkbox on at least one fault before generating the PDF.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    if (!window.jspdf || !window.jspdf.jsPDF) {
        Swal.fire({
            icon: 'error',
            title: 'PDF Library Not Loaded',
            text: 'Please check your internet connection and refresh the app.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const marginX = 10;
    const cleanStr = (s) => String(s || '').replace(/[\u00A0\u202F\u200B]/g, ' ').trim();

    const hasVfsRoboto = Boolean(window.pdfMake && window.pdfMake.vfs && window.pdfMake.vfs['Roboto-Regular.ttf']);
    let fontName = 'helvetica';
    if (hasVfsRoboto) {
        try {
            doc.addFileToVFS('Roboto-Regular.ttf', window.pdfMake.vfs['Roboto-Regular.ttf']);
            doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
            if (window.pdfMake.vfs['Roboto-Medium.ttf']) {
                doc.addFileToVFS('Roboto-Medium.ttf', window.pdfMake.vfs['Roboto-Medium.ttf']);
                doc.addFont('Roboto-Medium.ttf', 'Roboto', 'bold');
            }
            fontName = 'Roboto';
        } catch (e) {
            fontName = 'helvetica';
        }
    }

    const m = lnState.meta || {};
    const locoNo = cleanStr(m.locoNo || getLnSelectedLoco() || '-');
    const rakeLabel = locoNo === '235291' ? `${locoNo} (IC2015 / Rake 15)` : (locoNo === '235363' ? `${locoNo} (IC2021 / Rake 21)` : locoNo);
    const faultDate = cleanStr(m.date || document.getElementById('lnDateInput')?.value || '-');
    const zoneShed = `${cleanStr(m.zone || '-')} / ${cleanStr(m.shed || '-')}`;
    const firstTs = selectedItems[0]?.ts || '-';
    const lastTs = selectedItems[selectedItems.length - 1]?.ts || '-';

    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const generatedAt = `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageWidth, 24, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont(fontName, 'bold');
    doc.setFontSize(13);
    doc.text('VB APP - LOCONET FAULTS REPORT (TIME ORDER)', marginX, 11);
    doc.setFont(fontName, 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(148, 163, 184);
    doc.text(`SBC Coaching Depot  |  Oldest First  |  Generated: ${generatedAt}`, marginX, 18);

    doc.autoTable({
        startY: 28,
        margin: { left: marginX, right: marginX },
        theme: 'grid',
        styles: { font: fontName, fontSize: 8.3, cellPadding: 2.4 },
        head: [['Loco / Rake', 'Fault Date', 'Zone / Shed', 'Selected Faults & Span']],
        body: [[
            rakeLabel,
            faultDate,
            zoneShed,
            `${selectedItems.length.toLocaleString()} fault(s)\n${cleanStr(firstTs)} to ${cleanStr(lastTs)}`
        ]],
        headStyles: {
            font: fontName,
            fillColor: [30, 58, 138],
            textColor: 255,
            fontStyle: 'bold'
        },
        bodyStyles: {
            font: fontName,
            textColor: [15, 23, 42]
        }
    });

    const tableRows = selectedItems.map((r, idx) => [
        String(idx + 1),
        cleanStr(r.ts || '-'),
        cleanStr(formatLnCoachBadge(r.coach, r.cType, '', '\n')),
        cleanStr(`${r.mod || '-'}\n${r.unit || '-'}`),
        cleanStr(`[${r.code || '-'}] ${r.desc || '-'}`),
        cleanStr(r.loc || '-')
    ]);

    const afterMetaY = (doc.lastAutoTable && doc.lastAutoTable.finalY) ? doc.lastAutoTable.finalY + 5 : 48;
    doc.autoTable({
        startY: afterMetaY,
        margin: { left: marginX, right: marginX, bottom: 14 },
        theme: 'grid',
        styles: {
            font: fontName,
            fontSize: 7.5,
            cellPadding: 2.0,
            valign: 'top',
            overflow: 'linebreak'
        },
        head: [['S.No', 'Date & Time', 'Coach', 'Module / Unit', 'Fault Code & Description', 'Location']],
        body: tableRows,
        headStyles: {
            font: fontName,
            fillColor: [15, 23, 42],
            textColor: 255,
            fontStyle: 'bold',
            fontSize: 7.8
        },
        columnStyles: {
            0: { cellWidth: 11, halign: 'center' },
            1: { cellWidth: 34 },
            2: { cellWidth: 24 },
            3: { cellWidth: 28 },
            4: { cellWidth: 61 },
            5: { cellWidth: 32 }
        },
        alternateRowStyles: {
            fillColor: [248, 250, 252]
        }
    });

    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFont(fontName, 'normal');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text('VB APP  |  SBC Coaching Depot', marginX, pageHeight - 7);
        doc.text(`Page ${i} of ${totalPages}`, pageWidth - marginX, pageHeight - 7, { align: 'right' });
    }

    const safeLoco = locoNo.replace(/[^a-zA-Z0-9_-]+/g, '-');
    const safeDate = faultDate.replace(/[^a-zA-Z0-9_-]+/g, '-');
    const fileName = `LocoNet_TimeOrder_Faults_${safeLoco}_${safeDate}.pdf`;
    const pdfBlob = doc.output('blob');
    const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });

    generatedPdfState.blob = pdfBlob;
    generatedPdfState.file = pdfFile;
    generatedPdfState.fileName = fileName;
    generatedPdfState.summaryText =
        `VB APP - LocoNet Faults Report (Time Order)\nLoco: ${rakeLabel}\nDate: ${faultDate}\nSelected Faults: ${selectedItems.length} (${firstTs} to ${lastTs})`;

    openGeneratedPdfPreview(fileName, pdfBlob);
}
window.generateSelectedLnAllFaultsPdf = generateSelectedLnAllFaultsPdf;

function renderLocoNetAllFaultsList() {
    const container = document.getElementById('lnAllFaultsList');
    const countEl = document.getElementById('lnAllFaultsCountText');
    const pgEl = document.getElementById('lnAllFaultsPagination');
    if (!container) return;

    const items = lnState.viewAllFilteredRows || [];
    const total = items.length;
    const limit = Math.min(total, lnState.viewAllDisplayLimit || 200);

    if (countEl) {
        countEl.textContent = total > 0
            ? `1–${limit.toLocaleString()} of ${total.toLocaleString()} (Oldest First)`
            : '0 matching';
    }

    if (total === 0) {
        const noneSelected = lnState.viewAllSelectedModules !== null && Object.keys(lnState.viewAllSelectedModules).length === 0;
        container.innerHTML = `<div style="padding:1.5rem;text-align:center;color:var(--text-muted);">${noneSelected ? 'No modules selected. Tap one or more modules above (e.g. RMPU, CCU) to display faults.' : 'No matching faults found.'}</div>`;
        if (pgEl) pgEl.style.display = 'none';
        updateLnAllSelectionToolbar();
        return;
    }

    const selMap = lnState.selectedAllRowSeqs || {};
    const slice = items.slice(0, limit);
    container.innerHTML = slice.map((r, idx) => {
        const seqKey = String(r.seq);
        const isSelected = Boolean(selMap[seqKey]);
        return `
        <div id="lnAllCard-${seqKey}" class="defect-list-item${isSelected ? ' ln-selected' : ''}" style="border-left: 3px solid ${r.cat === 'A' ? '#ef4444' : r.cat === 'B' ? '#f59e0b' : '#38bdf8'};">
            <div class="defect-item-main">
                <div class="defect-item-badges">
                    <input type="checkbox" class="ln-fault-chk" ${isSelected ? 'checked' : ''} title="Select fault for PDF" onclick="event.stopPropagation();" onchange="toggleLnAllFaultSelection(${r.seq}, this.checked)">
                    <span class="defect-badge-index">#${idx + 1}</span>
                    <span style="padding:0.18rem 0.5rem;border-radius:0.35rem;font-size:0.75rem;font-weight:700;background:rgba(56,189,248,0.16);color:#7dd3fc;border:1px solid rgba(56,189,248,0.35);">🕒 ${escapeHtml(r.ts || '-')}</span>
                    <span class="defect-badge-coach">${escapeHtml(formatLnCoachBadge(r.coach, r.cType, '', ' '))}</span>
                    <span style="padding:0.18rem 0.5rem;border-radius:0.35rem;font-size:0.75rem;font-weight:700;${getLnCatColors(r.cat)}">Cat ${escapeHtml(r.cat || '-')}</span>
                    <span class="defect-badge-cat">${escapeHtml(r.mod || '-')} | ${escapeHtml(r.unit || '-')}</span>
                </div>
                <div style="font-weight:600;color:#f8fafc;margin:0.35rem 0 0.2rem;font-size:0.9rem;">
                    [${escapeHtml(r.code || '-')}] ${escapeHtml(r.desc || '-')}
                </div>
                ${r.loc ? `<div style="font-size:0.78rem; color:var(--text-muted);">📍 ${escapeHtml(r.loc)}</div>` : ''}
            </div>
        </div>
        `;
    }).join('');

    if (pgEl) {
        pgEl.style.display = limit < total ? 'flex' : 'none';
    }
    updateLnAllSelectionToolbar();
}

// ============================================================================
// AMC SECTION (MEDHA, KB, AMIT) — PASSWORD 1111
// ============================================================================
const AMC_CATEGORIES_STORAGE_KEY = 'vb_app_amc_categories_v1';
let cachedAmcCategories = loadAmcCategoriesFromStorage();

function loadAmcCategoriesFromStorage() {
    const empty = { categories: { MEDHA: [], KB: [], AMIT: [] }, configuredAmcs: { MEDHA: false, KB: false, AMIT: false } };
    try {
        const raw = localStorage.getItem(AMC_CATEGORIES_STORAGE_KEY);
        if (!raw) return empty;
        const parsed = JSON.parse(raw);
        if (parsed && parsed.categories && parsed.configuredAmcs) {
            return {
                categories: {
                    MEDHA: Array.isArray(parsed.categories.MEDHA) ? parsed.categories.MEDHA : [],
                    KB: Array.isArray(parsed.categories.KB) ? parsed.categories.KB : [],
                    AMIT: Array.isArray(parsed.categories.AMIT) ? parsed.categories.AMIT : []
                },
                configuredAmcs: {
                    MEDHA: Boolean(parsed.configuredAmcs.MEDHA),
                    KB: Boolean(parsed.configuredAmcs.KB),
                    AMIT: Boolean(parsed.configuredAmcs.AMIT)
                }
            };
        }
    } catch (e) { }
    return empty;
}

function saveAmcCategoriesToStorage() {
    try {
        localStorage.setItem(AMC_CATEGORIES_STORAGE_KEY, JSON.stringify(cachedAmcCategories));
    } catch (e) { }
}

function getDefaultAmcMainCategories() {
    const base = Object.keys(cachedMaintenanceCategories || DEFAULT_MAINTENANCE_CATEGORIES || {});
    const merged = [];
    base.forEach(c => {
        const clean = String(c || '').trim();
        if (clean && !merged.some(m => m.toLowerCase() === clean.toLowerCase())) {
            merged.push(clean);
        }
    });
    if (merged.length === 0) {
        merged.push('Interior', 'Propulsion', 'UG- Air');
    }
    return merged;
}

async function fetchAmcCategories() {
    if (!currentPassword) return { ok: false, error: 'Not authenticated' };
    try {
        const targetUrl = ARRIVAL_REPORT_WEB_APP_URL || OLD_WEB_APP_URL;
        const url = `${targetUrl}?action=get_amc_categories&password=${encodeURIComponent(currentPassword)}`;
        const response = await fetch(url);
        const result = await response.json();
        if (result && result.status === 'success' && result.categories) {
            const incomingCats = result.categories || {};
            const incomingConf = result.configuredAmcs || {};
            ['MEDHA', 'KB', 'AMIT'].forEach(v => {
                if (Array.isArray(incomingCats[v])) {
                    cachedAmcCategories.categories[v] = incomingCats[v].map(x => String(x || '').trim()).filter(Boolean);
                }
                if (typeof incomingConf[v] === 'boolean') {
                    cachedAmcCategories.configuredAmcs[v] = incomingConf[v];
                }
            });
            saveAmcCategoriesToStorage();
            return { ok: true };
        }
        return { ok: false, error: result?.message || result?.status || 'Failed to fetch AMC categories', status: result?.status };
    } catch (err) {
        return { ok: false, error: err.message || 'Network error' };
    }
}
window.fetchAmcCategories = fetchAmcCategories;

let amcState = {
    vendor: '',
    defects: [],
    loadedHadRows: false,
    isSaved: false,
    editingIndex: -1
};

function openAmcEntry(vendorName) {
    amcState.vendor = String(vendorName || '').trim().toUpperCase();
    amcState.defects = [];
    amcState.loadedHadRows = false;
    amcState.isSaved = false;
    amcState.editingIndex = -1;

    pushNavState({ screen: 'amcEntry', vendor: amcState.vendor });
    hideAllScreens();
    document.body.classList.add('arrival-report-active');

    const screen = document.getElementById('amcEntryScreen');
    if (screen) screen.style.display = 'flex';

    const titleEl = document.getElementById('amcEntryScreenTitle');
    if (titleEl) titleEl.textContent = `${amcState.vendor} — AMC Entry`;

    const rakeSel = document.getElementById('amcRakeSelect');
    if (rakeSel) rakeSel.value = '';
    const sseInp = document.getElementById('amcSseInput');
    if (sseInp) sseInp.value = '';
    const staffInp = document.getElementById('amcStaffInput');
    if (staffInp) staffInp.value = '';

    const dateInput = document.getElementById('amcDateInput');
    if (dateInput) {
        if (!dateInput._flatpickr && window.flatpickr) {
            flatpickr(dateInput, {
                dateFormat: 'd-m-Y',
                allowInput: true,
                theme: 'dark',
                defaultDate: 'today',
                onChange: [handleAmcContextChange]
            });
            dateInput.addEventListener('change', handleAmcContextChange);
        } else if (dateInput._flatpickr) {
            dateInput._flatpickr.setDate(new Date(), false);
        } else {
            const now = new Date();
            const pad = n => String(n).padStart(2, '0');
            dateInput.value = `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()}`;
        }
    }

    const wrapper = document.getElementById('amcDefectsWrapper');
    if (wrapper) wrapper.style.display = 'none';
    const loadStatus = document.getElementById('amcLoadStatus');
    if (loadStatus) {
        loadStatus.textContent = 'Select Date & Rake No, then click "Load Details".';
        loadStatus.style.color = 'var(--text-muted)';
    }
    const saveStatus = document.getElementById('amcSaveStatus');
    if (saveStatus) saveStatus.textContent = '';

    renderAmcDefectsList();
    if (typeof fetchMaintenanceCategories === 'function') {
        fetchMaintenanceCategories();
    }
    if (typeof fetchAmcCategories === 'function') {
        fetchAmcCategories();
    }
    window.scrollTo(0, 0);
}
window.openAmcEntry = openAmcEntry;

function handleAmcContextChange() {
    amcState.defects = [];
    amcState.loadedHadRows = false;
    amcState.isSaved = false;
    const wrapper = document.getElementById('amcDefectsWrapper');
    if (wrapper) wrapper.style.display = 'none';
    const loadStatus = document.getElementById('amcLoadStatus');
    if (loadStatus) {
        loadStatus.textContent = 'Click "🔍 Load Details" to load or add defects.';
        loadStatus.style.color = 'var(--text-muted)';
    }
    const saveStatus = document.getElementById('amcSaveStatus');
    if (saveStatus) saveStatus.textContent = '';
    renderAmcDefectsList();
}
window.handleAmcContextChange = handleAmcContextChange;

async function loadAmcData() {
    const dateVal = document.getElementById('amcDateInput')?.value.trim() || '';
    const rakeVal = document.getElementById('amcRakeSelect')?.value.trim() || '';
    const statusEl = document.getElementById('amcLoadStatus');
    const btn = document.getElementById('amcLoadBtn');
    const btnText = btn?.querySelector('span');
    const spinner = btn?.querySelector('.spinner');

    if (!dateVal || !rakeVal) {
        Swal.fire({
            icon: 'warning',
            title: 'Missing Details',
            text: 'Please select both Date and Rake No (Rake 21 or Rake 15).',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    if (btn) btn.disabled = true;
    if (btnText) btnText.textContent = 'Loading...';
    if (spinner) spinner.classList.remove('hidden');
    if (statusEl) {
        statusEl.textContent = `Checking "AMC data" sheet for ${amcState.vendor} (${rakeVal} on ${dateVal})...`;
        statusEl.style.color = '#38bdf8';
    }

    try {
        const targetUrl = ARRIVAL_REPORT_WEB_APP_URL || OLD_WEB_APP_URL;
        const url = `${targetUrl}?action=get_amc_data&password=${encodeURIComponent(currentPassword)}&amc=${encodeURIComponent(amcState.vendor)}&date=${encodeURIComponent(dateVal)}&rake=${encodeURIComponent(rakeVal)}`;
        const response = await fetch(url);
        const result = await response.json();

        if (result.status === 'unauthorized') {
            throw new Error('AppScriptVBMasterDataAPP.js needs to be updated and redeployed as a New version to support AMC Password (1111) and "AMC data" sheet.');
        }
        if (result.status !== 'success') {
            throw new Error(result.message || 'Could not load AMC details');
        }

        const sseInput = document.getElementById('amcSseInput');
        const staffInput = document.getElementById('amcStaffInput');
        if (result.basic) {
            if (sseInput && result.basic.SseName) sseInput.value = result.basic.SseName;
            if (staffInput && result.basic.StaffName) staffInput.value = result.basic.StaffName;
        }

        amcState.defects = Array.isArray(result.defects) ? result.defects.map(d => ({
            CoachNo: String(d.CoachNo || '').trim(),
            MainCategory: String(d.MainCategory || '').trim(),
            IssueDescription: String(d.IssueDescription || '').trim(),
            WorkAttended: String(d.WorkAttended || '').trim(),
            DefectId: String(d.DefectId || '').trim()
        })) : [];
        amcState.loadedHadRows = Boolean(result.found && amcState.defects.length > 0);
        amcState.isSaved = amcState.loadedHadRows;

        renderAmcDefectsList();

        const wrapper = document.getElementById('amcDefectsWrapper');
        if (wrapper) wrapper.style.display = 'block';

        const rakeLabel = rakeVal === 'IC2021' ? 'Rake 21 (IC2021)' : (rakeVal === 'IC2015' ? 'Rake 15 (IC2015)' : rakeVal);
        if (statusEl) {
            if (amcState.defects.length > 0) {
                statusEl.textContent = `✓ Loaded ${amcState.defects.length} defect(s) for ${amcState.vendor} • ${rakeLabel} on ${dateVal}.`;
                statusEl.style.color = '#10b981';
            } else {
                statusEl.textContent = `No existing AMC details for ${amcState.vendor} • ${rakeLabel} on ${dateVal}. Click "➕ Add Defect" below to enter defects.`;
                statusEl.style.color = '#fbbf24';
            }
        }
    } catch (err) {
        if (statusEl) {
            statusEl.textContent = 'Error: ' + (err.message || 'Network error');
            statusEl.style.color = '#f87171';
        }
        Swal.fire({
            icon: 'error',
            title: 'Load Failed',
            text: err.message || 'Could not load AMC data from Google Sheets.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: '#ef4444'
        });
    } finally {
        if (btn) btn.disabled = false;
        if (btnText) btnText.textContent = '🔍 Load Details';
        if (spinner) spinner.classList.add('hidden');
    }
}
window.loadAmcData = loadAmcData;

function getAmcMainCategoriesList(vendorName) {
    const vendor = String(vendorName || amcState.vendor || '').trim().toUpperCase();
    if (vendor && cachedAmcCategories && cachedAmcCategories.configuredAmcs && cachedAmcCategories.configuredAmcs[vendor]) {
        return [...(cachedAmcCategories.categories[vendor] || [])];
    }
    return getDefaultAmcMainCategories();
}

function populateAmcMainCategoryDropdown(selectedVal = '') {
    const sel = document.getElementById('amcModalMainCatSelect');
    const customInp = document.getElementById('amcModalMainCatCustom');
    if (!sel) return;

    const cats = getAmcMainCategoriesList(amcState.vendor);
    let html = '<option value="">-- Select Main Category --</option>';
    let matchedPredefined = false;

    cats.forEach(cat => {
        const isSel = selectedVal && cat.toLowerCase() === selectedVal.trim().toLowerCase();
        if (isSel) matchedPredefined = true;
        html += `<option value="${escapeHtml(cat)}" ${isSel ? 'selected' : ''}>${escapeHtml(cat)}</option>`;
    });

    const useOther = Boolean(selectedVal && !matchedPredefined);
    html += `<option value="__OTHER__" ${useOther ? 'selected' : ''}>Other (Enter Category)</option>`;
    sel.innerHTML = html;

    if (customInp) {
        if (useOther) {
            customInp.style.display = 'block';
            customInp.value = selectedVal;
        } else {
            customInp.style.display = 'none';
            customInp.value = '';
        }
    }
}

function handleAmcModalMainCatChange() {
    const sel = document.getElementById('amcModalMainCatSelect');
    const customInp = document.getElementById('amcModalMainCatCustom');
    if (!sel || !customInp) return;
    if (sel.value === '__OTHER__') {
        customInp.style.display = 'block';
        customInp.focus();
    } else {
        customInp.style.display = 'none';
        customInp.value = '';
    }
}
window.handleAmcModalMainCatChange = handleAmcModalMainCatChange;

function buildAmcCoachOptions(selectedCoach = '') {
    const coachSel = document.getElementById('amcModalCoachSelect');
    if (!coachSel) return;
    const rakeVal = document.getElementById('amcRakeSelect')?.value || amcState.rake || 'IC2021';
    const coaches = TRAIN_COACHES[rakeVal] || [];
    const normalizedSel = String(selectedCoach || '').trim();

    let opts = '<option value="">-- Select Coach --</option>';
    opts += `<option value="All Coach"${normalizedSel.toLowerCase() === 'all coach' ? ' selected' : ''}>All Coach</option>`;
    coaches.forEach(c => {
        const isSel = normalizedSel.toLowerCase() === String(c).trim().toLowerCase();
        opts += `<option value="${escapeHtml(c)}"${isSel ? ' selected' : ''}>${escapeHtml(c.toUpperCase())}</option>`;
    });
    if (normalizedSel && normalizedSel.toLowerCase() !== 'all coach' && !coaches.some(c => c.toLowerCase() === normalizedSel.toLowerCase())) {
        opts += `<option value="${escapeHtml(normalizedSel)}" selected>${escapeHtml(normalizedSel.toUpperCase())}</option>`;
    }
    coachSel.innerHTML = opts;
}

function openAddAmcDefectModal() {
    amcState.editingIndex = -1;
    const title = document.getElementById('amcDefectModalTitle');
    if (title) title.textContent = `Add ${amcState.vendor} Defect`;
    const saveBtnText = document.querySelector('#amcDefectModalSaveBtn span');
    if (saveBtnText) saveBtnText.textContent = 'Add Defect';

    buildAmcCoachOptions('');
    populateAmcMainCategoryDropdown('');
    const issueInp = document.getElementById('amcModalIssueInput');
    if (issueInp) issueInp.value = '';
    const workInp = document.getElementById('amcModalWorkInput');
    if (workInp) workInp.value = '';

    const modal = document.getElementById('amcDefectModal');
    if (modal) modal.style.display = 'flex';
    pushNavState({ modal: 'amcDefect' });
}
window.openAddAmcDefectModal = openAddAmcDefectModal;

function openEditAmcDefectModal(idx) {
    const item = amcState.defects[idx];
    if (!item) return;
    amcState.editingIndex = idx;

    const title = document.getElementById('amcDefectModalTitle');
    if (title) title.textContent = `Edit ${amcState.vendor} Defect #${idx + 1}`;
    const saveBtnText = document.querySelector('#amcDefectModalSaveBtn span');
    if (saveBtnText) saveBtnText.textContent = 'Update Defect';

    buildAmcCoachOptions(item.CoachNo || '');
    populateAmcMainCategoryDropdown(item.MainCategory || '');
    const issueInp = document.getElementById('amcModalIssueInput');
    if (issueInp) issueInp.value = item.IssueDescription || '';
    const workInp = document.getElementById('amcModalWorkInput');
    if (workInp) workInp.value = item.WorkAttended || '';

    const modal = document.getElementById('amcDefectModal');
    if (modal) modal.style.display = 'flex';
    pushNavState({ modal: 'amcDefect' });
}
window.openEditAmcDefectModal = openEditAmcDefectModal;

function closeAmcDefectModal(fromBack = false) {
    const modal = document.getElementById('amcDefectModal');
    if (modal) modal.style.display = 'none';
    amcState.editingIndex = -1;
    if (!fromBack) safelyPopModalHistory();
}
window.closeAmcDefectModal = closeAmcDefectModal;

function saveAmcDefectModal() {
    const coachSel = document.getElementById('amcModalCoachSelect');
    const catSel = document.getElementById('amcModalMainCatSelect');
    const customCatInp = document.getElementById('amcModalMainCatCustom');
    const issueInp = document.getElementById('amcModalIssueInput');
    const workInp = document.getElementById('amcModalWorkInput');
    const coachNo = String(coachSel?.value || '').trim();
    if (!coachNo) {
        Swal.fire({ icon: 'warning', title: 'Missing Coach Number', text: 'Please select a Coach Number.', background: '#1e293b', color: '#f8fafc' });
        return;
    }

    let mainCat = catSel ? catSel.value.trim() : '';
    if (mainCat === '__OTHER__') {
        mainCat = customCatInp ? customCatInp.value.trim() : '';
    }
    const issueDesc = issueInp ? issueInp.value.trim() : '';
    const workDesc = workInp ? workInp.value.trim() : '';

    if (!mainCat) {
        Swal.fire({ icon: 'warning', title: 'Main Category Required', text: 'Please select or enter a Main Category.', background: 'var(--surface)', color: 'var(--text-main)' });
        return;
    }
    if (!issueDesc) {
        Swal.fire({ icon: 'warning', title: 'Issue Description Required', text: 'Please enter the Issue Description.', background: 'var(--surface)', color: 'var(--text-main)' });
        return;
    }

    if (amcState.editingIndex >= 0 && amcState.editingIndex < amcState.defects.length) {
        const existingId = amcState.defects[amcState.editingIndex].DefectId || '';
        amcState.defects[amcState.editingIndex] = {
            CoachNo: coachNo,
            MainCategory: mainCat,
            IssueDescription: issueDesc,
            WorkAttended: workDesc,
            DefectId: existingId
        };
    } else {
        amcState.defects.push({
            CoachNo: coachNo,
            MainCategory: mainCat,
            IssueDescription: issueDesc,
            WorkAttended: workDesc,
            DefectId: `AMC_${Date.now()}_${amcState.defects.length}`
        });
    }

    amcState.isSaved = false;
    renderAmcDefectsList();
    closeAmcDefectModal(false);
}
window.saveAmcDefectModal = saveAmcDefectModal;

function removeAmcDefect(idx) {
    if (idx < 0 || idx >= amcState.defects.length) return;
    amcState.defects.splice(idx, 1);
    amcState.isSaved = false;
    renderAmcDefectsList();
}
window.removeAmcDefect = removeAmcDefect;

function renderAmcDefectsList() {
    const container = document.getElementById('amcDefectsContainer');
    const badge = document.getElementById('amcDefectsCountBadge');
    const count = amcState.defects.length;

    if (badge) {
        badge.textContent = `${count} defect${count === 1 ? '' : 's'}`;
    }
    if (!container) return;

    if (count === 0) {
        container.innerHTML = `
            <div style="padding: 1.15rem; text-align: center; color: var(--text-muted); font-size: 0.85rem; border: 1px dashed rgba(148,163,184,0.3); border-radius: 0.6rem;">
                No defects added yet. Click <strong>"➕ Add Defect"</strong> below to add defect details.
            </div>
        `;
        return;
    }

    container.innerHTML = amcState.defects.map((d, idx) => `
        <div class="defect-list-item">
            <div class="defect-item-main" onclick="openEditAmcDefectModal(${idx})" title="Click to edit defect">
                <div class="defect-item-badges">
                    <span class="defect-badge-index">#${idx + 1}</span>
                    <span class="defect-badge-coach">${escapeHtml((d.CoachNo || '-').toUpperCase())}</span>
                    <span class="defect-badge-cat">${escapeHtml(d.MainCategory || '-')}</span>
                </div>
                <div class="defect-item-desc"><strong>Issue:</strong> ${escapeHtml(d.IssueDescription || '-')}</div>
                ${d.WorkAttended ? `<div class="item-action-taken-box"><strong>Work Attended:</strong> ${escapeHtml(d.WorkAttended)}</div>` : ''}
            </div>
            <div class="defect-item-actions">
                <button type="button" class="defect-action-btn edit" onclick="openEditAmcDefectModal(${idx})" title="Edit defect">✏️</button>
                <button type="button" class="defect-action-btn remove remove-btn" onclick="removeAmcDefect(${idx})" title="Remove defect">✕</button>
            </div>
        </div>
    `).join('');
}

async function saveAmcData() {
    const dateVal = document.getElementById('amcDateInput')?.value.trim() || '';
    const rakeVal = document.getElementById('amcRakeSelect')?.value.trim() || '';
    const sseVal = document.getElementById('amcSseInput')?.value.trim() || '';
    const staffVal = document.getElementById('amcStaffInput')?.value.trim() || '';
    const saveStatus = document.getElementById('amcSaveStatus');
    const btn = document.getElementById('amcSaveBtn');
    const btnText = btn?.querySelector('span');
    const spinner = btn?.querySelector('.spinner');

    if (!dateVal || !rakeVal) {
        Swal.fire({ icon: 'warning', title: 'Missing Details', text: 'Please select Date and Rake No.', background: 'var(--surface)', color: 'var(--text-main)' });
        return;
    }
    if (!sseVal || !staffVal) {
        Swal.fire({ icon: 'warning', title: 'Names Required', text: 'Please enter both SSE Name and Staff Name before saving.', background: 'var(--surface)', color: 'var(--text-main)' });
        return;
    }
    if (amcState.defects.length === 0 && !amcState.loadedHadRows) {
        Swal.fire({ icon: 'warning', title: 'No Defects Added', text: 'Please add at least one defect before saving.', background: 'var(--surface)', color: 'var(--text-main)' });
        return;
    }

    if (btn) btn.disabled = true;
    if (btnText) btnText.textContent = 'Saving to "AMC data"...';
    if (spinner) spinner.classList.remove('hidden');
    if (saveStatus) {
        saveStatus.textContent = 'Saving AMC details to Google Sheet ("AMC data")...';
        saveStatus.style.color = '#38bdf8';
    }

    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    const payload = {
        action: 'save_amc_data',
        password: currentPassword,
        basic: {
            AMC: amcState.vendor,
            Date: dateVal,
            RakeNo: rakeVal,
            SseName: sseVal,
            StaffName: staffVal,
            Timestamp: timestamp
        },
        defects: amcState.defects
    };

    try {
        const targetUrl = ARRIVAL_REPORT_WEB_APP_URL || OLD_WEB_APP_URL;
        const response = await fetch(targetUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(payload)
        });
        const result = await response.json();

        if (result.status === 'unauthorized') {
            throw new Error('AppScriptVBMasterDataAPP.js needs to be updated and redeployed as a New version to save "AMC data".');
        }
        if (result.status !== 'success') {
            throw new Error(result.message || 'Save failed');
        }

        amcState.isSaved = true;
        amcState.loadedHadRows = amcState.defects.length > 0;

        if (saveStatus) {
            saveStatus.textContent = `✓ ${result.message}`;
            saveStatus.style.color = '#10b981';
        }
        Swal.fire({
            icon: 'success',
            title: 'AMC Data Saved!',
            text: result.message || 'All details updated in "AMC data" sheet.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: '#ef4444'
        });
    } finally {
        if (btn) btn.disabled = false;
        if (btnText) btnText.textContent = '💾 Save All Details to Sheet';
        if (spinner) spinner.classList.add('hidden');
    }
}
window.saveAmcData = saveAmcData;

// ============================================================================
// AMC SETTINGS SECTION (Per-AMC Main Category Management)
// ============================================================================
let amcSettingsState = {
    selectedVendor: '',
    drafts: {},
    dirtyVendors: {}
};

async function openAmcSettings() {
    pushNavState({ screen: 'amcSettings' });
    hideAllScreens();
    document.body.classList.add('arrival-report-active');

    const screen = document.getElementById('amcSettingsScreen');
    if (screen) screen.style.display = 'flex';

    amcSettingsState = {
        selectedVendor: '',
        drafts: {},
        dirtyVendors: {}
    };

    const vendorSel = document.getElementById('amcSettingsVendorSelect');
    if (vendorSel) vendorSel.value = '';
    const catSec = document.getElementById('amcSettingsCategoriesSection');
    if (catSec) catSec.style.display = 'none';

    const loadStatus = document.getElementById('amcSettingsLoadStatus');
    if (loadStatus) {
        loadStatus.textContent = 'Syncing saved AMC Main Categories from Google Sheet...';
        loadStatus.style.color = '#38bdf8';
    }
    window.scrollTo(0, 0);

    const syncRes = await fetchAmcCategories();
    if (loadStatus) {
        if (syncRes.ok) {
            loadStatus.textContent = 'Select an AMC Name to view, add, or remove its Main Category dropdown options.';
            loadStatus.style.color = 'var(--text-muted)';
        } else if (syncRes.status === 'unauthorized') {
            loadStatus.textContent = 'Note: Redeploy AppScriptVBMasterDataAPP.js (New version) to sync "AMC Categories" with Google Sheet.';
            loadStatus.style.color = '#fbbf24';
        } else {
            loadStatus.textContent = 'Select an AMC Name below to manage its Main Category options.';
            loadStatus.style.color = 'var(--text-muted)';
        }
    }

    if (amcSettingsState.selectedVendor && !amcSettingsState.dirtyVendors[amcSettingsState.selectedVendor]) {
        amcSettingsState.drafts[amcSettingsState.selectedVendor] = getAmcMainCategoriesList(amcSettingsState.selectedVendor);
        renderAmcSettingsCategories();
    }
}
window.openAmcSettings = openAmcSettings;

function handleAmcSettingsVendorChange() {
    const vendorSel = document.getElementById('amcSettingsVendorSelect');
    const vendor = String(vendorSel?.value || '').trim().toUpperCase();
    amcSettingsState.selectedVendor = vendor;

    const catSec = document.getElementById('amcSettingsCategoriesSection');
    if (!vendor) {
        if (catSec) catSec.style.display = 'none';
        return;
    }

    if (!Array.isArray(amcSettingsState.drafts[vendor])) {
        amcSettingsState.drafts[vendor] = getAmcMainCategoriesList(vendor);
    }
    if (catSec) catSec.style.display = 'block';
    const newInp = document.getElementById('amcSettingsNewCatInput');
    if (newInp) newInp.value = '';
    renderAmcSettingsCategories();
}
window.handleAmcSettingsVendorChange = handleAmcSettingsVendorChange;

function renderAmcSettingsCategories() {
    const vendor = amcSettingsState.selectedVendor;
    if (!vendor) return;

    const items = amcSettingsState.drafts[vendor] || [];
    const titleEl = document.getElementById('amcSettingsCategoryTitle');
    const countEl = document.getElementById('amcSettingsCountBadge');
    const listEl = document.getElementById('amcSettingsCategoriesList');
    const statusEl = document.getElementById('amcSettingsSaveStatus');

    if (titleEl) titleEl.textContent = `${vendor} — Main Categories`;
    if (countEl) countEl.textContent = `${items.length} ${items.length === 1 ? 'option' : 'options'}`;

    if (listEl) {
        if (items.length === 0) {
            listEl.innerHTML = `<div class="settings-empty-notice">No Main Categories configured for ${escapeHtml(vendor)}. Type above and click "+ Add" to create one.</div>`;
        } else {
            listEl.innerHTML = items.map((item, idx) => `
                <div class="settings-item-row" data-index="${idx}">
                    <span class="settings-item-index">${idx + 1}.</span>
                    <span class="settings-item-name">${escapeHtml(item)}</span>
                    <div class="settings-item-actions">
                        <button type="button" class="item-action-btn edit-btn" title="Edit option" onclick="editAmcSettingsCategory(${idx})">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                        </button>
                        <button type="button" class="item-action-btn delete-btn" title="Remove option" onclick="removeAmcSettingsCategory(${idx})">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"/>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                                <line x1="10" y1="11" x2="10" y2="17"/>
                                <line x1="14" y1="11" x2="14" y2="17"/>
                            </svg>
                        </button>
                    </div>
                </div>
            `).join('');
        }
    }

    if (statusEl) {
        if (amcSettingsState.dirtyVendors[vendor]) {
            statusEl.innerHTML = `<span style="color: #fbbf24; font-weight: 600;">● Unsaved changes for ${escapeHtml(vendor)} — click Save to update Google Sheet</span>`;
        } else {
            statusEl.innerHTML = `<span style="color: var(--text-muted);">Synced for ${escapeHtml(vendor)} ("AMC Categories" sheet)</span>`;
        }
    }
}

function addAmcSettingsCategory() {
    const vendor = amcSettingsState.selectedVendor;
    if (!vendor) {
        Swal.fire({ icon: 'warning', title: 'Select AMC First', text: 'Please select an AMC Name first.', background: 'var(--surface)', color: 'var(--text-main)' });
        return;
    }

    const inputEl = document.getElementById('amcSettingsNewCatInput');
    const val = String(inputEl?.value || '').trim();
    if (!val) {
        Swal.fire({ icon: 'warning', title: 'Empty Field', text: 'Please enter a Main Category name.', background: 'var(--surface)', color: 'var(--text-main)', confirmButtonColor: '#f59e0b' });
        return;
    }

    if (!Array.isArray(amcSettingsState.drafts[vendor])) {
        amcSettingsState.drafts[vendor] = getAmcMainCategoriesList(vendor);
    }
    const list = amcSettingsState.drafts[vendor];
    if (list.some(item => item.trim().toLowerCase() === val.toLowerCase())) {
        Swal.fire({ icon: 'info', title: 'Already Exists', text: `"${val}" is already listed for ${vendor}.`, background: 'var(--surface)', color: 'var(--text-main)', confirmButtonColor: '#f59e0b' });
        return;
    }

    list.push(val);
    amcSettingsState.dirtyVendors[vendor] = true;
    if (inputEl) inputEl.value = '';
    renderAmcSettingsCategories();
}
window.addAmcSettingsCategory = addAmcSettingsCategory;

async function editAmcSettingsCategory(idx) {
    const vendor = amcSettingsState.selectedVendor;
    const list = amcSettingsState.drafts[vendor] || [];
    if (!vendor || idx < 0 || idx >= list.length) return;

    const currentText = list[idx];
    const { value: updatedText } = await Swal.fire({
        title: `Edit ${vendor} Main Category`,
        input: 'text',
        inputValue: currentText,
        inputPlaceholder: 'Enter updated category name',
        showCancelButton: true,
        confirmButtonText: 'Update',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#f59e0b',
        background: 'var(--surface)',
        color: 'var(--text-main)',
        inputValidator: (value) => {
            if (!value || !value.trim()) return 'Category name cannot be empty';
        }
    });

    if (updatedText && updatedText.trim() && updatedText.trim() !== currentText) {
        const trimmed = updatedText.trim();
        if (list.some((item, i) => i !== idx && item.trim().toLowerCase() === trimmed.toLowerCase())) {
            Swal.fire({ icon: 'warning', title: 'Duplicate', text: `"${trimmed}" already exists for ${vendor}.`, background: 'var(--surface)', color: 'var(--text-main)', confirmButtonColor: '#f59e0b' });
            return;
        }
        list[idx] = trimmed;
        amcSettingsState.dirtyVendors[vendor] = true;
        renderAmcSettingsCategories();
    }
}
window.editAmcSettingsCategory = editAmcSettingsCategory;

async function removeAmcSettingsCategory(idx) {
    const vendor = amcSettingsState.selectedVendor;
    const list = amcSettingsState.drafts[vendor] || [];
    if (!vendor || idx < 0 || idx >= list.length) return;

    const currentText = list[idx];
    const result = await Swal.fire({
        title: 'Remove Option?',
        html: `Remove <strong>"${escapeHtml(currentText)}"</strong> from <strong>${escapeHtml(vendor)}</strong>?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Remove',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#ef4444',
        background: 'var(--surface)',
        color: 'var(--text-main)'
    });

    if (result.isConfirmed) {
        list.splice(idx, 1);
        amcSettingsState.dirtyVendors[vendor] = true;
        renderAmcSettingsCategories();
    }
}
window.removeAmcSettingsCategory = removeAmcSettingsCategory;

async function saveAmcSettingsCategories() {
    const vendor = amcSettingsState.selectedVendor;
    if (!vendor) return;

    const list = amcSettingsState.drafts[vendor] || [];
    const btn = document.getElementById('amcSettingsSaveBtn');
    const btnText = btn?.querySelector('span');
    const spinner = btn?.querySelector('.spinner');
    const statusEl = document.getElementById('amcSettingsSaveStatus');

    if (btn) btn.disabled = true;
    if (btnText) btnText.textContent = 'Saving to Sheet...';
    if (spinner) spinner.classList.remove('hidden');
    if (statusEl) {
        statusEl.innerHTML = `<span style="color: #38bdf8;">Saving ${escapeHtml(vendor)} categories to "AMC Categories" sheet...</span>`;
    }

    try {
        const targetUrl = ARRIVAL_REPORT_WEB_APP_URL || OLD_WEB_APP_URL;
        const response = await fetch(targetUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
                action: 'save_amc_categories',
                password: currentPassword,
                amc: vendor,
                categories: list
            })
        });
        const result = await response.json();

        if (result.status === 'unauthorized') {
            throw new Error('AppScriptVBMasterDataAPP.js needs to be updated and redeployed as a New version to save "AMC Categories".');
        }
        if (result.status !== 'success') {
            throw new Error(result.message || 'Save failed');
        }

        cachedAmcCategories.categories[vendor] = [...list];
        cachedAmcCategories.configuredAmcs[vendor] = true;
        saveAmcCategoriesToStorage();
        amcSettingsState.dirtyVendors[vendor] = false;
        renderAmcSettingsCategories();

        Swal.fire({
            icon: 'success',
            title: 'Categories Saved!',
            text: result.message || `Updated Main Categories for ${vendor}.`,
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: '#10b981'
        });
    } catch (err) {
        if (statusEl) {
            statusEl.innerHTML = `<span style="color: #f87171;">Save failed: ${escapeHtml(err.message || 'Network error')}</span>`;
        }
        Swal.fire({
            icon: 'error',
            title: 'Save Failed',
            text: err.message || 'Could not save AMC Main Categories to Google Sheets.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: '#ef4444'
        });
    } finally {
        if (btn) btn.disabled = false;
        if (btnText) btnText.textContent = 'Save Main Categories to Sheet';
        if (spinner) spinner.classList.add('hidden');
    }
}
window.saveAmcSettingsCategories = saveAmcSettingsCategories;

// ============================================================================
// BEFORE - AFTER CLEANING PHOTOS & REPORT MODULE
// ============================================================================
const BA_URL_STORAGE_KEY = 'vb_before_after_webapp_url';
const BA_DRIVE_FOLDER_URL = 'https://drive.google.com/drive/folders/18Mp8_D0jPg9Fi3WqJxpHz3MPnQoHFo6w';
const BA_PHOTO_DB_NAME = 'VBBeforeAfterCacheDB';
const BA_PHOTO_STORE_NAME = 'ba_photos_cache';
const BA_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // Auto-delete local cache after 7 days
const BA_TRAIN_TO_RAKE = {
    '26651': 'IC2015',
    '20661': 'IC2021'
};

let baState = {
    rows: [],
    savedSignature: ''
};

function getBaRakeForTrain(trainVal) {
    const cleanTrain = String(trainVal || '').trim();
    return BA_TRAIN_TO_RAKE[cleanTrain] || '';
}

function getBaStateSignature() {
    const dateVal = document.getElementById('baDateInput')?.value.trim() || '';
    const trainVal = document.getElementById('baTrainSelect')?.value.trim() || '';
    const activeRows = (baState.rows || []).filter(r =>
        Boolean(r.coachNo || r.remarks || r.before.dataUrl || r.before.fileId || r.after.dataUrl || r.after.fileId)
    );
    return JSON.stringify({
        date: dateVal,
        train: trainVal,
        rows: activeRows.map(r => ({
            coachNo: String(r.coachNo || '').trim(),
            remarks: String(r.remarks || '').trim(),
            beforeId: String(r.before?.fileId || '').trim(),
            beforeLen: (r.before && r.before.dataUrl) ? r.before.dataUrl.length : 0,
            afterId: String(r.after?.fileId || '').trim(),
            afterLen: (r.after && r.after.dataUrl) ? r.after.dataUrl.length : 0
        }))
    });
}

function isBaReadyForPdf() {
    const activeRows = (baState.rows || []).filter(r =>
        Boolean(r.coachNo || r.remarks || r.before.dataUrl || r.before.fileId || r.after.dataUrl || r.after.fileId)
    );
    if (activeRows.length === 0) return false;
    // Every captured local photo must already be uploaded/saved to Google Drive
    for (const r of activeRows) {
        if (r.before?.dataUrl && !r.before?.fileId) return false;
        if (r.after?.dataUrl && !r.after?.fileId) return false;
    }
    return Boolean(baState.savedSignature && baState.savedSignature === getBaStateSignature());
}

function openBaPhotoDb() {
    return new Promise((resolve) => {
        if (!window.indexedDB) {
            resolve(null);
            return;
        }
        try {
            const request = window.indexedDB.open(BA_PHOTO_DB_NAME, 1);
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains(BA_PHOTO_STORE_NAME)) {
                    db.createObjectStore(BA_PHOTO_STORE_NAME, { keyPath: 'key' });
                }
            };
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => resolve(null);
        } catch (err) {
            resolve(null);
        }
    });
}

async function cleanupExpiredBaCache() {
    const now = Date.now();
    try {
        const db = await openBaPhotoDb();
        if (db) {
            await new Promise((resolve) => {
                const tx = db.transaction(BA_PHOTO_STORE_NAME, 'readwrite');
                const store = tx.objectStore(BA_PHOTO_STORE_NAME);
                const req = store.openCursor();
                req.onsuccess = (event) => {
                    const cursor = event.target.result;
                    if (!cursor) return;
                    const rec = cursor.value;
                    if (!rec || !rec.cachedAt || (now - rec.cachedAt) > BA_CACHE_TTL_MS) {
                        cursor.delete();
                    }
                    cursor.continue();
                };
                tx.oncomplete = resolve;
                tx.onerror = resolve;
            });
        }
    } catch (e) { }

    // Fallback cleanup in localStorage if IndexedDB was unavailable
    try {
        Object.keys(localStorage).forEach(k => {
            if (k.startsWith('ba_cache_')) {
                try {
                    const parsed = JSON.parse(localStorage.getItem(k) || 'null');
                    if (!parsed || !parsed.cachedAt || (now - parsed.cachedAt) > BA_CACHE_TTL_MS) {
                        localStorage.removeItem(k);
                    }
                } catch (err) {
                    localStorage.removeItem(k);
                }
            }
        });
    } catch (e) { }
}

async function cacheBaPhotoByFileId(fileId, photoData) {
    const cleanId = String(fileId || '').trim();
    if (!cleanId || !photoData || !photoData.dataUrl) return;
    const record = {
        key: `file_${cleanId}`,
        type: 'file',
        fileId: cleanId,
        dataUrl: photoData.dataUrl,
        width: photoData.width || 0,
        height: photoData.height || 0,
        sizeKb: photoData.sizeKb || Math.max(1, Math.round(estimateDataUrlBytes(photoData.dataUrl) / 1024)),
        cachedAt: Date.now()
    };
    try {
        const db = await openBaPhotoDb();
        if (db) {
            await new Promise((resolve) => {
                const tx = db.transaction(BA_PHOTO_STORE_NAME, 'readwrite');
                tx.objectStore(BA_PHOTO_STORE_NAME).put(record);
                tx.oncomplete = resolve;
                tx.onerror = resolve;
            });
        }
    } catch (e) { }
}

async function getBaCachedPhotoByFileId(fileId) {
    const cleanId = String(fileId || '').trim();
    if (!cleanId) return null;
    const key = `file_${cleanId}`;
    const now = Date.now();
    try {
        const db = await openBaPhotoDb();
        if (db) {
            const rec = await new Promise((resolve) => {
                const tx = db.transaction(BA_PHOTO_STORE_NAME, 'readonly');
                const req = tx.objectStore(BA_PHOTO_STORE_NAME).get(key);
                req.onsuccess = () => resolve(req.result || null);
                req.onerror = () => resolve(null);
            });
            if (rec && rec.cachedAt && (now - rec.cachedAt) <= BA_CACHE_TTL_MS && rec.dataUrl) {
                return rec;
            }
            if (rec && (!rec.cachedAt || (now - rec.cachedAt) > BA_CACHE_TTL_MS)) {
                try {
                    const tx = db.transaction(BA_PHOTO_STORE_NAME, 'readwrite');
                    tx.objectStore(BA_PHOTO_STORE_NAME).delete(key);
                } catch (e) { }
            }
        }
    } catch (e) { }
    return null;
}

function getBaSessionCacheKey() {
    const dateVal = document.getElementById('baDateInput')?.value.trim() || '';
    const trainVal = document.getElementById('baTrainSelect')?.value.trim() || '';
    const rakeVal = getBaRakeForTrain(trainVal);
    if (!dateVal || !trainVal) return '';
    return `session_${dateVal}_${rakeVal}_${trainVal}`;
}

async function saveBaSessionCache() {
    const dateVal = document.getElementById('baDateInput')?.value.trim() || '';
    const trainVal = document.getElementById('baTrainSelect')?.value.trim() || '';
    const rakeVal = getBaRakeForTrain(trainVal);
    const key = getBaSessionCacheKey();
    if (!key) return;

    const cleanRows = (baState.rows || []).map(r => ({
        rowId: r.rowId,
        coachNo: r.coachNo || '',
        remarks: r.remarks || '',
        before: {
            fileId: r.before.fileId || '',
            fileUrl: r.before.fileUrl || '',
            dataUrl: r.before.dataUrl || '',
            width: r.before.width || 0,
            height: r.before.height || 0,
            sizeKb: r.before.sizeKb || 0,
            name: r.before.name || ''
        },
        after: {
            fileId: r.after.fileId || '',
            fileUrl: r.after.fileUrl || '',
            dataUrl: r.after.dataUrl || '',
            width: r.after.width || 0,
            height: r.after.height || 0,
            sizeKb: r.after.sizeKb || 0,
            name: r.after.name || ''
        }
    }));

    const hasContent = cleanRows.some(r => r.coachNo || r.remarks || r.before.dataUrl || r.before.fileId || r.after.dataUrl || r.after.fileId);
    const now = Date.now();
    const record = {
        key,
        type: 'session',
        date: dateVal,
        rake: rakeVal,
        train: trainVal,
        savedSignature: baState.savedSignature || '',
        rows: cleanRows,
        cachedAt: now
    };

    try {
        const db = await openBaPhotoDb();
        if (db) {
            await new Promise((resolve) => {
                const tx = db.transaction(BA_PHOTO_STORE_NAME, 'readwrite');
                const store = tx.objectStore(BA_PHOTO_STORE_NAME);
                if (hasContent) {
                    store.put(record);
                } else {
                    store.delete(key);
                }
                tx.oncomplete = resolve;
                tx.onerror = resolve;
            });
        } else {
            if (hasContent) {
                localStorage.setItem('ba_cache_' + key, JSON.stringify(record));
            } else {
                localStorage.removeItem('ba_cache_' + key);
            }
        }
    } catch (e) { }

    // Also store individual fileId entries so Drive loads skip network download
    for (const r of cleanRows) {
        if (r.before.fileId && r.before.dataUrl) await cacheBaPhotoByFileId(r.before.fileId, r.before);
        if (r.after.fileId && r.after.dataUrl) await cacheBaPhotoByFileId(r.after.fileId, r.after);
    }
}

async function restoreBaSessionFromCache() {
    await cleanupExpiredBaCache();
    const key = getBaSessionCacheKey();
    if (!key) return false;
    const now = Date.now();
    let rec = null;

    try {
        const db = await openBaPhotoDb();
        if (db) {
            rec = await new Promise((resolve) => {
                const tx = db.transaction(BA_PHOTO_STORE_NAME, 'readonly');
                const req = tx.objectStore(BA_PHOTO_STORE_NAME).get(key);
                req.onsuccess = () => resolve(req.result || null);
                req.onerror = () => resolve(null);
            });
        }
        if (!rec) {
            const raw = localStorage.getItem('ba_cache_' + key);
            if (raw) rec = JSON.parse(raw);
        }
    } catch (e) {
        rec = null;
    }

    if (!rec || !rec.cachedAt || (now - rec.cachedAt) > BA_CACHE_TTL_MS || !Array.isArray(rec.rows) || rec.rows.length === 0) {
        return false;
    }

    baState.rows = rec.rows.map((r, idx) => ({
        rowId: String(r.rowId || `BA_${Date.now()}_${idx}`),
        coachNo: String(r.coachNo || '').trim(),
        remarks: String(r.remarks || '').trim(),
        before: {
            ...createEmptyBaPhotoSlot(),
            ...(r.before || {}),
            loading: false,
            expired: false,
            fromCache: Boolean(r.before && r.before.dataUrl)
        },
        after: {
            ...createEmptyBaPhotoSlot(),
            ...(r.after || {}),
            loading: false,
            expired: false,
            fromCache: Boolean(r.after && r.after.dataUrl)
        }
    }));

    renderBeforeAfterRows();
    if (rec.savedSignature && rec.savedSignature === getBaStateSignature()) {
        baState.savedSignature = rec.savedSignature;
    } else {
        baState.savedSignature = '';
    }
    const loadStatus = document.getElementById('baLoadStatus');
    if (loadStatus) {
        loadStatus.textContent = `⚡ Restored ${baState.rows.length} row(s) instantly from device cache (auto-clears after 7 days).`;
        loadStatus.style.color = '#38bdf8';
    }
    return true;
}

function createEmptyBaPhotoSlot() {
    return {
        fileId: '',
        fileUrl: '',
        dataUrl: '',
        width: 0,
        height: 0,
        name: '',
        loading: false,
        expired: false
    };
}

function createEmptyBaRow(idx = 0) {
    return {
        rowId: `BA_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        coachNo: '',
        remarks: '',
        before: createEmptyBaPhotoSlot(),
        after: createEmptyBaPhotoSlot()
    };
}

function getBeforeAfterWebAppUrl() {
    if (BEFORE_AFTER_WEB_APP_URL && BEFORE_AFTER_WEB_APP_URL.trim()) {
        return BEFORE_AFTER_WEB_APP_URL.trim();
    }
    try {
        return (localStorage.getItem(BA_URL_STORAGE_KEY) || '').trim();
    } catch (e) {
        return '';
    }
}

function saveBeforeAfterWebAppUrl() {
    const inp = document.getElementById('baWebAppUrlInput');
    const url = String(inp?.value || '').trim();
    if (!url || !/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec/i.test(url)) {
        Swal.fire({
            icon: 'warning',
            title: 'Invalid Web App URL',
            text: 'Please paste a valid Google Apps Script Web App URL ending in /exec.',
            background: 'var(--surface)',
            color: 'var(--text-main)'
        });
        return;
    }
    try {
        localStorage.setItem(BA_URL_STORAGE_KEY, url);
    } catch (e) { }
    const badge = document.getElementById('baUrlSavedBadge');
    if (badge) {
        badge.textContent = '✓ Saved';
        badge.style.color = '#34d399';
    }
    const box = document.getElementById('baWebAppConfigBox');
    if (box) box.style.display = 'none';
    Swal.fire({
        icon: 'success',
        title: 'Web App URL Saved',
        text: 'Before-After photos & sheet sync is ready.',
        background: 'var(--surface)',
        color: 'var(--text-main)',
        timer: 1600,
        showConfirmButton: false
    });
}
window.saveBeforeAfterWebAppUrl = saveBeforeAfterWebAppUrl;

function toggleBaConfigBox() {
    const box = document.getElementById('baWebAppConfigBox');
    if (!box) return;
    box.style.display = box.style.display === 'none' ? 'block' : 'none';
    const inp = document.getElementById('baWebAppUrlInput');
    if (inp && !inp.value) inp.value = getBeforeAfterWebAppUrl();
}
window.toggleBaConfigBox = toggleBaConfigBox;

function openBeforeAfter() {
    pushNavState({ screen: 'beforeAfter' });
    hideAllScreens();
    document.body.classList.add('arrival-report-active');

    const screen = document.getElementById('beforeAfterScreen');
    if (screen) screen.style.display = 'flex';

    // Automatically purge cached Before-After photos older than 7 days
    cleanupExpiredBaCache();

    const dateInput = document.getElementById('baDateInput');
    if (dateInput) {
        if (!dateInput._flatpickr && window.flatpickr) {
            flatpickr(dateInput, {
                dateFormat: 'd-m-Y',
                allowInput: true,
                theme: 'dark',
                defaultDate: 'today',
                onChange: [handleBaContextChange]
            });
            dateInput.addEventListener('change', handleBaContextChange);
        } else if (dateInput._flatpickr) {
            dateInput._flatpickr.setDate(new Date(), false);
        } else {
            const now = new Date();
            const pad = n => String(n).padStart(2, '0');
            dateInput.value = `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()}`;
        }
    }

    const trainSel = document.getElementById('baTrainSelect');
    if (trainSel) trainSel.value = '';

    const activeUrl = getBeforeAfterWebAppUrl();
    const urlInp = document.getElementById('baWebAppUrlInput');
    if (urlInp) urlInp.value = activeUrl;
    const configBox = document.getElementById('baWebAppConfigBox');
    if (configBox) configBox.style.display = activeUrl ? 'none' : 'block';
    const badge = document.getElementById('baUrlSavedBadge');
    if (badge) {
        badge.textContent = activeUrl ? '✓ Configured' : 'Paste deployed /exec URL';
        badge.style.color = activeUrl ? '#34d399' : 'var(--text-muted)';
    }

    baState.rows = [createEmptyBaRow(0)];
    baState.savedSignature = '';

    const contentWrapper = document.getElementById('baContentWrapper');
    if (contentWrapper) contentWrapper.style.display = 'none';

    const loadStatus = document.getElementById('baLoadStatus');
    if (loadStatus) {
        loadStatus.textContent = 'Select Date & Train Number (20661 / 26651), then click "Load".';
        loadStatus.style.color = 'var(--text-muted)';
    }
    const saveStatus = document.getElementById('baSaveStatus');
    if (saveStatus) saveStatus.textContent = '';

    renderBeforeAfterRows();
    window.scrollTo(0, 0);
}
window.openBeforeAfter = openBeforeAfter;

function handleBaContextChange() {
    baState.rows = [createEmptyBaRow(0)];
    baState.savedSignature = '';
    const contentWrapper = document.getElementById('baContentWrapper');
    if (contentWrapper) contentWrapper.style.display = 'none';
    const loadStatus = document.getElementById('baLoadStatus');
    if (loadStatus) {
        loadStatus.textContent = 'Click "🔍 Load" to load saved entries or add photos.';
        loadStatus.style.color = 'var(--text-muted)';
    }
    const saveStatus = document.getElementById('baSaveStatus');
    if (saveStatus) saveStatus.textContent = '';
    renderBeforeAfterRows();
}

function buildBaCoachOptions(selectedCoach = '') {
    const trainVal = document.getElementById('baTrainSelect')?.value.trim() || '';
    const rakeVal = getBaRakeForTrain(trainVal);
    const coaches = (rakeVal && TRAIN_COACHES[rakeVal]) ? TRAIN_COACHES[rakeVal] : [];
    const normSel = String(selectedCoach || '').trim();

    let html = trainVal
        ? '<option value="">-- Select Coach Number --</option>'
        : '<option value="">-- Select Train No First --</option>';

    html += `<option value="All Coach"${normSel.toLowerCase() === 'all coach' ? ' selected' : ''}>All Coach</option>`;
    coaches.forEach(c => {
        const isSel = normSel.toLowerCase() === String(c).trim().toLowerCase();
        html += `<option value="${escapeHtml(c)}"${isSel ? ' selected' : ''}>${escapeHtml(c.toUpperCase())}</option>`;
    });
    if (normSel && normSel.toLowerCase() !== 'all coach' && !coaches.some(c => c.toLowerCase() === normSel.toLowerCase())) {
        html += `<option value="${escapeHtml(normSel)}" selected>${escapeHtml(normSel.toUpperCase())}</option>`;
    }
    return html;
}

function hasAnyBaDraftContent() {
    return (baState.rows || []).some(r =>
        Boolean(r.coachNo || r.remarks || r.before.dataUrl || r.before.fileId || r.after.dataUrl || r.after.fileId)
    );
}

async function tryAutoRestoreBaCacheIfEmpty() {
    if (!hasAnyBaDraftContent()) {
        await restoreBaSessionFromCache();
    }
}

function handleBaTrainChange() {
    handleBaContextChange();
}
window.handleBaTrainChange = handleBaTrainChange;

function addBeforeAfterRow() {
    baState.rows.push(createEmptyBaRow(baState.rows.length));
    renderBeforeAfterRows();
    saveBaSessionCache();
}
window.addBeforeAfterRow = addBeforeAfterRow;

function removeBeforeAfterRow(idx) {
    if (baState.rows.length <= 1) {
        baState.rows[0] = createEmptyBaRow(0);
    } else {
        baState.rows.splice(idx, 1);
    }
    renderBeforeAfterRows();
    saveBaSessionCache();
}
window.removeBeforeAfterRow = removeBeforeAfterRow;

function updateBaRowField(idx, field, value) {
    if (!baState.rows[idx]) return;
    baState.rows[idx][field] = value;
    saveBaSessionCache();
}
window.updateBaRowField = updateBaRowField;

function renderBaSlotHtml(rowIdx, side) {
    const row = baState.rows[rowIdx];
    const slot = row ? row[side] : createEmptyBaPhotoSlot();
    const isBefore = side === 'before';
    const title = isBefore ? '1. Before Cleaning Photo' : '2. After Cleaning Photo';
    const accentColor = isBefore ? '#fbbf24' : '#34d399';
    const captureLabel = isBefore ? '📷 Capture Before Photo' : '📷 Capture After Photo';

    const sizeKbText = slot.sizeKb ? ` (${slot.sizeKb} KB)` : '';
    let statusChip = '';
    if (slot.loading) {
        statusChip = '<span class="ba-status-chip" style="background: rgba(56, 189, 248, 0.16); color: #38bdf8;">⏳ Loading...</span>';
    } else if (slot.expired) {
        statusChip = '<span class="ba-status-chip" style="background: rgba(248, 113, 113, 0.16); color: #fca5a5;">⚠️ Deleted (&gt;3 days)</span>';
    } else if (slot.fileId && slot.dataUrl) {
        const tag = slot.fromCache ? '☁️⚡ Cached' : '☁️ Saved';
        statusChip = `<span class="ba-status-chip" style="background: rgba(16, 185, 129, 0.18); color: #34d399;">${tag}${sizeKbText}</span>`;
    } else if (slot.dataUrl) {
        statusChip = `<span class="ba-status-chip" style="background: rgba(251, 191, 36, 0.18); color: #fbbf24;">⚡ Ready${sizeKbText}</span>`;
    }

    let thumbHtml = '';
    if (slot.dataUrl) {
        thumbHtml = `
            <div class="ba-thumb-box">
                <img src="${slot.dataUrl}" alt="${escapeHtml(title)}" onclick="previewBaPhoto(${rowIdx}, '${side}')" title="Tap to preview / rotate">
                <button type="button" class="ba-thumb-remove" onclick="clearBaPhoto(${rowIdx}, '${side}')" title="Remove photo">✕</button>
            </div>
        `;
    } else if (slot.loading) {
        thumbHtml = `
            <div class="ba-thumb-box" style="color: #38bdf8; font-size: 0.78rem;">
                Loading photo from Google Drive...
            </div>
        `;
    } else if (slot.expired) {
        thumbHtml = `
            <div class="ba-thumb-box" style="color: #fca5a5; font-size: 0.76rem; padding: 0.5rem; text-align: center;">
                Photo automatically deleted after 3 days. Capture again if needed.
            </div>
        `;
    }

    return `
        <div class="ba-photo-slot">
            <div class="ba-slot-title">
                <span style="color: ${accentColor};">${title}</span>
                ${statusChip}
            </div>
            <div class="ba-slot-actions">
                <button type="button" class="ba-capture-btn"
                    style="${isBefore ? 'border-color: rgba(251, 191, 36, 0.5); background: rgba(251, 191, 36, 0.14); color: #fde68a;' : ''}"
                    onclick="document.getElementById('baCamera_${side}_${rowIdx}').click()">
                    ${captureLabel}
                </button>
                <button type="button" class="ba-gallery-btn"
                    onclick="document.getElementById('baGallery_${side}_${rowIdx}').click()"
                    title="Choose from phone gallery">
                    🖼️ Gallery
                </button>
            </div>
            <input type="file" id="baCamera_${side}_${rowIdx}" accept="image/*" capture="environment" style="display: none;"
                onchange="handleBaPhotoSelect(event, ${rowIdx}, '${side}')">
            <input type="file" id="baGallery_${side}_${rowIdx}" accept="image/*" style="display: none;"
                onchange="handleBaPhotoSelect(event, ${rowIdx}, '${side}')">
            ${thumbHtml}
        </div>
    `;
}

function renderBeforeAfterRows() {
    const container = document.getElementById('baRowsContainer');
    const badge = document.getElementById('baRowCountBadge');
    const rows = baState.rows || [];
    if (badge) {
        badge.textContent = `${rows.length} ${rows.length === 1 ? 'row' : 'rows'}`;
    }
    if (!container) return;

    container.innerHTML = rows.map((r, idx) => `
        <div class="ba-row-card" data-row-idx="${idx}">
            <div class="ba-row-header">
                <span class="defect-badge-index">#${idx + 1}</span>
                <select class="form-control" aria-label="Coach Number Row ${idx + 1}"
                    onchange="updateBaRowField(${idx}, 'coachNo', this.value)">
                    ${buildBaCoachOptions(r.coachNo)}
                </select>
                <button type="button" class="defect-action-btn remove remove-btn"
                    onclick="removeBeforeAfterRow(${idx})" title="Remove row">✕</button>
            </div>
            <input type="text" class="form-control" placeholder="Area / Remarks (optional, e.g. Toilet, Doorway, Floor)"
                value="${escapeHtml(r.remarks || '')}"
                oninput="updateBaRowField(${idx}, 'remarks', this.value)"
                style="font-size: 0.84rem; padding: 0.45rem 0.65rem;">
            <div class="ba-photos-grid">
                ${renderBaSlotHtml(idx, 'before')}
                ${renderBaSlotHtml(idx, 'after')}
            </div>
        </div>
    `).join('');
}

async function handleBaPhotoSelect(event, rowIdx, side) {
    const file = event.target && event.target.files && event.target.files[0];
    if (!file) return;
    if (!baState.rows[rowIdx]) return;

    Swal.fire({
        title: 'Processing Photo...',
        text: 'Optimizing photo for Google Drive upload & PDF...',
        background: 'var(--surface)',
        color: 'var(--text-main)',
        allowOutsideClick: false,
        didOpen: () => { Swal.showLoading(); }
    });

    try {
        const { dataUrl, width, height, sizeBytes } = await resizeImageToDataUrl(file, 800, 0.62, 55 * 1024);
        baState.rows[rowIdx][side] = {
            fileId: '',
            fileUrl: '',
            dataUrl,
            width,
            height,
            sizeKb: Math.max(1, Math.round((sizeBytes || estimateDataUrlBytes(dataUrl)) / 1024)),
            name: file.name || `${side}_${rowIdx + 1}.jpg`,
            loading: false,
            expired: false
        };
        Swal.close();
        renderBeforeAfterRows();
        saveBaSessionCache();
    } catch (err) {
        Swal.fire({
            icon: 'error',
            title: 'Photo Error',
            text: err.message || 'Could not process selected photo.',
            background: 'var(--surface)',
            color: 'var(--text-main)'
        });
    } finally {
        event.target.value = '';
    }
}
window.handleBaPhotoSelect = handleBaPhotoSelect;

function clearBaPhoto(rowIdx, side) {
    if (!baState.rows[rowIdx]) return;
    baState.rows[rowIdx][side] = createEmptyBaPhotoSlot();
    renderBeforeAfterRows();
    saveBaSessionCache();
}
window.clearBaPhoto = clearBaPhoto;

function previewBaPhoto(rowIdx, side) {
    const row = baState.rows[rowIdx];
    const slot = row && row[side];
    if (!slot || !slot.dataUrl) return;

    const label = side === 'before' ? 'Before Cleaning Photo' : 'After Cleaning Photo';
    Swal.fire({
        title: `${label} (#${rowIdx + 1}${row.coachNo ? ' - ' + row.coachNo.toUpperCase() : ''})`,
        html: `
            <div style="display: flex; flex-direction: column; align-items: center; gap: 0.75rem;">
                <div style="display: flex; gap: 0.65rem; justify-content: center; flex-wrap: wrap;">
                    <button type="button" class="btn btn-secondary" onclick="rotateBaPhoto(${rowIdx}, '${side}', -90)"
                        style="padding: 0.5rem 0.9rem; font-size: 0.85rem; color: #38bdf8; border-color: rgba(56,189,248,0.6);">
                        ↺ Rotate Left
                    </button>
                    <button type="button" class="btn btn-secondary" onclick="rotateBaPhoto(${rowIdx}, '${side}', 90)"
                        style="padding: 0.5rem 0.9rem; font-size: 0.85rem; color: #38bdf8; border-color: rgba(56,189,248,0.6);">
                        ↻ Rotate Right
                    </button>
                </div>
                <img id="baPreviewModalImg" src="${slot.dataUrl}" style="max-width: 100%; max-height: 60vh; border-radius: 0.5rem; object-fit: contain;">
            </div>
        `,
        background: 'var(--surface)',
        color: 'var(--text-main)',
        confirmButtonText: 'Close',
        confirmButtonColor: 'var(--primary)'
    });
}
window.previewBaPhoto = previewBaPhoto;

async function rotateBaPhoto(rowIdx, side, degrees) {
    const slot = baState.rows[rowIdx] && baState.rows[rowIdx][side];
    if (!slot || !slot.dataUrl) return;
    try {
        const rotated = await rotateImageDataUrl(slot.dataUrl, degrees, 0.62);
        slot.dataUrl = rotated.dataUrl;
        slot.width = rotated.width;
        slot.height = rotated.height;
        slot.sizeKb = Math.max(1, Math.round((rotated.sizeBytes || estimateDataUrlBytes(rotated.dataUrl)) / 1024));
        slot.fileId = ''; // Force re-upload of rotated version when Save is clicked
        slot.fileUrl = '';
        const previewImg = document.getElementById('baPreviewModalImg');
        if (previewImg) previewImg.src = rotated.dataUrl;
        renderBeforeAfterRows();
        saveBaSessionCache();
    } catch (err) {
        console.error('Rotate BA photo error:', err);
    }
}
window.rotateBaPhoto = rotateBaPhoto;

async function fetchBaDrivePhoto(rowIdx, side, fileId) {
    const targetUrl = getBeforeAfterWebAppUrl();
    if (!fileId) return;
    const slot = baState.rows[rowIdx] && baState.rows[rowIdx][side];
    if (!slot) return;

    // 1. Check 7-day local device IndexedDB cache first for instant loading
    const cached = await getBaCachedPhotoByFileId(fileId);
    if (cached && cached.dataUrl) {
        slot.dataUrl = cached.dataUrl;
        slot.width = cached.width || 0;
        slot.height = cached.height || 0;
        slot.sizeKb = cached.sizeKb || Math.max(1, Math.round(estimateDataUrlBytes(cached.dataUrl) / 1024));
        slot.expired = false;
        slot.fromCache = true;
        slot.loading = false;
        renderBeforeAfterRows();
        return;
    }

    if (!targetUrl) {
        slot.loading = false;
        renderBeforeAfterRows();
        return;
    }

    slot.loading = true;
    renderBeforeAfterRows();
    try {
        const url = `${targetUrl}?action=get_before_after_photo&password=${encodeURIComponent(currentPassword)}&fileId=${encodeURIComponent(fileId)}`;
        const resp = await fetch(url);
        const res = await resp.json();
        if (res.status === 'success' && res.dataUrl) {
            slot.dataUrl = res.dataUrl;
            slot.sizeKb = Math.max(1, Math.round(estimateDataUrlBytes(res.dataUrl) / 1024));
            slot.expired = false;
            slot.fromCache = false;
            // Measure dimensions cleanly
            await new Promise(resolve => {
                const img = new Image();
                img.onload = () => {
                    slot.width = img.width;
                    slot.height = img.height;
                    resolve();
                };
                img.onerror = resolve;
                img.src = res.dataUrl;
            });
            await cacheBaPhotoByFileId(fileId, slot);
        } else if (res.expired || res.status === 'expired') {
            slot.expired = true;
            slot.dataUrl = '';
        }
    } catch (e) {
        console.warn('Could not load BA photo from Drive:', e);
    } finally {
        slot.loading = false;
        renderBeforeAfterRows();
    }
}

async function loadBeforeAfterSession() {
    await cleanupExpiredBaCache();
    const dateVal = document.getElementById('baDateInput')?.value.trim() || '';
    const trainVal = document.getElementById('baTrainSelect')?.value.trim() || '';
    const rakeVal = getBaRakeForTrain(trainVal);
    const statusEl = document.getElementById('baLoadStatus');
    const btn = document.getElementById('baLoadBtn');
    const btnText = btn?.querySelector('span');
    const spinner = btn?.querySelector('.spinner');

    if (!dateVal || !trainVal) {
        Swal.fire({
            icon: 'warning',
            title: 'Missing Details',
            text: 'Please select Date and Train Number (20661 or 26651).',
            background: 'var(--surface)',
            color: 'var(--text-main)'
        });
        return;
    }

    const targetUrl = getBeforeAfterWebAppUrl();
    if (!targetUrl) {
        const box = document.getElementById('baWebAppConfigBox');
        if (box) box.style.display = 'block';
        Swal.fire({
            icon: 'info',
            title: 'Before-After Web App URL Needed',
            text: 'Deploy appscript_before_after.js as a Web App and paste the /exec URL in the configuration box above.',
            background: 'var(--surface)',
            color: 'var(--text-main)'
        });
        return;
    }

    if (btn) btn.disabled = true;
    if (btnText) btnText.textContent = 'Loading Saved Entries...';
    if (spinner) spinner.classList.remove('hidden');
    if (statusEl) {
        statusEl.textContent = `Checking saved entries for ${rakeVal} / ${trainVal} on ${dateVal}...`;
        statusEl.style.color = '#38bdf8';
    }

    try {
        const url = `${targetUrl}?action=get_before_after&password=${encodeURIComponent(currentPassword)}&date=${encodeURIComponent(dateVal)}&rake=${encodeURIComponent(rakeVal)}&train=${encodeURIComponent(trainVal)}`;
        const resp = await fetch(url);
        const result = await resp.json();

        if (result.status === 'unauthorized') {
            throw new Error('Password rejected by appscript_before_after.js (check "pass" sheet A2 or default 1234).');
        }
        if (result.status !== 'success') {
            throw new Error(result.message || 'Could not load Before-After entries');
        }

        const loadedRows = Array.isArray(result.rows) ? result.rows : [];
        if (loadedRows.length > 0) {
            baState.rows = loadedRows.map((item, idx) => ({
                rowId: String(item.RowId || `BA_${Date.now()}_${idx}`),
                coachNo: String(item.CoachNo || '').trim(),
                remarks: String(item.Remarks || '').trim(),
                before: {
                    ...createEmptyBaPhotoSlot(),
                    fileId: String(item.BeforePhotoFileId || '').trim(),
                    fileUrl: String(item.BeforePhotoUrl || '').trim(),
                    loading: Boolean(item.BeforePhotoFileId)
                },
                after: {
                    ...createEmptyBaPhotoSlot(),
                    fileId: String(item.AfterPhotoFileId || '').trim(),
                    fileUrl: String(item.AfterPhotoUrl || '').trim(),
                    loading: Boolean(item.AfterPhotoFileId)
                }
            }));
            baState.savedSignature = getBaStateSignature();
            renderBeforeAfterRows();

            const photoFetches = [];
            baState.rows.forEach((r, idx) => {
                if (r.before.fileId) photoFetches.push(fetchBaDrivePhoto(idx, 'before', r.before.fileId));
                if (r.after.fileId) photoFetches.push(fetchBaDrivePhoto(idx, 'after', r.after.fileId));
            });
            if (statusEl) {
                statusEl.textContent = `✓ Loaded ${loadedRows.length} row(s) — add After cleaning photos and click Save before generating PDF.`;
                statusEl.style.color = '#10b981';
            }
            if (photoFetches.length > 0) {
                Promise.all(photoFetches).then(() => {
                    const hasPendingUpload = (baState.rows || []).some(r =>
                        (r.before?.dataUrl && !r.before?.fileId) || (r.after?.dataUrl && !r.after?.fileId)
                    );
                    if (!hasPendingUpload) {
                        baState.savedSignature = getBaStateSignature();
                    }
                });
            }
        } else {
            const restored = await restoreBaSessionFromCache();
            if (!restored) {
                baState.rows = [createEmptyBaRow(0)];
                baState.savedSignature = '';
                renderBeforeAfterRows();
                if (statusEl) {
                    statusEl.textContent = `No previous entries found for ${trainVal} (${rakeVal}) on ${dateVal}. Add rows below.`;
                    statusEl.style.color = 'var(--text-muted)';
                }
            }
        }

        const contentWrapper = document.getElementById('baContentWrapper');
        if (contentWrapper) contentWrapper.style.display = 'block';
    } catch (err) {
        if (statusEl) {
            statusEl.textContent = 'Load failed: ' + (err.message || 'Network error');
            statusEl.style.color = '#f87171';
        }
        Swal.fire({
            icon: 'error',
            title: 'Load Failed',
            text: err.message || 'Could not load Before-After data.',
            background: 'var(--surface)',
            color: 'var(--text-main)'
        });
    } finally {
        if (btn) btn.disabled = false;
        if (btnText) btnText.textContent = '🔍 Load';
        if (spinner) spinner.classList.add('hidden');
    }
}
window.loadBeforeAfterSession = loadBeforeAfterSession;

async function saveBeforeAfterToDrive(silentSuccess = false) {
    const dateVal = document.getElementById('baDateInput')?.value.trim() || '';
    const trainVal = document.getElementById('baTrainSelect')?.value.trim() || '';
    const rakeVal = getBaRakeForTrain(trainVal);

    if (!dateVal || !trainVal) {
        Swal.fire({
            icon: 'warning',
            title: 'Missing Details',
            text: 'Please select Date and Train Number (20661 or 26651) before saving.',
            background: 'var(--surface)',
            color: 'var(--text-main)'
        });
        return false;
    }

    const activeRows = (baState.rows || []).filter(r =>
        Boolean(r.coachNo || r.remarks || r.before.dataUrl || r.before.fileId || r.after.dataUrl || r.after.fileId)
    );
    if (activeRows.length === 0) {
        Swal.fire({
            icon: 'warning',
            title: 'Nothing to Save',
            text: 'Please select a Coach Number or capture at least one Before/After photo.',
            background: 'var(--surface)',
            color: 'var(--text-main)'
        });
        return false;
    }

    const targetUrl = getBeforeAfterWebAppUrl();
    if (!targetUrl) {
        const box = document.getElementById('baWebAppConfigBox');
        if (box) box.style.display = 'block';
        Swal.fire({
            icon: 'info',
            title: 'Before-After Web App URL Required',
            text: 'Please deploy appscript_before_after.js as a Web App and paste its /exec URL in the ⚙️ Script URL box at the top.',
            background: 'var(--surface)',
            color: 'var(--text-main)'
        });
        return false;
    }

    const btn = document.getElementById('baSaveBtn');
    const btnText = btn?.querySelector('span');
    const spinner = btn?.querySelector('.spinner');
    const saveStatus = document.getElementById('baSaveStatus');

    if (btn) btn.disabled = true;
    if (spinner) spinner.classList.remove('hidden');

    try {
        // Count pending photo uploads so user gets accurate progress
        const pendingUploads = [];
        activeRows.forEach((r, idx) => {
            if (r.before.dataUrl && !r.before.fileId) pendingUploads.push({ row: r, idx, side: 'before' });
            if (r.after.dataUrl && !r.after.fileId) pendingUploads.push({ row: r, idx, side: 'after' });
        });

        for (let i = 0; i < pendingUploads.length; i++) {
            const job = pendingUploads[i];
            const progressMsg = `Uploading photo ${i + 1} of ${pendingUploads.length} to Google Drive...`;
            if (btnText) btnText.textContent = progressMsg;
            if (saveStatus) {
                saveStatus.textContent = progressMsg;
                saveStatus.style.color = '#38bdf8';
            }

            const cleanCoach = (job.row.coachNo || 'Coach').replace(/\s+/g, '_');
            const sideTag = job.side === 'before' ? 'BEFORE' : 'AFTER';
            const fileName = `${dateVal}_${rakeVal}_${trainVal}_${cleanCoach}_${sideTag}_row${job.idx + 1}.jpg`;

            const upResp = await fetch(targetUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({
                    action: 'upload_before_after_photo',
                    password: currentPassword,
                    fileName: fileName,
                    dataUrl: job.row[job.side].dataUrl
                })
            });
            const upRes = await upResp.json();
            if (upRes.status === 'unauthorized') {
                throw new Error('Password rejected by appscript_before_after.js');
            }
            if (upRes.status !== 'success' || !upRes.fileId) {
                throw new Error(upRes.message || `Failed uploading ${sideTag} photo for row #${job.idx + 1}`);
            }
            job.row[job.side].fileId = upRes.fileId;
            job.row[job.side].fileUrl = upRes.fileUrl || '';
        }

        if (btnText) btnText.textContent = 'Saving Sheet Record...';
        if (saveStatus) {
            saveStatus.textContent = 'Updating Google Sheet ("Before After Data")...';
            saveStatus.style.color = '#38bdf8';
        }

        const now = new Date();
        const pad = n => String(n).padStart(2, '0');
        const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

        const saveResp = await fetch(targetUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
                action: 'save_before_after',
                password: currentPassword,
                basic: {
                    Date: dateVal,
                    RakeNo: rakeVal,
                    TrainNo: trainVal,
                    SseName: '',
                    SupervisorName: '',
                    Timestamp: timestamp
                },
                rows: activeRows.map(r => ({
                    RowId: r.rowId,
                    CoachNo: r.coachNo || '',
                    Remarks: r.remarks || '',
                    BeforePhotoFileId: r.before.fileId || '',
                    BeforePhotoUrl: r.before.fileUrl || '',
                    AfterPhotoFileId: r.after.fileId || '',
                    AfterPhotoUrl: r.after.fileUrl || ''
                }))
            })
        });
        const saveRes = await saveResp.json();
        if (saveRes.status !== 'success') {
            throw new Error(saveRes.message || 'Could not save Before-After sheet record');
        }

        baState.savedSignature = getBaStateSignature();
        renderBeforeAfterRows();
        await saveBaSessionCache();
        const uploadedText = pendingUploads.length > 0 ? ` (${pendingUploads.length} photo(s) uploaded to Drive)` : '';
        if (saveStatus) {
            saveStatus.textContent = `✓ Saved ${activeRows.length} row(s) to Drive & Sheet${uploadedText}. Drive auto-deletes in 3 days; device cache kept for 7 days.`;
            saveStatus.style.color = '#10b981';
        }

        if (!silentSuccess) {
            Swal.fire({
                icon: 'success',
                title: 'Saved to Google Drive!',
                html: `Saved <strong>${activeRows.length}</strong> row(s)${uploadedText}.<br><span style="font-size:0.82rem;color:var(--text-muted);">Drive folder auto-cleans photos after 3 days.</span>`,
                background: 'var(--surface)',
                color: 'var(--text-main)',
                confirmButtonColor: '#10b981'
            });
        }
        return true;
    } catch (err) {
        if (saveStatus) {
            saveStatus.textContent = 'Save failed: ' + (err.message || 'Network error');
            saveStatus.style.color = '#f87171';
        }
        Swal.fire({
            icon: 'error',
            title: 'Save Failed',
            text: err.message || 'Could not save photos to Google Drive.',
            background: 'var(--surface)',
            color: 'var(--text-main)'
        });
        return false;
    } finally {
        if (btn) btn.disabled = false;
        if (btnText) btnText.textContent = 'SAVE';
        if (spinner) spinner.classList.add('hidden');
    }
}
window.saveBeforeAfterToDrive = saveBeforeAfterToDrive;

async function generateBeforeAfterPdf() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
        Swal.fire({
            icon: 'error',
            title: 'PDF Library Not Loaded',
            text: 'Please check your internet connection and refresh the app.',
            background: 'var(--surface)',
            color: 'var(--text-main)'
        });
        return;
    }

    const dateVal = document.getElementById('baDateInput')?.value.trim() || '';
    const trainVal = document.getElementById('baTrainSelect')?.value.trim() || '';
    const rakeVal = getBaRakeForTrain(trainVal);

    if (!dateVal || !trainVal) {
        Swal.fire({
            icon: 'warning',
            title: 'Missing Details',
            text: 'Please select Date and Train Number before generating the PDF.',
            background: 'var(--surface)',
            color: 'var(--text-main)'
        });
        return;
    }

    const rows = (baState.rows || []).filter(r =>
        Boolean(r.coachNo || r.remarks || r.before.dataUrl || r.before.fileId || r.after.dataUrl || r.after.fileId)
    );
    if (rows.length === 0) {
        Swal.fire({
            icon: 'warning',
            title: 'No Rows Added',
            text: 'Please add at least one coach row / photo before generating the PDF.',
            background: 'var(--surface)',
            color: 'var(--text-main)'
        });
        return;
    }

    if (!isBaReadyForPdf()) {
        Swal.fire({
            icon: 'warning',
            title: 'Save Required First',
            text: 'Please click "SAVE" first before generating the PDF.',
            background: 'var(--surface)',
            color: 'var(--text-main)',
            confirmButtonColor: 'var(--primary)'
        });
        return;
    }

    const btn = document.getElementById('baPdfBtn');
    const btnText = btn?.querySelector('span');
    const spinner = btn?.querySelector('.spinner');
    if (btn) btn.disabled = true;
    if (btnText) btnText.textContent = 'Generating PDF...';
    if (spinner) spinner.classList.remove('hidden');

    Swal.fire({
        title: 'Generating Before-After PDF...',
        text: 'Preparing photos and layout...',
        allowOutsideClick: false,
        showConfirmButton: false,
        background: 'var(--surface)',
        color: 'var(--text-main)',
        didOpen: () => { Swal.showLoading(); }
    });

    try {
        // Ensure any Drive-backed photos that haven't finished downloading are loaded before PDF generation
        const pendingFetches = [];
        rows.forEach(r => {
            const realIdx = baState.rows.indexOf(r);
            if (realIdx !== -1) {
                if (r.before.fileId && !r.before.dataUrl && !r.before.expired) {
                    pendingFetches.push(fetchBaDrivePhoto(realIdx, 'before', r.before.fileId));
                }
                if (r.after.fileId && !r.after.dataUrl && !r.after.expired) {
                    pendingFetches.push(fetchBaDrivePhoto(realIdx, 'after', r.after.fileId));
                }
            }
        });
        if (pendingFetches.length > 0) {
            await Promise.all(pendingFetches);
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const marginX = 12;
        const contentWidth = pageWidth - marginX * 2;
        const cleanStr = (s) => String(s || '').replace(/[\u00A0\u202F\u200B]/g, ' ').trim();

        const hasVfsRoboto = Boolean(window.pdfMake && window.pdfMake.vfs && window.pdfMake.vfs['Roboto-Regular.ttf']);
        let fontName = 'helvetica';
        if (hasVfsRoboto) {
            try {
                doc.addFileToVFS('Roboto-Regular.ttf', window.pdfMake.vfs['Roboto-Regular.ttf']);
                doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
                if (window.pdfMake.vfs['Roboto-Medium.ttf']) {
                    doc.addFileToVFS('Roboto-Medium.ttf', window.pdfMake.vfs['Roboto-Medium.ttf']);
                    doc.addFont('Roboto-Medium.ttf', 'Roboto', 'bold');
                }
                fontName = 'Roboto';
            } catch (e) {
                fontName = 'helvetica';
            }
        }

        const now = new Date();
        const pad = n => String(n).padStart(2, '0');
        const generatedAt = `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

        const drawHeader = () => {
            doc.setFillColor(15, 23, 42);
            doc.rect(0, 0, pageWidth, 23, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFont(fontName, 'bold');
            doc.setFontSize(13.5);
            doc.text('VB APP - BEFORE & AFTER CLEANING REPORT', marginX, 11);
            doc.setFont(fontName, 'normal');
            doc.setFontSize(8.5);
            doc.setTextColor(148, 163, 184);
            doc.text(`SBC Coaching Depot  |  Generated: ${generatedAt}`, marginX, 17.5);
        };

        drawHeader();

        doc.autoTable({
            startY: 27,
            margin: { left: marginX, right: marginX },
            theme: 'grid',
            styles: { font: fontName, fontSize: 8.5, cellPadding: 2.5 },
            head: [['Date', 'Train No', 'Rake No', 'Total Rows']],
            body: [[
                cleanStr(dateVal),
                cleanStr(trainVal),
                cleanStr(rakeVal || '-'),
                String(rows.length)
            ]],
            headStyles: {
                font: fontName,
                fillColor: [13, 148, 136],
                textColor: 255,
                fontStyle: 'bold'
            },
            bodyStyles: {
                font: fontName,
                textColor: [15, 23, 42],
                fontStyle: 'bold'
            }
        });

        let curY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : 45) + 6;
        const gapX = 6;
        const boxW = (contentWidth - gapX) / 2;
        const imgBoxMaxH = 66;
        const cardHeaderH = 8;
        const boxTitleH = 7;

        const drawPhotoInBox = (slot, boxX, boxY, boxWidth, maxImgH, labelText, accentRgb, emptyText) => {
            doc.setFillColor(248, 250, 252);
            doc.setDrawColor(203, 213, 225);
            doc.roundedRect(boxX, boxY, boxWidth, boxTitleH + maxImgH + 4, 1.5, 1.5, 'FD');

            doc.setFillColor(accentRgb[0], accentRgb[1], accentRgb[2]);
            doc.rect(boxX, boxY, boxWidth, boxTitleH, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFont(fontName, 'bold');
            doc.setFontSize(8.5);
            doc.text(labelText, boxX + 3, boxY + 4.9);

            const innerX = boxX + 2;
            const innerY = boxY + boxTitleH + 2;
            const innerW = boxWidth - 4;
            const innerH = maxImgH;

            if (slot && slot.dataUrl) {
                let iw = slot.width || 4;
                let ih = slot.height || 3;
                if ((!slot.width || !slot.height)) {
                    try {
                        const props = doc.getImageProperties(slot.dataUrl);
                        if (props && props.width && props.height) {
                            iw = props.width;
                            ih = props.height;
                        }
                    } catch (e) { }
                }
                const ratio = (iw > 0 && ih > 0) ? (iw / ih) : (4 / 3);
                let drawW = innerW;
                let drawH = drawW / ratio;
                if (drawH > innerH) {
                    drawH = innerH;
                    drawW = drawH * ratio;
                }
                const offsetX = innerX + (innerW - drawW) / 2;
                const offsetY = innerY + (innerH - drawH) / 2;
                doc.addImage(slot.dataUrl, 'JPEG', offsetX, offsetY, drawW, drawH);
            } else {
                doc.setTextColor(100, 116, 139);
                doc.setFont(fontName, 'normal');
                doc.setFontSize(8.5);
                doc.text(emptyText, boxX + boxWidth / 2, innerY + innerH / 2, { align: 'center' });
            }
        };

        rows.forEach((r, idx) => {
            const totalCardH = cardHeaderH + boxTitleH + imgBoxMaxH + 9;
            if (curY + totalCardH > pageHeight - 14) {
                doc.addPage();
                drawHeader();
                curY = 28;
            }

            // Row header bar
            doc.setFillColor(30, 41, 59);
            doc.roundedRect(marginX, curY, contentWidth, cardHeaderH, 1.5, 1.5, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFont(fontName, 'bold');
            doc.setFontSize(9);
            const coachText = r.coachNo ? cleanStr(r.coachNo).toUpperCase() : 'Coach Not Selected';
            const remarksText = r.remarks ? `  |  ${cleanStr(r.remarks)}` : '';
            doc.text(`#${idx + 1}  |  Coach: ${coachText}${remarksText}`, marginX + 3.5, curY + 5.4);

            const boxesY = curY + cardHeaderH + 2.5;
            drawPhotoInBox(
                r.before,
                marginX,
                boxesY,
                boxW,
                imgBoxMaxH,
                'BEFORE CLEANING',
                [217, 119, 6],
                r.before && r.before.expired ? 'Expired (>3 days)' : 'No Before Photo'
            );
            drawPhotoInBox(
                r.after,
                marginX + boxW + gapX,
                boxesY,
                boxW,
                imgBoxMaxH,
                'AFTER CLEANING',
                [5, 150, 105],
                r.after && r.after.expired ? 'Expired (>3 days)' : 'Pending After Photo'
            );

            curY = boxesY + boxTitleH + imgBoxMaxH + 8;
        });

        const totalPages = doc.internal.getNumberOfPages();
        for (let p = 1; p <= totalPages; p++) {
            doc.setPage(p);
            doc.setFont(fontName, 'normal');
            doc.setFontSize(8);
            doc.setTextColor(100, 116, 139);
            doc.text('VB APP  |  SBC Coaching Depot', marginX, pageHeight - 7);
            doc.text(`Page ${p} of ${totalPages}`, pageWidth - marginX, pageHeight - 7, { align: 'right' });
        }

        const safeRake = rakeVal.replace(/[^a-zA-Z0-9_-]+/g, '-');
        const safeTrain = trainVal.replace(/[^a-zA-Z0-9_-]+/g, '-');
        const safeDate = dateVal.replace(/[^a-zA-Z0-9_-]+/g, '-');
        const fileName = `Before_After_${safeRake}_${safeTrain}_${safeDate}.pdf`;
        const pdfBlob = doc.output('blob');
        const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });

        generatedPdfState.blob = pdfBlob;
        generatedPdfState.file = pdfFile;
        generatedPdfState.fileName = fileName;
        generatedPdfState.summaryText =
            `VB APP - Before & After Cleaning Report\nDate: ${dateVal}\nTrain: ${trainVal}${rakeVal ? '  |  Rake: ' + rakeVal : ''}\nRows: ${rows.length}`;

        Swal.close();
        openGeneratedPdfPreview(fileName, pdfBlob);
    } catch (err) {
        Swal.close();
        Swal.fire({
            icon: 'error',
            title: 'PDF Generation Failed',
            text: err.message || 'Could not generate Before-After PDF.',
            background: 'var(--surface)',
            color: 'var(--text-main)'
        });
    } finally {
        if (btn) btn.disabled = false;
        if (btnText) btnText.textContent = '📄 Generate PDF (Share & Download)';
        if (spinner) spinner.classList.add('hidden');
    }
}
window.generateBeforeAfterPdf = generateBeforeAfterPdf;