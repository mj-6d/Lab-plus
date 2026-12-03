// 15. الإعدادات المتقدمة للتحاليل (Male/Female Range + القسم + نوع العينة + الحذف)
function getEffectiveRange(test, gender) {
    if (test.splitGender) {
        return gender === 'أنثى' ? (test.rangeFemale || test.range) : (test.rangeMale || test.range);
    }
    return test.range || '-';
}

function toggleGenderRangeInputs(prefix) {
    const isSplit = document.getElementById(`${prefix}-split-gender`).checked;
    document.getElementById(`${prefix}-single-box`).classList.toggle('hidden', isSplit);
    document.getElementById(`${prefix}-gender-box`).classList.toggle('hidden', !isSplit);
}

// تحديث تبويب التحاليل والأسعار في إدارة المختبر ليشمل الإعدادات المتقدمة
const advPrevSwitchTab = switchLabTab;
switchLabTab = function(tab) {
    advPrevSwitchTab(tab);
    if (tab === 'tests') {
        const body = document.getElementById('lab-hub-body');
        body.innerHTML = `
            <div class="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2.5 text-xs">
                <p class="font-extrabold text-teal-800">+ إضافة تحليل جديد بإعدادات متقدمة:</p>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input id="adv-t-name" type="text" placeholder="اسم التحليل (مثل: Ferritin) *" class="border border-slate-300 rounded-lg px-3 py-2 bg-white">
                    <input id="adv-t-code" type="text" placeholder="الرمز المختصر (مثل: FER) *" class="border border-slate-300 rounded-lg px-3 py-2 bg-white">
                    <input id="adv-t-price" type="number" placeholder="السعر (د.ع) *" class="border border-slate-300 rounded-lg px-3 py-2 bg-white">
                    <input id="adv-t-unit" type="text" placeholder="الوحدة (مثل: ng/mL)" class="border border-slate-300 rounded-lg px-3 py-2 bg-white">
                    <select id="adv-t-cat" class="border border-slate-300 rounded-lg px-2.5 py-2 bg-white">
                        <option value="كيمياء سريرية">القسم: كيمياء سريرية</option>
                        <option value="هرمونات">القسم: هرمونات</option>
                        <option value="أمراض دم">القسم: أمراض دم</option>
                        <option value="مناعة وفيروسات">القسم: مناعة وفيروسات</option>
                    </select>
                    <input id="adv-t-sample" type="text" placeholder="نوع الأنبوب (مثل: Gel Tube / EDTA)" class="border border-slate-300 rounded-lg px-3 py-2 bg-white">
                </div>

                <div class="bg-white p-2.5 rounded-lg border border-slate-200 space-y-2">
                    <label class="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                        <input id="adv-split-gender" type="checkbox" onchange="toggleGenderRangeInputs('adv')" class="accent-teal-600">
                        <span>تخصيص النسبة الطبيعية حسب الجنس (Male / Female)</span>
                    </label>
                    <div id="adv-single-box">
                        <input id="adv-t-range" type="text" placeholder="المعدل الطبيعي الموحد (Single Range)" class="w-full border border-slate-300 rounded-lg px-3 py-1.5">
                    </div>
                    <div id="adv-gender-box" class="hidden grid grid-cols-2 gap-2">
                        <input id="adv-t-male" type="text" placeholder="نسبة الذكور (Male)" class="border border-blue-300 rounded-lg px-2.5 py-1.5 bg-blue-50/40">
                        <input id="adv-t-female" type="text" placeholder="نسبة الإناث (Female)" class="border border-pink-300 rounded-lg px-2.5 py-1.5 bg-pink-50/40">
                    </div>
                </div>

                <button onclick="addAdvancedLabTest()" class="w-full bg-teal-600 text-white font-bold py-2.5 rounded-lg shadow">+ حفظ التحليل في القائمة</button>
            </div>

            <div class="space-y-2">
                ${labTests.map(t => `
                <div class="p-3 bg-white border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                        <p class="font-bold text-slate-800">${t.name} <span class="text-slate-400">(${t.code})</span></p>
                        <p class="text-[11px] text-slate-500">${t.category || 'عام'} | العينة: ${t.sample || '-'} | ${t.splitGender ? `M: ${t.rangeMale} / F: ${t.rangeFemale}` : `الطبيعي: ${t.range}`}</p>
                    </div>
                    <div class="flex items-center gap-1.5">
                        <input type="number" value="${t.price}" onchange="updateTestPrice(${t.id}, this.value)" class="w-20 border border-slate-300 rounded-lg px-2 py-1 text-center font-bold text-teal-700">
                        <button onclick="deleteLabTest(${t.id})" class="bg-red-50 text-red-600 font-bold px-2 py-1 rounded-lg">حذف</button>
                    </div>
                </div>`).join('')}
            </div>`;
    }
};
<script src="js/app.js?v=19" defer></script>
        lucide.createIcons();

const labTests = [
    { id: 1, code: 'CBC', name: 'صورة الدم الكاملة (CBC)', price: 10000, unit: '-', range: 'حسب العمر والجنس' },
    { id: 2, code: 'FBS', name: 'سكر الدم الصائم (Glucose)', price: 5000, unit: 'mg/dL', range: '70 - 110' },
    { id: 3, code: 'HBA1C', name: 'السكر التراكمي (HbA1c)', price: 15000, unit: '%', range: '4.0 - 5.6' },
    { id: 4, code: 'TSH', name: 'هرمون الغدة الدرقية (TSH)', price: 15000, unit: 'uIU/mL', range: '0.4 - 4.2' },
    { id: 5, code: 'FT4', name: 'هرمون الثايروكسين الحر (FT4)', price: 15000, unit: 'ng/dL', range: '0.8 - 1.8' },
    { id: 6, code: 'VITD', name: 'فيتامين د (Vitamin D3)', price: 25000, unit: 'ng/mL', range: '30 - 100' },
    { id: 7, code: 'FERR', name: 'مخزون الحديد (Ferritin)', price: 15000, unit: 'ng/mL', range: '20 - 250' },
    { id: 8, code: 'UREA', name: 'يوريا الدم (Blood Urea)', price: 5000, unit: 'mg/dL', range: '15 - 45' },
    { id: 9, code: 'CREAT', name: 'الكرياتينين (Creatinine)', price: 5000, unit: 'mg/dL', range: '0.6 - 1.2' },
    { id: 10, code: 'CHOL', name: 'الكوليسترول الكلي (Cholesterol)', price: 5000, unit: 'mg/dL', range: '< 200' }
];

let visits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
let selectedTests = [];

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('translate-x-full');
    document.getElementById('mobile-overlay').classList.toggle('hidden');
}

function toggleLabMenu() {
    document.getElementById('lab-submenu').classList.toggle('hidden');
    document.getElementById('lab-menu-arrow').classList.toggle('rotate-180');
}

function updateClock() {
    const now = new Date();
    const el = document.getElementById('live-time');
    if (el) el.textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}
setInterval(updateClock, 1000);
updateClock();
function updateDashboardStats() {
    const today = new Date().toISOString().split('T')[0];
    const todayVisits = visits.filter(v => v.date === today);
    const revenue = todayVisits.reduce((sum, v) => sum + v.finalTotal, 0);
    const pending = todayVisits.filter(v => v.status === 'Pending').length;
    const totalTests = todayVisits.reduce((sum, v) => sum + v.tests.length, 0);

    const cards = document.querySelectorAll('main .grid:last-child p.text-xl, main .grid:last-child p.lg\\:text-2xl');
    if (cards.length >= 4) {
        cards[0].innerHTML = `${revenue.toLocaleString()} <span class="text-xs font-normal">د.ع</span>`;
        cards[1].textContent = todayVisits.length;
        cards[2].textContent = pending;
        cards[3].textContent = totalTests;
    }
}

function injectModals() {
    if (document.getElementById('reg-modal')) return;
    const modalHTML = `
    <div id="reg-modal" class="fixed inset-0 bg-slate-900/60 z-50 hidden flex items-center justify-center p-3 overflow-y-auto">
        <div class="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto">
            <div class="bg-teal-700 text-white px-6 py-4 flex items-center justify-between">
                <h3 class="font-bold text-lg">تسجيل مريض جديد | Lab+</h3>
                <button onclick="closeModal('reg-modal')" class="text-white/80 hover:text-white text-xl font-bold">&times;</button>
            </div>
            <div class="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block text-xs font-bold text-slate-600 mb-1">اسم المريض الكامل *</label>
                        <input id="p-name" type="text" placeholder="الاسم الثلاثي" class="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-600 mb-1">رقم الهاتف (واتساب)</label>
                        <input id="p-phone" type="tel" placeholder="07XXXXXXXXX" class="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none">
                    </div>
                    <div class="flex gap-2">
                        <div class="flex-1">
                            <label class="block text-xs font-bold text-slate-600 mb-1">العمر *</label>
                            <input id="p-age" type="number" placeholder="30" class="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none">
                        </div>
                        <div class="w-24">
                            <label class="block text-xs font-bold text-slate-600 mb-1">الوحدة</label>
                            <select id="p-age-unit" class="w-full border border-slate-300 rounded-xl px-2 py-2 text-sm bg-white">
                                <option value="سنة">سنة</option>
                                <option value="شهر">شهر</option>
                                <option value="يوم">يوم</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-600 mb-1">الجنس *</label>
                        <select id="p-gender" class="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white">
                            <option value="ذكر">ذكر (Male)</option>
                            <option value="أنثى">أنثى (Female)</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label class="block text-xs font-bold text-slate-600 mb-1">اختر التحاليل المطلوبة:</label>
                    <input id="test-search" onkeyup="renderTestsList()" type="text" placeholder="ابحث باسم التحليل أو الرمز (مثل CBC, TSH)..." class="w-full bg-slate-100 rounded-xl px-3 py-2 text-sm mb-2 outline-none">
                    <div id="tests-list" class="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto p-1 border border-slate-100 rounded-xl"></div>
                </div>

                <div class="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <span class="text-xs text-slate-500">المجموع:</span>
                        <span id="total-price" class="font-extrabold text-lg text-teal-700 mr-1">0 د.ع</span>
                    </div>
                    <div class="flex items-center gap-2">
                        <label class="text-xs font-bold text-slate-600">الخصم:</label>
                        <input id="p-discount" onchange="calculateTotal()" type="number" value="0" class="w-24 border border-slate-300 rounded-lg px-2 py-1 text-sm text-center">
                    </div>
                </div>

                <button onclick="savePatientVisit()" class="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl shadow-md transition">
                    حفظ الزيارة وتوليد الباركود
                </button>
            </div>
        </div>
    </div>

    <div id="barcode-modal" class="fixed inset-0 bg-slate-900/60 z-50 hidden flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl w-full max-w-sm p-6 text-center shadow-2xl space-y-4">
            <div class="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto font-bold text-xl">✓</div>
            <h3 class="font-extrabold text-lg text-slate-800">تم تسجيل المريض بنجاح</h3>
            <div id="printable-label" class="border-2 border-dashed border-slate-300 rounded-xl p-4 bg-slate-50">
                <p class="font-extrabold text-sm text-teal-800">مختبر Lab+ للتحليلات المرضية</p>
                <p id="lbl-name" class="font-bold text-base text-slate-800 mt-1"></p>
                <p id="lbl-info" class="text-xs text-slate-500 mb-2"></p>
                <svg id="barcode-svg" class="mx-auto max-w-full"></svg>
                <p id="lbl-tests" class="text-[11px] font-bold text-slate-600 mt-2"></p>
            </div>
            <div class="flex gap-2">
                <button onclick="window.print()" class="flex-1 bg-blue-600 text-white font-bold py-2.5 rounded-xl text-sm">طباعة الملصق</button>
                <button onclick="closeModal('barcode-modal')" class="flex-1 bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-sm">إغلاق</button>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}
function renderTestsList() {
    const q = (document.getElementById('test-search')?.value || '').toLowerCase();
    const container = document.getElementById('tests-list');
    container.innerHTML = labTests
        .filter(t => t.name.toLowerCase().includes(q) || t.code.toLowerCase().includes(q))
        .map(t => {
            const checked = selectedTests.some(s => s.id === t.id);
            return `<label class="flex items-center justify-between p-2.5 rounded-lg border ${checked ? 'border-teal-500 bg-teal-50' : 'border-slate-200'} cursor-pointer text-xs">
                <div class="flex items-center gap-2">
                    <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleTest(${t.id})" class="accent-teal-600">
                    <span class="font-bold text-slate-700">${t.name}</span>
                </div>
                <span class="font-extrabold text-teal-700">${t.price.toLocaleString()}</span>
            </label>`;
        }).join('');
}

function toggleTest(id) {
    const test = labTests.find(t => t.id === id);
    const idx = selectedTests.findIndex(s => s.id === id);
    if (idx > -1) selectedTests.splice(idx, 1);
    else selectedTests.push(test);
    renderTestsList();
    calculateTotal();
}

function calculateTotal() {
    const sum = selectedTests.reduce((a, b) => a + b.price, 0);
    const discount = Number(document.getElementById('p-discount')?.value || 0);
    const final = Math.max(0, sum - discount);
    document.getElementById('total-price').textContent = final.toLocaleString() + ' د.ع';
    return final;
}

function savePatientVisit() {
    const name = document.getElementById('p-name').value.trim();
    const age = document.getElementById('p-age').value;
    if (!name || !age || selectedTests.length === 0) {
        alert('يرجى إدخال اسم المريض والعمر واختيار تحليل واحد على الأقل.');
        return;
    }
    const barcode = 'LP' + Math.floor(100000 + Math.random() * 900000);
    const visit = {
        id: Date.now(),
        barcode,
        name,
        phone: document.getElementById('p-phone').value,
        age: age + ' ' + document.getElementById('p-age-unit').value,
        gender: document.getElementById('p-gender').value,
        tests: [...selectedTests],
        finalTotal: calculateTotal(),
        status: 'Pending',
        date: new Date().toISOString().split('T')[0],
        results: {}
    };
    visits.unshift(visit);
    localStorage.setItem('labplus_visits', JSON.stringify(visits));
    closeModal('reg-modal');
    showBarcodeLabel(visit);
    updateDashboardStats();
}

function showBarcodeLabel(visit) {
    document.getElementById('lbl-name').textContent = visit.name;
    document.getElementById('lbl-info').textContent = `${visit.gender} | ${visit.age} | ${visit.date}`;
    document.getElementById('lbl-tests').textContent = visit.tests.map(t => t.code).join(' - ');
    if (window.JsBarcode) {
        JsBarcode("#barcode-svg", visit.barcode, { width: 2, height: 45, fontSize: 14 });
    }
    document.getElementById('barcode-modal').classList.remove('hidden');
}

function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
}

function openFeature(name) {
    injectModals();
    if (name === 'تسجيل مباشر' || name === 'تسجيل مريض' || name === 'توليد باركود') {
        selectedTests = [];
        document.getElementById('p-name').value = '';
        document.getElementById('p-phone').value = '';
        document.getElementById('p-age').value = '';
        document.getElementById('p-discount').value = '0';
        renderTestsList();
        calculateTotal();
        document.getElementById('reg-modal').classList.remove('hidden');
    } else {
        alert('قسم (' + name + ') جاهز للربط في الخطوة القادمة!');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    injectModals();
    updateDashboardStats();
});
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js');
}
// 1. رسم الأيقونات المحلية السريعة داخل الدوائر بدون إنترنت
function renderLocalIcons() {
    const iconSymbols = {
        'layout-grid': '⊞', 'user-plus': '👤+', 'flask-conical': '🧪',
        'microscope': '🔬', 'wallet': '💳', 'bar-chart-3': '📊',
        'sparkles': '✨', 'settings': '⚙️', 'menu': '☰', 'x': '✕',
        'search': '🔍', 'calendar': '📅', 'bell': '🔔',
        'plus-circle': '➕', 'test-tube-2': '🧪', 'barcode': '║▌',
        'calendar-clock': '🕒', 'brain-circuit': '🧠', 'message-circle': '💬',
        'timer': '⏱️', 'volume-2': '🔊', 'pipette': '💉',
        'stethoscope': '🩺', 'calculator': '🧮', 'banknote': '💵',
        'users': '👥', 'clock': '⏳', 'activity': '📈', 'chevron-down': '▾'
    };
    document.querySelectorAll('[data-lucide]').forEach(el => {
        const name = el.getAttribute('data-lucide');
        if (iconSymbols[name]) {
            el.outerHTML = `<span style="font-style:normal;font-size:1.15rem;line-height:1;">${iconSymbols[name]}</span>`;
        }
    });
}
renderLocalIcons();

// 2. إنشاء نافذة إدخال النتائج والتقرير الطبي
function injectResultsModal() {
    if (document.getElementById('results-modal')) return;
    const html = `
    <div id="results-modal" class="fixed inset-0 bg-slate-900/60 z-50 hidden flex items-center justify-center p-3 overflow-y-auto">
        <div class="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto">
            <div style="background:#eb7c1e" class="text-white px-6 py-4 flex items-center justify-between">
                <h3 class="font-bold text-lg">إدخال النتائج وإصدار التقرير | Lab+</h3>
                <button onclick="closeModal('results-modal')" class="text-white text-xl font-bold">&times;</button>
            </div>
            <div class="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
                <div>
                    <label class="block text-xs font-bold text-slate-600 mb-1">اختر زيارة المريض:</label>
                    <select id="res-visit-select" onchange="loadVisitTestsForResults()" class="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"></select>
                </div>
                <div id="res-inputs-container" class="space-y-3"></div>
                <div class="flex gap-2 pt-2">
                    <button onclick="saveAndPrintReport()" class="flex-1 bg-teal-600 text-white font-bold py-3 rounded-xl shadow-md">حفظ وعرض التقرير للطباعة</button>
                    <button onclick="sendReportWhatsApp()" class="bg-[#229a53] text-white font-bold px-4 py-3 rounded-xl">واتساب</button>
                </div>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
}
let currentResultVisit = null;

function openResultsScreen() {
    injectResultsModal();
    const sel = document.getElementById('res-visit-select');
    if (visits.length === 0) {
        alert('لا توجد زيارات مسجلة حالياً. يرجى تسجيل مريض أولاً.');
        return;
    }
    sel.innerHTML = visits.map(v => `<option value="${v.id}">${v.barcode} - ${v.name} (${v.status === 'Completed' ? 'مكتمل ✓' : 'قيد الانتظار'})</option>`).join('');
    loadVisitTestsForResults();
    document.getElementById('results-modal').classList.remove('hidden');
}

function loadVisitTestsForResults() {
    const id = Number(document.getElementById('res-visit-select').value);
    currentResultVisit = visits.find(v => v.id === id);
    const box = document.getElementById('res-inputs-container');
    if (!currentResultVisit) return;
    box.innerHTML = currentResultVisit.tests.map(t => {
        const val = currentResultVisit.results?.[t.code] || '';
        return `<div class="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
                <p class="font-bold text-sm text-slate-800">${t.name}</p>
                <p class="text-xs text-slate-500">القيمة الطبيعية: ${t.range} (${t.unit})</p>
            </div>
            <input id="res-val-${t.code}" type="text" value="${val}" placeholder="أدخل النتيجة..." class="border border-slate-300 rounded-lg px-3 py-1.5 text-sm w-36 text-center font-bold">
        </div>`;
    }).join('');
}

function saveAndPrintReport() {
    if (!currentResultVisit) return;
    currentResultVisit.results = currentResultVisit.results || {};
    currentResultVisit.tests.forEach(t => {
        const input = document.getElementById(`res-val-${t.code}`);
        if (input) currentResultVisit.results[t.code] = input.value.trim();
    });
    currentResultVisit.status = 'Completed';
    localStorage.setItem('labplus_visits', JSON.stringify(visits));
    updateDashboardStats();
    closeModal('results-modal');

    const rows = currentResultVisit.tests.map(t => `
        <tr style="border-bottom:1px solid #e2e8f0;">
            <td style="padding:8px;font-weight:bold;">${t.name}</td>
            <td style="padding:8px;text-align:center;font-weight:800;color:#0f766e;">${currentResultVisit.results[t.code] || '-'}</td>
            <td style="padding:8px;text-align:center;">${t.unit}</td>
            <td style="padding:8px;text-align:center;">${t.range}</td>
        </tr>`).join('');

    const reportWin = window.open('', '_blank');
    reportWin.document.write(`
        <html lang="ar" dir="rtl"><head><title>تقرير تحليل - ${currentResultVisit.name}</title></head>
        <body style="font-family:Tahoma,sans-serif;padding:20px;direction:rtl;">
            <div style="border-bottom:3px solid #0f766e;padding-bottom:10px;margin-bottom:15px;display:flex;justify-content:space-between;">
                <div><h2 style="margin:0;color:#0f766e;">مختبر البتول للتحليلات المرضية والهرمونات | Lab+</h2><p style="margin:4px 0;font-size:12px;">تقرير نتائج الفحوصات المختبرية</p></div>
                <div style="text-align:left;font-size:12px;"><strong>الرمز:</strong> ${currentResultVisit.barcode}<br><strong>التاريخ:</strong> ${currentResultVisit.date}</div>
            </div>
            <div style="background:#f8fafc;padding:10px;border-radius:8px;margin-bottom:15px;font-size:13px;">
                <strong>اسم المريض:</strong> ${currentResultVisit.name} &nbsp;|&nbsp; <strong>العمر:</strong> ${currentResultVisit.age} &nbsp;|&nbsp; <strong>الجنس:</strong> ${currentResultVisit.gender}
            </div>
            <table style="width:100%;border-collapse:collapse;font-size:13px;text-align:right;">
                <thead><tr style="background:#0f766e;color:#fff;"><th style="padding:8px;">الفحص (Test)</th><th style="padding:8px;text-align:center;">النتيجة (Result)</th><th style="padding:8px;text-align:center;">الوحدة</th><th style="padding:8px;text-align:center;">المعدل الطبيعي</th></tr></thead>
                <tbody>${rows}</tbody>
            </table>
            <script>window.print();</script>
        </body></html>`);
    reportWin.document.close();
}

function sendReportWhatsApp() {
    if (!currentResultVisit) return;
    let msg = `*مختبر البتول للتحليلات المرضية والهرمونات (Lab+)*%0Aالمريض: ${currentResultVisit.name}%0Aالنتائج:%0A`;
    currentResultVisit.tests.forEach(t => {
        const val = document.getElementById(`res-val-${t.code}`)?.value || '-';
        msg += `- ${t.name}: *${val}* (${t.unit})%0A`;
    });
    const phone = (currentResultVisit.phone || '').replace(/^0/, '964');
    window.open(`https://wa.me{phone}?text=${msg}`, '_blank');
}

// ربط أزرار إدخال النتائج والواتساب بالدوال الجديدة
const originalOpenFeature = openFeature;
openFeature = function(name) {
    if (name === 'إدخال النتائج' || name === 'النتائج' || name === 'واتس اب') {
        openResultsScreen();
    } else {
        originalOpenFeature(name);
    }
};
// 3. نظام إدارة المخزون والكواشف المتكامل
let inventory = JSON.parse(localStorage.getItem('labplus_inventory') || JSON.stringify([
    { id: 1, name: 'كاشف صورة الدم (CBC Diluent/Lyse)', testCode: 'CBC', lot: 'LOT-2026A', expiry: '2027-05-01', qty: 45, min: 10 },
    { id: 2, name: 'كاشف هرمون الغدة (TSH Kit)', testCode: 'TSH', lot: 'TSH-884', expiry: '2027-02-15', qty: 8, min: 10 },
    { id: 3, name: 'كاشف السكر (Glucose Reagent)', testCode: 'FBS', lot: 'GLU-102', expiry: '2027-08-20', qty: 120, min: 20 }
]));

function injectInventoryModal() {
    if (document.getElementById('inv-modal')) return;
    const html = `
    <div id="inv-modal" class="fixed inset-0 bg-slate-900/60 z-50 hidden flex items-center justify-center p-3 overflow-y-auto">
        <div class="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto">
            <div style="background:#16589e" class="text-white px-6 py-4 flex items-center justify-between">
                <h3 class="font-bold text-lg">إدارة المخزون والكواشف | Lab+</h3>
                <button onclick="closeModal('inv-modal')" class="text-white text-xl font-bold">&times;</button>
            </div>
            <div class="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <input id="inv-name" type="text" placeholder="اسم الكاشف أو المادة *" class="border border-slate-300 rounded-lg px-3 py-2 text-xs">
                    <input id="inv-code" type="text" placeholder="رمز التحليل للخصم التلقائي (مثل TSH)" class="border border-slate-300 rounded-lg px-3 py-2 text-xs">
                    <input id="inv-lot" type="text" placeholder="رقم التشغيلة (Lot Number)" class="border border-slate-300 rounded-lg px-3 py-2 text-xs">
                    <input id="inv-exp" type="date" class="border border-slate-300 rounded-lg px-3 py-2 text-xs">
                    <input id="inv-qty" type="number" placeholder="الكمية (عدد الاختبارات) *" class="border border-slate-300 rounded-lg px-3 py-2 text-xs">
                    <button onclick="addInventoryItem()" class="bg-teal-600 text-white font-bold py-2 rounded-lg text-xs">+ إضافة للمخزون</button>
                </div>
                <div id="inv-list" class="space-y-2"></div>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
}
function openInventoryScreen() {
    injectInventoryModal();
    renderInventoryList();
    document.getElementById('inv-modal').classList.remove('hidden');
}

function renderInventoryList() {
    const box = document.getElementById('inv-list');
    if (!box) return;
    box.innerHTML = inventory.map(item => {
        const isLow = item.qty <= item.min;
        return `<div class="p-3 rounded-xl border ${isLow ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-white'} flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
                <p class="font-bold text-slate-800 text-sm">${item.name} ${isLow ? '<span style="color:#dc2626;font-size:11px;">(⚠️ رصيد منخفض)</span>' : ''}</p>
                <p class="text-slate-500 mt-0.5">التشغيلة: <strong>${item.lot || '-'}</strong> | الصلاحية: <strong>${item.expiry || '-'}</strong> | التحليل: <strong>${item.testCode || 'عام'}</strong></p>
            </div>
            <div class="flex items-center gap-2">
                <span class="font-extrabold text-sm ${isLow ? 'text-red-600' : 'text-teal-700'}">${item.qty} اختبار</span>
                <button onclick="adjustStock(${item.id}, -1)" class="bg-slate-200 px-2 py-1 rounded font-bold">-1</button>
                <button onclick="adjustStock(${item.id}, 10)" class="bg-teal-100 text-teal-800 px-2 py-1 rounded font-bold">+10</button>
            </div>
        </div>`;
    }).join('');
}

function addInventoryItem() {
    const name = document.getElementById('inv-name').value.trim();
    const qty = Number(document.getElementById('inv-qty').value);
    if (!name || !qty) { alert('يرجى إدخال اسم الكاشف والكمية.'); return; }
    inventory.unshift({
        id: Date.now(),
        name,
        testCode: document.getElementById('inv-code').value.trim().toUpperCase(),
        lot: document.getElementById('inv-lot').value.trim(),
        expiry: document.getElementById('inv-exp').value,
        qty,
        min: 10
    });
    localStorage.setItem('labplus_inventory', JSON.stringify(inventory));
    document.getElementById('inv-name').value = '';
    document.getElementById('inv-qty').value = '';
    renderInventoryList();
}

function adjustStock(id, delta) {
    const item = inventory.find(i => i.id === id);
    if (item) {
        item.qty = Math.max(0, item.qty + delta);
        localStorage.setItem('labplus_inventory', JSON.stringify(inventory));
        renderInventoryList();
    }
}

// ربط الخصم التلقائي عند حفظ نتائج التحاليل وفتح شاشة المخزون
const prevSaveReport = saveAndPrintReport;
saveAndPrintReport = function() {
    if (currentResultVisit) {
        currentResultVisit.tests.forEach(t => {
            const invItem = inventory.find(i => i.testCode === t.code);
            if (invItem && invItem.qty > 0) invItem.qty -= 1;
        });
        localStorage.setItem('labplus_inventory', JSON.stringify(inventory));
    }
    prevSaveReport();
};

const prevOpenFeature = openFeature;
openFeature = function(name) {
    if (name.includes('المخزون') || name.includes('المختبر')) {
        openInventoryScreen();
    } else {
        prevOpenFeature(name);
    }
};
// 4. نظام الإدارة المالية والمصاريف وحسابات الأطباء
let expenses = JSON.parse(localStorage.getItem('labplus_expenses') || '[]');
let doctors = JSON.parse(localStorage.getItem('labplus_doctors') || JSON.stringify([
    { id: 1, name: 'د. أحمد محمد', specialty: 'باطنية وقلبية', percent: 15, patientsCount: 0 }
]));

function injectFinanceModal() {
    if (document.getElementById('finance-modal')) return;
    const html = `
    <div id="finance-modal" class="fixed inset-0 bg-slate-900/60 z-50 hidden flex items-center justify-center p-3 overflow-y-auto">
        <div class="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto">
            <div style="background:#6b42c6" class="text-white px-6 py-4 flex items-center justify-between">
                <h3 class="font-bold text-lg">الإدارة المالية والمصاريف | Lab+</h3>
                <button onclick="closeModal('finance-modal')" class="text-white text-xl font-bold">&times;</button>
            </div>
            <div class="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
                <div class="grid grid-cols-3 gap-2 text-center">
                    <div class="bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                        <p class="text-[11px] text-slate-500 font-bold">إيرادات اليوم</p>
                        <p id="fin-rev" class="font-extrabold text-sm text-emerald-700 mt-1">0 د.ع</p>
                    </div>
                    <div class="bg-red-50 p-3 rounded-xl border border-red-200">
                        <p class="text-[11px] text-slate-500 font-bold">مصاريف اليوم</p>
                        <p id="fin-exp" class="font-extrabold text-sm text-red-600 mt-1">0 د.ع</p>
                    </div>
                    <div class="bg-blue-50 p-3 rounded-xl border border-blue-200">
                        <p class="text-[11px] text-slate-500 font-bold">صافي الربح</p>
                        <p id="fin-net" class="font-extrabold text-sm text-blue-700 mt-1">0 د.ع</p>
                    </div>
                </div>

                <div class="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                    <p class="text-xs font-bold text-slate-700">تسجيل مصروف جديد:</p>
                    <div class="flex flex-wrap gap-2">
                        <input id="exp-title" type="text" placeholder="بيان المصروف (مثل: شراء كواشف، كهرباء)..." class="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-xs">
                        <input id="exp-amount" type="number" placeholder="المبلغ (د.ع)" class="w-32 border border-slate-300 rounded-lg px-3 py-2 text-xs">
                        <button onclick="addExpense()" class="bg-[#6b42c6] text-white font-bold px-4 py-2 rounded-lg text-xs">+ إضافة</button>
                    </div>
                </div>

                <div id="exp-list" class="space-y-2 max-h-48 overflow-y-auto"></div>
            </div>
        </div>
    </div>

    <div id="doctors-modal" class="fixed inset-0 bg-slate-900/60 z-50 hidden flex items-center justify-center p-3 overflow-y-auto">
        <div class="bg-white rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden my-auto">
            <div style="background:#86c1e8" class="text-slate-900 px-6 py-4 flex items-center justify-between">
                <h3 class="font-bold text-lg">حسابات الأطباء المحيلين | Lab+</h3>
                <button onclick="closeModal('doctors-modal')" class="text-slate-800 text-xl font-bold">&times;</button>
            </div>
            <div class="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <input id="doc-name" type="text" placeholder="اسم الطبيب *" class="border border-slate-300 rounded-lg px-3 py-2 text-xs">
                    <input id="doc-spec" type="text" placeholder="التخصص" class="border border-slate-300 rounded-lg px-3 py-2 text-xs">
                    <div class="flex gap-1">
                        <input id="doc-pct" type="number" placeholder="النسبة %" class="w-20 border border-slate-300 rounded-lg px-2 py-2 text-xs">
                        <button onclick="addDoctor()" class="flex-1 bg-teal-600 text-white font-bold rounded-lg text-xs">+ حفظ</button>
                    </div>
                </div>
                <div id="doc-list" class="space-y-2"></div>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
}
function openFinanceScreen() {
    injectFinanceModal();
    renderFinanceData();
    document.getElementById('finance-modal').classList.remove('hidden');
}

function renderFinanceData() {
    const today = new Date().toISOString().split('T')[0];
    const rev = visits.filter(v => v.date === today).reduce((s, v) => s + v.finalTotal, 0);
    const exp = expenses.filter(e => e.date === today).reduce((s, e) => s + e.amount, 0);
    const net = rev - exp;

    document.getElementById('fin-rev').textContent = rev.toLocaleString() + ' د.ع';
    document.getElementById('fin-exp').textContent = exp.toLocaleString() + ' د.ع';
    document.getElementById('fin-net').textContent = net.toLocaleString() + ' د.ع';

    document.getElementById('exp-list').innerHTML = expenses.length === 0
        ? '<p class="text-center text-xs text-slate-400 py-3">لا توجد مصاريف مسجلة حتى الآن.</p>'
        : expenses.map(e => `<div class="p-2.5 bg-white border border-slate-200 rounded-xl flex justify-between items-center text-xs">
            <div><p class="font-bold text-slate-800">${e.title}</p><p class="text-slate-400 text-[10px]">${e.date}</p></div>
            <span class="font-extrabold text-red-600">-${e.amount.toLocaleString()} د.ع</span>
        </div>`).join('');
}

function addExpense() {
    const title = document.getElementById('exp-title').value.trim();
    const amount = Number(document.getElementById('exp-amount').value);
    if (!title || !amount) { alert('يرجى إدخال بيان المصروف والمبلغ.'); return; }
    expenses.unshift({ id: Date.now(), title, amount, date: new Date().toISOString().split('T')[0] });
    localStorage.setItem('labplus_expenses', JSON.stringify(expenses));
    document.getElementById('exp-title').value = '';
    document.getElementById('exp-amount').value = '';
    renderFinanceData();
}

function openDoctorsScreen() {
    injectFinanceModal();
    renderDoctorsList();
    document.getElementById('doctors-modal').classList.remove('hidden');
}

function renderDoctorsList() {
    document.getElementById('doc-list').innerHTML = doctors.map(d => `
        <div class="p-3 bg-white border border-slate-200 rounded-xl flex justify-between items-center text-xs">
            <div>
                <p class="font-bold text-slate-800 text-sm">${d.name}</p>
                <p class="text-slate-500">${d.specialty || 'عام'} | نسبة التحويل: <strong>${d.percent}%</strong></p>
            </div>
            <span class="bg-blue-50 text-blue-700 font-bold px-2.5 py-1 rounded-lg">حساب نشط</span>
        </div>`).join('');
}

function addDoctor() {
    const name = document.getElementById('doc-name').value.trim();
    if (!name) { alert('يرجى إدخال اسم الطبيب.'); return; }
    doctors.unshift({
        id: Date.now(),
        name,
        specialty: document.getElementById('doc-spec').value.trim(),
        percent: Number(document.getElementById('doc-pct').value || 0)
    });
    localStorage.setItem('labplus_doctors', JSON.stringify(doctors));
    document.getElementById('doc-name').value = '';
    document.getElementById('doc-spec').value = '';
    document.getElementById('doc-pct').value = '';
    renderDoctorsList();
}

const finPrevOpenFeature = openFeature;
openFeature = function(name) {
    if (name.includes('المصاريف') || name.includes('المالية')) {
        openFinanceScreen();
    } else if (name.includes('الأطباء')) {
        openDoctorsScreen();
    } else {
        finPrevOpenFeature(name);
    }
};
// 5. تطوير إدارة المختبر (التحاليل والأسعار + القيم المرجعية + المخزون)
const savedTests = localStorage.getItem('labplus_tests');
if (savedTests) {
    labTests.length = 0;
    labTests.push(...JSON.parse(savedTests));
}

function openLabManagementHub(defaultTab = 'tests') {
    let modal = document.getElementById('lab-hub-modal');
    if (!modal) {
        const html = `
        <div id="lab-hub-modal" class="fixed inset-0 bg-slate-900/60 z-50 hidden flex items-center justify-center p-3 overflow-y-auto">
            <div class="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto">
                <div style="background:#16589e" class="text-white px-6 py-4 flex items-center justify-between">
                    <h3 class="font-bold text-lg">إدارة المختبر الشاملة | Lab+</h3>
                    <button onclick="closeModal('lab-hub-modal')" class="text-white text-xl font-bold">&times;</button>
                </div>
                <div class="flex border-b border-slate-200 bg-slate-50 text-xs font-bold">
                    <button id="tab-btn-tests" onclick="switchLabTab('tests')" class="flex-1 py-3 text-center border-b-2 border-blue-600 text-blue-600">1. التحاليل والأسعار</button>
                    <button id="tab-btn-ranges" onclick="switchLabTab('ranges')" class="flex-1 py-3 text-center text-slate-500">2. القيم المرجعية</button>
                    <button id="tab-btn-inv" onclick="switchLabTab('inv')" class="flex-1 py-3 text-center text-slate-500">3. المخزون والكواشف</button>
                </div>
                <div id="lab-hub-body" class="p-5 max-h-[75vh] overflow-y-auto space-y-4"></div>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', html);
        modal = document.getElementById('lab-hub-modal');
    }
    modal.classList.remove('hidden');
    switchLabTab(defaultTab);
}
function switchLabTab(tab) {
    ['tests', 'ranges', 'inv'].forEach(t => {
        const btn = document.getElementById(`tab-btn-${t}`);
        if (btn) {
            btn.className = t === tab
                ? 'flex-1 py-3 text-center border-b-2 border-blue-600 text-blue-600 bg-white'
                : 'flex-1 py-3 text-center text-slate-500';
        }
    });

    const body = document.getElementById('lab-hub-body');
    if (tab === 'tests') {
        body.innerHTML = `
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <input id="new-t-name" type="text" placeholder="اسم التحليل (مثل: Prolactin) *" class="border border-slate-300 rounded-lg px-3 py-2 text-xs">
                <input id="new-t-code" type="text" placeholder="الرمز المختصر (مثل: PRL) *" class="border border-slate-300 rounded-lg px-3 py-2 text-xs">
                <input id="new-t-price" type="number" placeholder="السعر (د.ع) *" class="border border-slate-300 rounded-lg px-3 py-2 text-xs">
                <input id="new-t-unit" type="text" placeholder="الوحدة (مثل: ng/mL)" class="border border-slate-300 rounded-lg px-3 py-2 text-xs">
                <input id="new-t-range" type="text" placeholder="المعدل الطبيعي (مثل: 4.0 - 23.0)" class="border border-slate-300 rounded-lg px-3 py-2 text-xs sm:col-span-2">
                <button onclick="addNewLabTest()" class="bg-teal-600 text-white font-bold py-2 rounded-lg text-xs sm:col-span-2">+ إضافة التحليل للقائمة</button>
            </div>
            <div class="space-y-2">
                ${labTests.map(t => `
                <div class="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between gap-2 text-xs">
                    <div>
                        <p class="font-bold text-slate-800">${t.name} <span class="text-slate-400">(${t.code})</span></p>
                        <p class="text-slate-500">الوحدة: ${t.unit || '-'}</p>
                    </div>
                    <div class="flex items-center gap-1.5">
                        <input type="number" value="${t.price}" onchange="updateTestPrice(${t.id}, this.value)" class="w-24 border border-slate-300 rounded-lg px-2 py-1 text-center font-bold text-teal-700">
                        <span class="text-slate-400">د.ع</span>
                    </div>
                </div>`).join('')}
            </div>`;
    } else if (tab === 'ranges') {
        body.innerHTML = `
            <p class="text-xs text-slate-500">عدّل القيم الطبيعية (Reference Ranges) لأي تحليل وسيتم حفظها تلقائياً في التقارير:</p>
            <div class="space-y-2">
                ${labTests.map(t => `
                <div class="p-3 bg-white border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span class="font-bold text-slate-800">${t.name} (${t.code})</span>
                    <input type="text" value="${t.range}" onchange="updateTestRange(${t.id}, this.value)" class="w-44 border border-slate-300 rounded-lg px-2.5 py-1.5 text-center font-semibold text-blue-700">
                </div>`).join('')}
            </div>`;
    } else if (tab === 'inv') {
        body.innerHTML = `
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <input id="inv-name" type="text" placeholder="اسم الكاشف أو المادة *" class="border border-slate-300 rounded-lg px-3 py-2 text-xs">
                <input id="inv-code" type="text" placeholder="رمز التحليل للخصم التلقائي (مثل TSH)" class="border border-slate-300 rounded-lg px-3 py-2 text-xs">
                <input id="inv-lot" type="text" placeholder="رقم التشغيلة (Lot Number)" class="border border-slate-300 rounded-lg px-3 py-2 text-xs">
                <input id="inv-exp" type="date" class="border border-slate-300 rounded-lg px-3 py-2 text-xs">
                <input id="inv-qty" type="number" placeholder="الكمية (عدد الاختبارات) *" class="border border-slate-300 rounded-lg px-3 py-2 text-xs">
                <button onclick="addInventoryItem(); switchLabTab('inv');" class="bg-teal-600 text-white font-bold py-2 rounded-lg text-xs">+ إضافة للمخزون</button>
            </div>
            <div id="inv-list" class="space-y-2"></div>`;
        renderInventoryList();
    }
}

function addNewLabTest() {
    const name = document.getElementById('new-t-name').value.trim();
    const code = document.getElementById('new-t-code').value.trim().toUpperCase();
    const price = Number(document.getElementById('new-t-price').value);
    if (!name || !code || !price) { alert('يرجى إدخال اسم التحليل والرمز والسعر.'); return; }
    labTests.unshift({
        id: Date.now(),
        code,
        name,
        price,
        unit: document.getElementById('new-t-unit').value.trim() || '-',
        range: document.getElementById('new-t-range').value.trim() || '-'
    });
    localStorage.setItem('labplus_tests', JSON.stringify(labTests));
    switchLabTab('tests');
}

function updateTestPrice(id, val) {
    const t = labTests.find(x => x.id === id);
    if (t) { t.price = Number(val); localStorage.setItem('labplus_tests', JSON.stringify(labTests)); }
}

function updateTestRange(id, val) {
    const t = labTests.find(x => x.id === id);
    if (t) { t.range = val.trim(); localStorage.setItem('labplus_tests', JSON.stringify(labTests)); }
}

const hubPrevOpenFeature = openFeature;
openFeature = function(name) {
    if (name.includes('التحاليل')) openLabManagementHub('tests');
    else if (name.includes('القيم')) openLabManagementHub('ranges');
    else if (name.includes('المخزون') || name.includes('المختبر')) openLabManagementHub('inv');
    else hubPrevOpenFeature(name);
};
function openPriceEditor() {
    let modal = document.getElementById('price-modal');
    if (!modal) {
        const html = `
        <div id="price-modal" class="fixed inset-0 bg-slate-900/60 z-50 hidden flex items-center justify-center p-3 overflow-y-auto">
            <div class="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden my-auto">
                <div style="background:#16589e" class="text-white px-6 py-4 flex items-center justify-between">
                    <h3 class="font-bold text-lg">تعديل أسعار التحاليل | Lab+</h3>
                    <button onclick="closeModal('price-modal')" class="text-white text-xl font-bold">&times;</button>
                </div>
                <div id="price-editor-list" class="p-5 max-h-[75vh] overflow-y-auto space-y-2"></div>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', html);
        modal = document.getElementById('price-modal');
    }
    
    document.getElementById('price-editor-list').innerHTML = labTests.map(t => `
        <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2 text-xs">
            <span class="font-bold text-slate-800">${t.name} (${t.code})</span>
            <div class="flex items-center gap-1.5">
                <input type="number" value="${t.price}" onchange="saveNewPrice(${t.id}, this.value)" class="w-24 border border-slate-300 rounded-lg px-2 py-1 text-center font-bold text-teal-700 bg-white">
                <span class="text-slate-500">د.ع</span>
            </div>
        </div>`).join('');
        
    modal.classList.remove('hidden');
}

function saveNewPrice(id, newPrice) {
    const test = labTests.find(t => t.id === id);
    if (test) {
        test.price = Number(newPrice);
        localStorage.setItem('labplus_tests', JSON.stringify(labTests));
    }
}
const pricePrevOpen = openFeature;
openFeature = function(name) {
    if (name === 'التحاليل والباقات') openPriceEditor();
    else pricePrevOpen(name);
};
function announcePatient() {
    const name = document.getElementById('call-patient-name').value.trim();
    if (!name) return;
    const text = `${name}، يُرجى الحضور لاستلام النتيجة`;
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'ar-SA';
        utter.rate = 0.9;
        window.speechSynthesis.speak(utter);
    }
    alert(`🔊 نداء صوتي:\n${text}`);
}
// 8. نظام المناداة اليدوية للمرضى المكتملة نتائجهم بأقرب صوت بشري
function playHospitalChime(callback) {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        const notes = [659.25, 523.25];
        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.45);
            gain.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.45);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.45 + 0.8);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(ctx.currentTime + i * 0.45);
            osc.stop(ctx.currentTime + i * 0.45 + 0.8);
        });
        setTimeout(callback, 950);
    } catch (e) {
        callback();
    }
}

function speakNaturalArabic(patientName) {
    if (!patientName) return;
    playHospitalChime(() => {
        const text = `${patientName} ،، يُرجى الحُضورُ لاستلامِ النَّتيجة`;
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(text);
            const voices = window.speechSynthesis.getVoices();
            const humanVoice = voices.find(v => v.lang.includes('ar') && (v.name.includes('Natural') || v.name.includes('Online')))
                            || voices.find(v => v.lang.includes('ar') && v.name.includes('Google'))
                            || voices.find(v => v.lang.includes('ar'));
            if (humanVoice) utter.voice = humanVoice;
            utter.lang = 'ar-SA';
            utter.rate = 0.88;
            utter.pitch = 1.02;
            window.speechSynthesis.speak(utter);
        }
    });
}


if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}
function openManualVoiceCallScreen() {
    injectToolsModals();
    const completedVisits = visits.filter(v => v.status === 'Completed');
    const modalBody = document.querySelector('#voice-modal .p-5');
    
    modalBody.innerHTML = `
        <p class="text-xs font-bold text-slate-600">المرضى المكتملة نتائجهم (اضغط على زر المناداة وقتما تشاء):</p>
        <div class="space-y-2 max-h-60 overflow-y-auto">
            ${completedVisits.length === 0
                ? '<p class="text-center text-xs text-slate-400 py-4 bg-slate-50 rounded-xl">لا توجد نتائج مكتملة حالياً. أكمل نتيجة مريض أولاً ليظهر هنا.</p>'
                : completedVisits.map(v => `
                <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
                    <div>
                        <p class="font-bold text-sm text-slate-800">${v.name}</p>
                        <p class="text-[11px] text-slate-500">الباركود: ${v.barcode} | ${v.tests.map(t => t.code).join(', ')}</p>
                    </div>
                    <button onclick="speakNaturalArabic('${v.name}')" class="bg-orange-600 hover:bg-orange-700 text-white font-bold px-3.5 py-2 rounded-xl text-xs shadow flex items-center gap-1.5 shrink-0">
                        <span>🔊</span><span>مناداة</span>
                    </button>
                </div>`).join('')
            }
        </div>
        <div class="pt-2 border-t border-slate-100 flex gap-2">
            <input id="manual-call-input" type="text" placeholder="أو اكتب اسماً يدوياً للمناداة..." class="flex-1 border border-slate-300 rounded-xl px-3 py-2 text-xs">
            <button onclick="speakNaturalArabic(document.getElementById('manual-call-input').value.trim())" class="bg-teal-600 text-white font-bold px-4 py-2 rounded-xl text-xs">نطق</button>
        </div>
    `;
    document.getElementById('voice-modal').classList.remove('hidden');
}

const manualVoicePrevOpen = openFeature;
openFeature = function(name) {
    if (name.includes('النداء')) {
        openManualVoiceCallScreen();
    } else {
        manualVoicePrevOpen(name);
    }
};
// إصلاح مباشر لزر النداء الصوتي
function forceOpenVoiceCall() {
    let modal = document.getElementById('voice-modal');
    if (!modal) {
        const html = `
        <div id="voice-modal" class="fixed inset-0 bg-slate-900/60 z-50 hidden flex items-center justify-center p-3">
            <div class="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
                <div style="background:#f7be7c" class="text-slate-900 px-6 py-4 flex items-center justify-between">
                    <h3 class="font-bold text-lg">النداء الصوتي للمرضى | Lab+</h3>
                    <button onclick="document.getElementById('voice-modal').classList.add('hidden')" class="text-slate-800 text-xl font-bold">&times;</button>
                </div>
                <div id="voice-modal-body" class="p-5 space-y-3"></div>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', html);
        modal = document.getElementById('voice-modal');
    }

    const completedVisits = (typeof visits !== 'undefined' ? visits : []).filter(v => v.status === 'Completed');
    const body = modal.querySelector('#voice-modal-body') || modal.querySelector('.p-5');

    body.innerHTML = `
        <p class="text-xs font-bold text-slate-600">المرضى المكتملة نتائجهم:</p>
        <div class="space-y-2 max-h-60 overflow-y-auto">
            ${completedVisits.length === 0
                ? '<p class="text-center text-xs text-slate-400 py-4 bg-slate-50 rounded-xl">لا توجد نتائج مكتملة حالياً. أدخل نتيجة مريض واحفظها أولاً.</p>'
                : completedVisits.map(v => `
                <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
                    <div>
                        <p class="font-bold text-sm text-slate-800">${v.name}</p>
                        <p class="text-[11px] text-slate-500">الباركود: ${v.barcode}</p>
                    </div>
                    <button onclick="speakNaturalArabic('${v.name}')" class="bg-orange-600 text-white font-bold px-3.5 py-2 rounded-xl text-xs shadow flex items-center gap-1.5">
                        <span>🔊</span><span>مناداة</span>
                    </button>
                </div>`).join('')
            }
        </div>
        <div class="pt-2 border-t border-slate-100 flex gap-2">
            <input id="manual-call-input" type="text" placeholder="اكتب اسم المريض للمناداة..." class="flex-1 border border-slate-300 rounded-xl px-3 py-2 text-xs">
            <button onclick="speakNaturalArabic(document.getElementById('manual-call-input').value.trim())" class="bg-teal-600 text-white font-bold px-4 py-2 rounded-xl text-xs">نطق</button>
        </div>
    `;
    modal.classList.remove('hidden');
}

// ربط جميع أزرار النداء الصوتي في الصفحة تلقائياً
document.querySelectorAll('button').forEach(btn => {
    if (btn.textContent.includes('النداء الصوتي')) {
        btn.setAttribute('onclick', 'forceOpenVoiceCall()');
    }
});
// 9. نظام التحاليل المركبة (CBC & GUE)
const compoundPanels = {
    'CBC': [
        { code: 'WBC', name: 'WBC (White Blood Cells)', unit: '10^9/L', range: '4.0 - 11.0' },
        { code: 'LYM', name: 'Lymphocytes %', unit: '%', range: '20.0 - 45.0' },
        { code: 'GRA', name: 'Granulocytes %', unit: '%', range: '45.0 - 75.0' },
        { code: 'RBC', name: 'RBC (Red Blood Cells)', unit: '10^12/L', range: '4.2 - 5.9' },
        { code: 'HGB', name: 'Hemoglobin (HGB)', unit: 'g/dL', range: '12.0 - 17.5' },
        { code: 'HCT', name: 'Hematocrit (HCT)', unit: '%', range: '36.0 - 52.0' },
        { code: 'MCV', name: 'MCV', unit: 'fL', range: '80.0 - 100.0' },
        { code: 'MCH', name: 'MCH', unit: 'pg', range: '27.0 - 33.0' },
        { code: 'MCHC', name: 'MCHC', unit: 'g/dL', range: '32.0 - 36.0' },
        { code: 'PLT', name: 'Platelets (PLT)', unit: '10^9/L', range: '150 - 450' }
    ],
    'GUE': [
        { code: 'GUE_COL', name: 'Color', unit: '-', range: 'Yellow' },
        { code: 'GUE_APP', name: 'Appearance', unit: '-', range: 'Clear' },
        { code: 'GUE_PH', name: 'pH', unit: '-', range: '5.0 - 7.5' },
        { code: 'GUE_SG', name: 'Specific Gravity', unit: '-', range: '1.010 - 1.025' },
        { code: 'GUE_ALB', name: 'Albumin (Protein)', unit: '-', range: 'Nil' },
        { code: 'GUE_GLU', name: 'Glucose (Sugar)', unit: '-', range: 'Nil' },
        { code: 'GUE_PUS', name: 'Pus Cells (WBCs)', unit: '/HPF', range: '0 - 4' },
        { code: 'GUE_RBC', name: 'Red Blood Cells (RBCs)', unit: '/HPF', range: '0 - 2' },
        { code: 'GUE_EPI', name: 'Epithelial Cells', unit: '/HPF', range: 'Few' },
        { code: 'GUE_CRY', name: 'Crystals / Casts', unit: '-', range: 'Nil' }
    ]
};

// إضافة فحص الإدرار (GUE) لقائمة التحاليل إذا لم يكن موجوداً
if (!labTests.some(t => t.code === 'GUE')) {
    labTests.splice(1, 0, { id: 11, code: 'GUE', name: 'فحص الإدرار العام (GUE)', price: 5000, unit: '-', range: 'فحص مركب' });
}

loadVisitTestsForResults = function() {
    const id = Number(document.getElementById('res-visit-select').value);
    currentResultVisit = visits.find(v => v.id === id);
    const box = document.getElementById('res-inputs-container');
    if (!currentResultVisit) return;

    box.innerHTML = currentResultVisit.tests.map(t => {
        if (compoundPanels[t.code]) {
            const subRows = compoundPanels[t.code].map(sub => {
                const val = currentResultVisit.results?.[sub.code] || '';
                return `<div class="flex items-center justify-between gap-2 py-1.5 border-b border-slate-200 last:border-0 text-xs">
                    <div>
                        <span class="font-bold text-slate-800">${sub.name}</span>
                        <span class="text-slate-400 text-[10px] mr-1">(${sub.range} ${sub.unit})</span>
                    </div>
                    <input id="res-val-${sub.code}" type="text" value="${val}" placeholder="-" class="border border-slate-300 rounded px-2 py-1 w-24 text-center font-bold bg-white">
                </div>`;
            }).join('');
            return `<div class="p-3 bg-teal-50/60 rounded-xl border border-teal-200 space-y-1">
                <p class="font-extrabold text-sm text-teal-800 pb-1 border-b border-teal-200">${t.name}</p>
                ${subRows}
            </div>`;
        }
        const val = currentResultVisit.results?.[t.code] || '';
        return `<div class="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
                <p class="font-bold text-sm text-slate-800">${t.name}</p>
                <p class="text-xs text-slate-500">القيمة الطبيعية: ${t.range} (${t.unit})</p>
            </div>
            <input id="res-val-${t.code}" type="text" value="${val}" placeholder="أدخل النتيجة..." class="border border-slate-300 rounded-lg px-3 py-1.5 text-sm w-36 text-center font-bold">
        </div>`;
    }).join('');
};
    <script src="js/app.js?v=19" defer></script>
function refreshCompoundSelect(selectedCode) {
    const sel = document.getElementById('cb-select-group');
    const compoundTests = labTests.filter(t => compoundPanels[t.code]);
    sel.innerHTML = compoundTests.map(t => `<option value="${t.code}">${t.name} (${t.code})</option>`).join('');
    if (selectedCode) sel.value = selectedCode;
    renderCompoundSubItems();
}

function createNewCompoundGroup() {
    const name = document.getElementById('cb-new-name').value.trim();
    const code = document.getElementById('cb-new-code').value.trim().toUpperCase();
    const price = Number(document.getElementById('cb-new-price').value);
    if (!name || !code || !price) { alert('يرجى إدخال اسم الباقة والرمز والسعر.'); return; }
    if (compoundPanels[code]) { alert('هذا الرمز مستخدم مسبقاً، اختر رمزاً آخر.'); return; }

    compoundPanels[code] = [];
    labTests.unshift({ id: Date.now(), code, name, price, unit: '-', range: 'باقة مخصصة' });
    syncCompoundStorage();

    document.getElementById('cb-new-name').value = '';
    document.getElementById('cb-new-code').value = '';
    document.getElementById('cb-new-price').value = '';
    refreshCompoundSelect(code);
}

function renderCompoundSubItems() {
    const code = document.getElementById('cb-select-group').value;
    const testObj = labTests.find(t => t.code === code);
    if (testObj) document.getElementById('cb-edit-price').value = testObj.price;

    const items = compoundPanels[code] || [];
    const box = document.getElementById('cb-subitems-list');
    box.innerHTML = items.length === 0
        ? '<p class="text-center text-slate-400 py-2">أضف التحاليل الفرعية لهذه الباقة من الحقول أعلاه.</p>'
        : items.map((sub, idx) => `
        <div class="p-2 bg-slate-50 border border-slate-200 rounded-lg flex justify-between items-center">
            <div>
                <span class="font-bold text-slate-800">${sub.name}</span>
                <span class="text-slate-500 mr-1">(${sub.range} ${sub.unit})</span>
            </div>
            <button onclick="removeSubItemFromCompound('${code}', ${idx})" class="text-red-500 font-bold px-2">حذف</button>
        </div>`).join('');
}

function updateCompoundPrice() {
    const code = document.getElementById('cb-select-group').value;
    const newPrice = Number(document.getElementById('cb-edit-price').value);
    const testObj = labTests.find(t => t.code === code);
    if (testObj && newPrice >= 0) {
        testObj.price = newPrice;
        syncCompoundStorage();
    }
}

function addSubItemToCompound() {
    const code = document.getElementById('cb-select-group').value;
    const name = document.getElementById('cb-sub-name').value.trim();
    if (!code || !name) { alert('يرجى كتابة اسم التحليل الفرعي.'); return; }
    compoundPanels[code].push({
        code: code + '_' + Date.now().toString().slice(-4),
        name,
        unit: document.getElementById('cb-sub-unit').value.trim() || '-',
        range: document.getElementById('cb-sub-range').value.trim() || '-'
    });
    syncCompoundStorage();
    document.getElementById('cb-sub-name').value = '';
    document.getElementById('cb-sub-unit').value = '';
    document.getElementById('cb-sub-range').value = '';
    renderCompoundSubItems();
}

function removeSubItemFromCompound(code, idx) {
    compoundPanels[code].splice(idx, 1);
    syncCompoundStorage();
    renderCompoundSubItems();
}

// إضافة زر بناء التحاليل المركبة داخل نافذة الإعدادات تلقائياً
const prevOpenSettings = openSettingsScreen;
openSettingsScreen = function() {
    prevOpenSettings();
    const body = document.querySelector('#settings-modal .p-5');
    if (body && !document.getElementById('btn-open-cb')) {
        const btn = `<button id="btn-open-cb" onclick="closeModal('settings-modal');openCompoundBuilder();" class="w-full bg-indigo-600 text-white font-bold py-2.5 rounded-xl shadow mt-2">🧪 بناء وتعديل التحاليل المركبة والباقات</button>`;
        body.insertAdjacentHTML('beforeend', btn);
    }
};
// 13. أداة بناء وتعديل التحاليل المركبة والباقات داخل الإعدادات
const savedCompounds = localStorage.getItem('labplus_compounds');
if (savedCompounds) {
    Object.assign(compoundPanels, JSON.parse(savedCompounds));
}

function syncCompoundStorage() {
    localStorage.setItem('labplus_tests', JSON.stringify(labTests));
    localStorage.setItem('labplus_compounds', JSON.stringify(compoundPanels));
}

function openCompoundBuilder() {
    let modal = document.getElementById('compound-builder-modal');
    if (!modal) {
        const html = `
        <div id="compound-builder-modal" class="fixed inset-0 bg-slate-900/60 z-50 hidden flex items-center justify-center p-3 overflow-y-auto">
            <div class="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto">
                <div class="bg-teal-700 text-white px-6 py-4 flex items-center justify-between">
                    <h3 class="font-bold text-lg">بناء وتعديل التحاليل المركبة والباقات | Lab+</h3>
                    <button onclick="closeModal('compound-builder-modal')" class="text-white text-xl font-bold">&times;</button>
                </div>
                <div class="p-5 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
                    <div class="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                        <p class="font-bold text-teal-800">1. إنشاء باقة جديدة (مجموعة تحاليل بسعر مخفض) أو تحليل مركب:</p>
                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <input id="cb-new-name" type="text" placeholder="اسم الباقة (مثل: باقة الفحص الشامل)" class="border border-slate-300 rounded-lg px-2.5 py-2">
                            <input id="cb-new-code" type="text" placeholder="الرمز بالإنجليزي (مثل: PKG1)" class="border border-slate-300 rounded-lg px-2.5 py-2">
                            <div class="flex gap-1">
                                <input id="cb-new-price" type="number" placeholder="السعر المخفض" class="w-28 border border-slate-300 rounded-lg px-2 py-2">
                                <button onclick="createNewCompoundGroup()" class="flex-1 bg-teal-600 text-white font-bold rounded-lg">+ إنشاء</button>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white p-3 rounded-xl border border-slate-200 space-y-3">
                        <p class="font-bold text-slate-800">2. تعديل سعر أو عناصر باقة / تحليل مركب:</p>
                        <div class="flex flex-wrap gap-2 items-center">
                            <select id="cb-select-group" onchange="renderCompoundSubItems()" class="flex-1 border border-slate-300 rounded-lg px-3 py-2 bg-white font-bold"></select>
                            <input id="cb-edit-price" type="number" onchange="updateCompoundPrice()" placeholder="السعر" class="w-28 border border-slate-300 rounded-lg px-2.5 py-2 font-bold text-teal-700 text-center">
                            <span class="text-slate-500">د.ع</span>
                        </div>

                        <div class="grid grid-cols-1 sm:grid-cols-4 gap-2 bg-slate-50 p-2.5 rounded-lg">
                            <input id="cb-sub-name" type="text" placeholder="اسم التحليل الفرعي *" class="border border-slate-300 rounded px-2 py-1.5 sm:col-span-2">
                            <input id="cb-sub-unit" type="text" placeholder="الوحدة (mg/dL)" class="border border-slate-300 rounded px-2 py-1.5">
                            <input id="cb-sub-range" type="text" placeholder="المعدل الطبيعي" class="border border-slate-300 rounded px-2 py-1.5">
                            <button onclick="addSubItemToCompound()" class="bg-blue-600 text-white font-bold py-1.5 rounded sm:col-span-4">+ إضافة هذا العنصر للباقة</button>
                        </div>

                        <div id="cb-subitems-list" class="space-y-1.5 max-h-48 overflow-y-auto"></div>
                    </div>
                </div>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', html);
    }
    refreshCompoundSelect();
    document.getElementById('compound-builder-modal').classList.remove('hidden');
}
// 14. نظام الهوية البصرية (الشعار والخلفية المائية) والحماية وكلمات المرور
let securityConfig = JSON.parse(localStorage.getItem('labplus_security') || JSON.stringify({
    loginEnabled: false,
    username: 'admin',
    password: '123',
    adminPin: '1234',
    logoData: '',
    watermarkEnabled: true
}));

function saveSecurityConfig() {
    localStorage.setItem('labplus_security', JSON.stringify(securityConfig));
}

// شاشة تسجيل الدخول عند فتح البرنامج (إذا كانت مفعلة)
function checkAppLoginLock() {
    if (!securityConfig.loginEnabled || sessionStorage.getItem('labplus_logged_in') === 'true') return;
    const lockHTML = `
    <div id="login-lock-screen" class="fixed inset-0 bg-slate-900 z-50 flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl space-y-4 text-center">
            <div class="w-16 h-16 rounded-2xl bg-teal-600 text-white font-extrabold text-2xl flex items-center justify-center mx-auto shadow">Lab+</div>
            <h3 class="font-extrabold text-lg text-slate-800">تسجيل الدخول للنظام</h3>
            <p class="text-xs text-slate-500">${labSettings.labName}</p>
            <input id="login-user" type="text" placeholder="اسم المستخدم (Username)" class="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm">
            <input id="login-pass" type="password" placeholder="كلمة المرور (Password)" class="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm">
            <button onclick="verifyAppLogin()" class="w-full bg-teal-600 text-white font-bold py-3 rounded-xl shadow">دخول</button>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', lockHTML);
}

function verifyAppLogin() {
    const u = document.getElementById('login-user').value.trim();
    const p = document.getElementById('login-pass').value.trim();
    if (u === securityConfig.username && p === securityConfig.password) {
        sessionStorage.setItem('labplus_logged_in', 'true');
        document.getElementById('login-lock-screen').remove();
    } else {
        alert('اسم المستخدم أو كلمة المرور غير صحيحة!');
    }
}
checkAppLoginLock();

// التحقق من كلمة مرور الإدارة قبل فتح الإعدادات أو تعديل الأسعار
function verifyAdminAccess(callback) {
    if (!securityConfig.adminPin) { callback(); return; }
    const entered = prompt('🔒 أدخل كلمة مرور الإدارة للمتابعة:');
    if (entered === securityConfig.adminPin) {
        callback();
    } else if (entered !== null) {
        alert('كلمة مرور الإدارة غير صحيحة!');
    }
}
function handleLogoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        securityConfig.logoData = e.target.result;
        saveSecurityConfig();
        alert('تم رفع شعار المختبر بنجاح!');
    };
    reader.readAsDataURL(file);
}

// تطوير نافذة الإعدادات لإضافة الشعار والخلفية المائية وكلمات المرور
const secPrevOpenSettings = openSettingsScreen;
openSettingsScreen = function() {
    verifyAdminAccess(() => {
        secPrevOpenSettings();
        const body = document.querySelector('#settings-modal .p-5');
        if (body && !document.getElementById('sec-settings-box')) {
            const extraHTML = `
            <div id="sec-settings-box" class="border-t border-slate-200 pt-3 mt-3 space-y-2.5">
                <p class="font-extrabold text-teal-800 text-xs">🖼️ الشعار والخلفية المائية للتقرير:</p>
                <div class="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-2.5 rounded-xl">
                    <input type="file" accept="image/*" onchange="handleLogoUpload(event)" class="text-[11px]">
                    <label class="flex items-center gap-1.5 font-bold text-slate-700">
                        <input id="set-watermark" type="checkbox" ${securityConfig.watermarkEnabled ? 'checked' : ''}>
                        <span>تفعيل الخلفية المائية</span>
                    </label>
                </div>

                <p class="font-extrabold text-teal-800 text-xs pt-1">🔐 الأمان وكلمات المرور:</p>
                <div class="bg-slate-50 p-3 rounded-xl space-y-2">
                    <label class="flex items-center gap-2 font-bold text-slate-700">
                        <input id="set-login-enabled" type="checkbox" ${securityConfig.loginEnabled ? 'checked' : ''}>
                        <span>تفعيل قفل الدخول عند فتح البرنامج</span>
                    </label>
                    <div class="grid grid-cols-2 gap-2">
                        <input id="set-login-user" type="text" value="${securityConfig.username}" placeholder="اسم المستخدم" class="border border-slate-300 rounded-lg px-2.5 py-1.5">
                        <input id="set-login-pass" type="text" value="${securityConfig.password}" placeholder="كلمة مرور الدخول" class="border border-slate-300 rounded-lg px-2.5 py-1.5">
                    </div>
                    <div>
                        <label class="block text-[11px] text-slate-500 mb-1">كلمة مرور الإدارة (لتغيير الإعدادات والأسعار):</label>
                        <input id="set-admin-pin" type="text" value="${securityConfig.adminPin}" placeholder="اتركه فارغاً لإلغاء القفل" class="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold text-center">
                    </div>
                </div>
            </div>`;
            const btnSave = body.querySelector('button[onclick="saveLabSettings()"]');
            if (btnSave) btnSave.parentElement.insertAdjacentHTML('beforebegin', extraHTML);
        }
    });
};

// حفظ إعدادات الأمان والشعار مع الإعدادات العامة
const secPrevSaveSettings = saveLabSettings;
saveLabSettings = function() {
    if (document.getElementById('set-watermark')) {
        securityConfig.watermarkEnabled = document.getElementById('set-watermark').checked;
        securityConfig.loginEnabled = document.getElementById('set-login-enabled').checked;
        securityConfig.username = document.getElementById('set-login-user').value.trim() || 'admin';
        securityConfig.password = document.getElementById('set-login-pass').value.trim() || '123';
        securityConfig.adminPin = document.getElementById('set-admin-pin').value.trim();
        saveSecurityConfig();
    }
    secPrevSaveSettings();
};

// حماية تعديل الأسعار وإدارة المختبر بكلمة مرور الإدارة
const secPrevOpenFeature = openFeature;
openFeature = function(name) {
    if (name.includes('التحاليل') || name.includes('القيم') || name.includes('المختبر')) {
        verifyAdminAccess(() => secPrevOpenFeature(name));
    } else {
        secPrevOpenFeature(name);
    }
};

// إضافة الشعار والخلفية المائية لورقة التقرير عند الطباعة
const secPrevPrint = saveAndPrintReport;
saveAndPrintReport = function() {
    const origOpen = window.open;
    window.open = function(url, target) {
        const win = origOpen.call(window, url, target);
        if (win && securityConfig.logoData) {
            const origWrite = win.document.write.bind(win.document);
            win.document.write = function(html) {
                const logoHeader = `<img src="${securityConfig.logoData}" style="height:55px;width:55px;object-fit:contain;border-radius:8px;margin-left:10px;">`;
                const watermarkBg = securityConfig.watermarkEnabled
                    ? `<img src="${securityConfig.logoData}" style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:320px;opacity:0.08;pointer-events:none;z-index:-1;">`
                    : '';
                html = html.replace('<body ', `<body `).replace('<tbody>', `${watermarkBg}<tbody>`).replace('<h2 ', `<div style="display:flex;align-items:center;">${logoHeader}<h2 `).replace('</h2>', '</h2></div>');
                origWrite(html);
            };
        }
        return win;
    };
    secPrevPrint();
    window.open = origOpen;
};
function addAdvancedLabTest() {
    const name = document.getElementById('adv-t-name').value.trim();
    const code = document.getElementById('adv-t-code').value.trim().toUpperCase();
    const price = Number(document.getElementById('adv-t-price').value);
    if (!name || !code || !price) { alert('يرجى إدخال اسم التحليل والرمز والسعر.'); return; }

    const splitGender = document.getElementById('adv-split-gender').checked;
    const rangeMale = document.getElementById('adv-t-male').value.trim();
    const rangeFemale = document.getElementById('adv-t-female').value.trim();
    const singleRange = document.getElementById('adv-t-range').value.trim() || '-';

    labTests.unshift({
        id: Date.now(),
        code,
        name,
        price,
        unit: document.getElementById('adv-t-unit').value.trim() || '-',
        category: document.getElementById('adv-t-cat').value,
        sample: document.getElementById('adv-t-sample').value.trim() || '-',
        splitGender,
        rangeMale: rangeMale || singleRange,
        rangeFemale: rangeFemale || singleRange,
        range: splitGender ? `M: ${rangeMale} | F: ${rangeFemale}` : singleRange
    });
    localStorage.setItem('labplus_tests', JSON.stringify(labTests));
    switchLabTab('tests');
}

function deleteLabTest(id) {
    if (!confirm('هل أنت متأكد من حذف هذا التحليل؟')) return;
    const idx = labTests.findIndex(t => t.id === id);
    if (idx > -1) {
        labTests.splice(idx, 1);
        localStorage.setItem('labplus_tests', JSON.stringify(labTests));
        switchLabTab('tests');
    }
}

// تطوير تبويب القيم المرجعية ليتيح التبديل بين رينج موحد أو Male / Female لأي تحليل موجود
const advPrevRangesTab = switchLabTab;
switchLabTab = function(tab) {
    advPrevRangesTab(tab);
    if (tab === 'ranges') {
        const body = document.getElementById('lab-hub-body');
        body.innerHTML = `
            <p class="text-xs text-slate-500">فعّل خيار <strong>Male / Female</strong> لأي تحليل لتخصيص النسبة حسب الجنس، أو ألغِ التفعيل لإبقائه نسبة واحدة:</p>
            <div class="space-y-2.5">
                ${labTests.map(t => `
                <div class="p-3 bg-white border border-slate-200 rounded-xl space-y-2 text-xs">
                    <div class="flex items-center justify-between">
                        <span class="font-bold text-slate-800">${t.name} (${t.code})</span>
                        <label class="flex items-center gap-1.5 font-bold text-teal-700 cursor-pointer">
                            <input type="checkbox" ${t.splitGender ? 'checked' : ''} onchange="toggleExistingTestGender(${t.id}, this.checked)">
                            <span>تخصيص Male / Female</span>
                        </label>
                    </div>
                    ${t.splitGender ? `
                    <div class="grid grid-cols-2 gap-2">
                        <div><span class="text-[10px] text-blue-600 font-bold">Male:</span><input type="text" value="${t.rangeMale || ''}" onchange="updateGenderRangeVal(${t.id}, 'M', this.value)" class="w-full border border-blue-200 rounded px-2 py-1 mt-0.5"></div>
                        <div><span class="text-[10px] text-pink-600 font-bold">Female:</span><input type="text" value="${t.rangeFemale || ''}" onchange="updateGenderRangeVal(${t.id}, 'F', this.value)" class="w-full border border-pink-200 rounded px-2 py-1 mt-0.5"></div>
                    </div>` : `
                    <div><input type="text" value="${t.range || ''}" onchange="updateTestRange(${t.id}, this.value)" class="w-full border border-slate-300 rounded px-2.5 py-1 text-center font-semibold text-blue-700"></div>`}
                </div>`).join('')}
            </div>`;
    }
};

function toggleExistingTestGender(id, isChecked) {
    const t = labTests.find(x => x.id === id);
    if (t) {
        t.splitGender = isChecked;
        if (isChecked && !t.rangeMale) { t.rangeMale = t.range; t.rangeFemale = t.range; }
        localStorage.setItem('labplus_tests', JSON.stringify(labTests));
        switchLabTab('ranges');
    }
}

function updateGenderRangeVal(id, genderKey, val) {
    const t = labTests.find(x => x.id === id);
    if (t) {
        if (genderKey === 'M') t.rangeMale = val.trim();
        else t.rangeFemale = val.trim();
        t.range = `M: ${t.rangeMale} | F: ${t.rangeFemale}`;
        localStorage.setItem('labplus_tests', JSON.stringify(labTests));
    }
}
// 16. استعادة النسخة الاحتياطية (Restore Backup)
function restoreBackupJSON(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            if (data.visits) localStorage.setItem('labplus_visits', JSON.stringify(data.visits));
            if (data.labTests) localStorage.setItem('labplus_tests', JSON.stringify(data.labTests));
            if (data.compoundPanels) localStorage.setItem('labplus_compounds', JSON.stringify(data.compoundPanels));
            if (data.inventory) localStorage.setItem('labplus_inventory', JSON.stringify(data.inventory));
            if (data.expenses) localStorage.setItem('labplus_expenses', JSON.stringify(data.expenses));
            if (data.doctors) localStorage.setItem('labplus_doctors', JSON.stringify(data.doctors));
            if (data.labSettings) localStorage.setItem('labplus_settings', JSON.stringify(data.labSettings));
            if (data.securityConfig) localStorage.setItem('labplus_security', JSON.stringify(data.securityConfig));
            alert('✅ تمت استعادة النسخة الاحتياطية بنجاح! سيتم إعادة تحميل البرنامج الآن.');
            location.reload();
        } catch (err) {
            alert('❌ ملف النسخة الاحتياطية غير صالح.');
        }
    };
    reader.readAsText(file);
}

// إضافة زر استعادة النسخة الاحتياطية داخل نافذة الإعدادات تلقائياً
const restorePrevOpenSettings = openSettingsScreen;
openSettingsScreen = function() {
    restorePrevOpenSettings();
    const body = document.querySelector('#settings-modal .p-5');
    if (body && !document.getElementById('btn-restore-backup')) {
        const restoreHTML = `
        <div id="btn-restore-backup" class="bg-blue-50 p-3 rounded-xl border border-blue-200 flex items-center justify-between gap-2 mt-2">
            <span class="font-bold text-blue-800">📥 استعادة نسخة احتياطية (.json):</span>
            <input type="file" accept=".json" onchange="restoreBackupJSON(event)" class="text-[11px] w-44">
        </div>`;
        body.insertAdjacentHTML('beforeend', restoreHTML);
    }
};
// 17. قاعدة البيانات المركزية متعددة المختبرات (Multi-Tenant Cloud Sync)
const CENTRAL_FIREBASE_URL = 'https://lab-plus-cloud-default-rtdb.europe-west1.firebasedatabase.app/';
let labCodeId = localStorage.getItem('labplus_lab_id') || 'lab_01';

function getCloudEndpoint() {
    if (!CENTRAL_FIREBASE_URL || CENTRAL_FIREBASE_URL.includes('ضع_رابط')) return null;
    const cleanId = labCodeId.replace(/[^a-zA-Z0-9_-]/g, '') || 'lab_01';
    return `${CENTRAL_FIREBASE_URL.replace(/\/$/, '')}/labs/${cleanId}.json`;
}

async function pushToCloud() {
    const endpoint = getCloudEndpoint();
    if (!endpoint) return;
    try {
        // التحقق أولاً من حالة الاشتراك قبل الرفع
        const checkRes = await fetch(endpoint);
        const existing = await checkRes.json();
        if (existing && existing.subscriptionStatus === 'suspended') {
            alert('⛔ تم إيقاف اشتراك هذا المختبر من قبل الإدارة. يرجى تجديد الاشتراك للمتابعة.');
            return;
        }
        await fetch(endpoint, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                subscriptionStatus: existing?.subscriptionStatus || 'active',
                visits, labTests, compoundPanels, inventory, expenses, doctors, labSettings,
                updatedAt: Date.now()
            })
        });
    } catch (e) { console.log('Offline mode'); }
}

async function pullFromCloud(showAlert = false) {
    const endpoint = getCloudEndpoint();
    if (!endpoint) return;
    try {
        const res = await fetch(endpoint);
        const data = await res.json();
        if (data && data.subscriptionStatus === 'suspended') {
            document.body.innerHTML = `<div style="padding:40px;text-align:center;font-family:Tahoma,sans-serif;">
                <h2 style="color:#dc2626;">⛔ انتهت صلاحية اشتراك النظام (Lab+)</h2>
                <p>يرجى التواصل مع الإدارة لتجديد الاشتراك وتفعيل الحساب (${labCodeId}).</p>
            </div>`;
            return;
        }
        if (data && data.visits) {
            localStorage.setItem('labplus_visits', JSON.stringify(data.visits));
            if (data.labTests) localStorage.setItem('labplus_tests', JSON.stringify(data.labTests));
            if (data.compoundPanels) localStorage.setItem('labplus_compounds', JSON.stringify(data.compoundPanels));
            if (data.inventory) localStorage.setItem('labplus_inventory', JSON.stringify(data.inventory));
            if (data.expenses) localStorage.setItem('labplus_expenses', JSON.stringify(data.expenses));
            if (data.doctors) localStorage.setItem('labplus_doctors', JSON.stringify(data.doctors));
            if (showAlert) {
                alert(`☁️ تمت مزامنة بيانات المختبر (${labCodeId}) بنجاح!`);
                location.reload();
            }
        }
    } catch (e) {
        if (showAlert) alert('⚠️ تعذر الاتصال بالخادم السحابي، تأكد من اتصال الإنترنت.');
    }
}

// ربط المزامنة التلقائية عند تسجيل مريض أو حفظ نتيجة
const centralPrevSaveVisit = savePatientVisit;
savePatientVisit = function() { centralPrevSaveVisit(); pushToCloud(); };

const centralPrevSaveReport = saveAndPrintReport;
saveAndPrintReport = function() { centralPrevSaveReport(); pushToCloud(); };

// إضافة خانة "كود اشتراك المختبر" داخل الإعدادات بدلاً من رابط السحابة
const centralPrevOpenSettings = openSettingsScreen;
openSettingsScreen = function() {
    centralPrevOpenSettings();
    const body = document.querySelector('#settings-modal .p-5');
    if (body && !document.getElementById('central-id-box')) {
        const boxHTML = `
        <div id="central-id-box" class="bg-sky-50 p-3 rounded-xl border border-sky-200 space-y-2 mt-2">
            <p class="font-extrabold text-sky-900">☁️ المزامنة السحابية وكود اشتراك المختبر:</p>
            <div class="flex gap-2">
                <input id="set-lab-code-id" type="text" value="${labCodeId}" placeholder="كود المختبر (مثل: lab_01)" dir="ltr" class="flex-1 border border-sky-300 rounded-lg px-2.5 py-1.5 bg-white text-xs font-bold text-center">
                <button onclick="saveLabCodeId()" class="bg-sky-600 text-white font-bold px-3 py-1.5 rounded-lg">تفعيل ومزامنة</button>
                <button onclick="pullFromCloud(true)" class="bg-teal-600 text-white font-bold px-3 py-1.5 rounded-lg">تحديث</button>
            </div>
        </div>`;
        body.insertAdjacentHTML('beforeend', boxHTML);
    }
};

function saveLabCodeId() {
    const newId = document.getElementById('set-lab-code-id').value.trim();
    if (!newId) return;
    labCodeId = newId;
    localStorage.setItem('labplus_lab_id', labCodeId);
    pushToCloud().then(() => alert(`✅ تم ربط هذا الجهاز بحساب المختبر: ${labCodeId}`));
}

// مزامنة تلقائية في الخلفية عند فتح البرنامج
pullFromCloud(false);
window.onerror = function(msg, url, line) {
    alert('خطأ في السطر رقم ' + line + ':\n' + msg);
};
