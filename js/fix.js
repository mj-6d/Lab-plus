// تشغيل شاشة الإعدادات والمواعيد والمزامنة السحابية باستقلالية تامة
window.openSettingsScreen = function() {
    const pin = localStorage.getItem('labplus_admin_pin') || '1234';
    if (pin) {
        const entered = prompt('🔒 أدخل كلمة مرور الإدارة (الافتراضية 1234):');
        if (entered !== pin) {
            if (entered !== null) alert('❌ كلمة المرور غير صحيحة!');
            return;
        }
    }

    let modal = document.getElementById('settings-modal');
    if (modal) modal.remove();

    const s = JSON.parse(localStorage.getItem('labplus_settings') || '{"labName":"مختبر البتول للتحليلات المرضية والهرمونات","address":"العراق - ذي قار - الغراف","phone":"07800000000"}');
    const labId = localStorage.getItem('labplus_lab_id') || 'lab_01';

    const html = `
    <div id="settings-modal" class="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-3 overflow-y-auto">
        <div class="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden my-auto">
            <div class="bg-slate-800 text-white px-6 py-4 flex items-center justify-between">
                <h3 class="font-bold text-lg">⚙️ إعدادات المختبر والسحابة | Lab+</h3>
                <button onclick="document.getElementById('settings-modal').remove()" class="text-white text-xl font-bold">&times;</button>
            </div>
            <div class="p-5 space-y-3 text-xs max-h-[80vh] overflow-y-auto">
                <div>
                    <label class="font-bold text-slate-600 block mb-1">اسم المختبر:</label>
                    <input id="fix-lab-name" type="text" value="${s.labName}" class="w-full border border-slate-300 rounded-lg px-3 py-2">
                </div>
                <div class="grid grid-cols-2 gap-2">
                    <div>
                        <label class="font-bold text-slate-600 block mb-1">العنوان:</label>
                        <input id="fix-lab-addr" type="text" value="${s.address}" class="w-full border border-slate-300 rounded-lg px-3 py-2">
                    </div>
                    <div>
                        <label class="font-bold text-slate-600 block mb-1">رقم الهاتف:</label>
                        <input id="fix-lab-phone" type="text" value="${s.phone}" class="w-full border border-slate-300 rounded-lg px-3 py-2">
                    </div>
                </div>
                <div>
                    <label class="font-bold text-slate-600 block mb-1">كلمة مرور الإدارة:</label>
                    <input id="fix-admin-pin" type="text" value="${pin}" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-center font-bold">
                </div>
                <div class="bg-sky-50 p-3 rounded-xl border border-sky-200 space-y-2">
                    <p class="font-extrabold text-sky-900">☁️ المزامنة السحابية المركزية (كود المختبر):</p>
                    <div class="flex gap-2">
                        <input id="fix-lab-id" type="text" value="${labId}" dir="ltr" class="flex-1 border border-sky-300 rounded-lg px-2 py-1.5 bg-white font-bold text-center">
                        <button onclick="syncNowCloud(true)" class="bg-sky-600 text-white font-bold px-3 py-1.5 rounded-lg">رفع للسحابة</button>
                        <button onclick="pullNowCloud()" class="bg-teal-600 text-white font-bold px-3 py-1.5 rounded-lg">جلب البيانات</button>
                    </div>
                </div>
                <button onclick="saveFixSettings()" class="w-full bg-teal-600 text-white font-bold py-3 rounded-xl shadow">💾 حفظ جميع الإعدادات</button>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
};

window.saveFixSettings = function() {
    const s = {
        labName: document.getElementById('fix-lab-name').value.trim(),
        address: document.getElementById('fix-lab-addr').value.trim(),
        phone: document.getElementById('fix-lab-phone').value.trim()
    };
    localStorage.setItem('labplus_settings', JSON.stringify(s));
    localStorage.setItem('labplus_admin_pin', document.getElementById('fix-admin-pin').value.trim());
    localStorage.setItem('labplus_lab_id', document.getElementById('fix-lab-id').value.trim() || 'lab_01');
    document.getElementById('settings-modal').remove();
    alert('✅ تم حفظ الإعدادات بنجاح!');
};

window.syncNowCloud = async function(showMsg = false) {
    const labId = (document.getElementById('fix-lab-id')?.value.trim() || localStorage.getItem('labplus_lab_id') || 'lab_01');
    localStorage.setItem('labplus_lab_id', labId);
        const host = 'https://lab-plus-cloud-default-rtdb.' + 'europe-west1.firebasedatabase.app';
    const url = host + '/labs/' + labId + '.json';
    try {
        const checkRes = await fetch(url);
        const existing = await checkRes.json();
        const today = new Date().toISOString().split('T')[0];

        if (existing && (existing.subscriptionStatus === 'suspended' || (existing.expiryDate && existing.expiryDate < today))) {
            alert('⛔ انتهت صلاحية اشتراك هذا المختبر أو تم إيقافه من قبل الإدارة. يرجى تجديد الاشتراك.');
            return;
        }

        await fetch(url, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                subscriptionStatus: existing?.subscriptionStatus || 'active',
                visits: JSON.parse(localStorage.getItem('labplus_visits') || '[]'),
                labTests: JSON.parse(localStorage.getItem('labplus_tests') || '[]'),
                labSettings: JSON.parse(localStorage.getItem('labplus_settings') || '{}'),
                updatedAt: Date.now()
            })
        });
        if (showMsg) alert('☁️ تم رفع ومزامنة بيانات المختبر (' + labId + ') بنجاح!');
    } catch (e) { if (showMsg) alert('⚠️ تعذر الاتصال بالسحابة: ' + e.message); }
};

window.pullNowCloud = async function() {
    const labId = (document.getElementById('fix-lab-id')?.value.trim() || localStorage.getItem('labplus_lab_id') || 'lab_01');
        const host = 'https://lab-plus-cloud-default-rtdb.' + 'europe-west1.firebasedatabase.app';
    const url = host + '/labs/' + labId + '.json';
    try {
        const res = await fetch(url);
        const data = await res.json();
        const today = new Date().toISOString().split('T')[0];

        if (data && (data.subscriptionStatus === 'suspended' || (data.expiryDate && data.expiryDate < today))) {
            document.body.innerHTML = '<div style="padding:50px;text-align:center;font-family:Tahoma,sans-serif;"><h2 style="color:#dc2626;">⛔ انتهت صلاحية اشتراك البرنامج (Lab+)</h2><p>كود المختبر: ' + labId + ' — يرجى التواصل مع الإدارة لتجديد الاشتراك.</p></div>';
            return;
        }

        if (data && data.visits) {
            localStorage.setItem('labplus_visits', JSON.stringify(data.visits));
            if (data.labTests) localStorage.setItem('labplus_tests', JSON.stringify(data.labTests));
            alert('☁️ تم جلب أحدث البيانات للمختبر (' + labId + ') بنجاح!');
            location.reload();
        } else { alert('تم التحقق من الاشتراك بنجاح! لا توجد بيانات مرضى مرفوعة لهذا الكود بعد.'); }
    } catch (e) { alert('⚠️ تعذر جلب البيانات من السحابة.'); }
};

// تشغيل شاشة المواعيد باستقلالية تامة
window.openAppointmentsDirect = function() {
    let modal = document.getElementById('appt-modal');
    if (modal) modal.remove();

    const appts = JSON.parse(localStorage.getItem('labplus_appointments') || '[]');
    const html = `
    <div id="appt-modal" class="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-3 overflow-y-auto">
        <div class="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden my-auto">
            <div style="background:#16877c" class="text-white px-6 py-4 flex items-center justify-between">
                <h3 class="font-bold text-lg">📅 المواعيد والسحب المنزلي | Lab+</h3>
                <button onclick="document.getElementById('appt-modal').remove()" class="text-white text-xl font-bold">&times;</button>
            </div>
            <div class="p-5 space-y-3 text-xs">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <input id="f-apt-name" type="text" placeholder="اسم المراجع *" class="border border-slate-300 rounded-lg px-3 py-2">
                    <input id="f-apt-phone" type="tel" placeholder="رقم الهاتف" class="border border-slate-300 rounded-lg px-3 py-2">
                    <input id="f-apt-date" type="date" class="border border-slate-300 rounded-lg px-3 py-2">
                    <input id="f-apt-note" type="text" placeholder="ملاحظة (سحب منزلي / صيام)" class="border border-slate-300 rounded-lg px-3 py-2">
                    <button onclick="saveFixAppt()" class="bg-teal-600 text-white font-bold py-2 rounded-lg sm:col-span-2">+ حفظ الموعد</button>
                </div>
                <div class="space-y-2 max-h-56 overflow-y-auto">
                    ${appts.length === 0 ? '<p class="text-center text-slate-400 py-3">لا توجد مواعيد محجوزة حالياً.</p>' :
                    appts.map((a, idx) => `<div class="p-2.5 bg-white border border-slate-200 rounded-xl flex justify-between items-center">
                        <div><p class="font-bold text-slate-800">${a.name} (${a.phone || '-'})</p><p class="text-slate-500">${a.date} | ${a.note}</p></div>
                        <button onclick="deleteFixAppt(${idx})" class="text-red-500 font-bold">حذف</button>
                    </div>`).join('')}
                </div>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
};

window.saveFixAppt = function() {
    const name = document.getElementById('f-apt-name').value.trim();
    const date = document.getElementById('f-apt-date').value;
    if (!name || !date) { alert('يرجى إدخال الاسم والتاريخ.'); return; }
    const appts = JSON.parse(localStorage.getItem('labplus_appointments') || '[]');
    appts.unshift({ name, phone: document.getElementById('f-apt-phone').value.trim(), date, note: document.getElementById('f-apt-note').value.trim() || 'مراجعة' });
    localStorage.setItem('labplus_appointments', JSON.stringify(appts));
    openAppointmentsDirect();
};

window.deleteFixAppt = function(idx) {
    const appts = JSON.parse(localStorage.getItem('labplus_appointments') || '[]');
    appts.splice(idx, 1);
    localStorage.setItem('labplus_appointments', JSON.stringify(appts));
    openAppointmentsDirect();
};
// 2. نظام وصل الاستلام المالي (Receipt) + سجل المرضى والبحث المتقدم
window.printPatientReceipt = function(visitId) {
    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    const v = allVisits.find(x => x.id === visitId) || allVisits[0];
    if (!v) { alert('لا توجد بيانات زيارة للطباعة.'); return; }
    const s = JSON.parse(localStorage.getItem('labplus_settings') || '{"labName":"مختبر البتول للتحليلات المرضية","address":"العراق - ذي قار - الغراف","phone":"07800000000"}');

    const win = window.open('', '_blank');
    win.document.write(`
        <html lang="ar" dir="rtl"><head><title>وصل استلام - ${v.name}</title></head>
        <body style="font-family:Tahoma,sans-serif;width:76mm;margin:0 auto;padding:8px;direction:rtl;font-size:12px;">
            <div style="text-align:center;border-bottom:1px dashed #000;padding-bottom:6px;margin-bottom:6px;">
                <h3 style="margin:0;font-size:14px;">${s.labName}</h3>
                <p style="margin:2px 0;font-size:10px;">${s.address} | ${s.phone}</p>
            </div>
            <p style="margin:3px 0;"><strong>المراجع:</strong> ${v.name}</p>
            <p style="margin:3px 0;"><strong>الرمز:</strong> ${v.barcode} | <strong>التاريخ:</strong> ${v.date}</p>
            <div style="border-top:1px dashed #000;border-bottom:1px dashed #000;padding:5px 0;margin:6px 0;">
                <strong>التحاليل المطلوبة:</strong>
                <ul style="margin:4px 0;padding-right:16px;font-size:11px;">
                    ${(v.tests || []).map(t => `<li>${t.name}</li>`).join('')}
                </ul>
            </div>
            <p style="margin:4px 0;font-size:13px;text-align:center;"><strong>المبلغ المدفوع: ${(v.finalTotal || 0).toLocaleString()} د.ع</strong></p>
            <p style="text-align:center;font-size:10px;margin-top:8px;">يرجى إبراز هذا الوصل عند استلام النتيجة</p>
            <script>window.print();<\/script>
        </body></html>
    `);
    win.document.close();
};

window.openPatientsArchive = function() {
    let modal = document.getElementById('archive-modal');
    if (modal) modal.remove();

    const html = `
    <div id="archive-modal" class="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-3 overflow-y-auto">
        <div class="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto">
            <div class="bg-teal-700 text-white px-6 py-4 flex items-center justify-between">
                <h3 class="font-bold text-lg">🗂️ سجل المرضى والبحث المتقدم | Lab+</h3>
                <button onclick="document.getElementById('archive-modal').remove()" class="text-white text-xl font-bold">&times;</button>
            </div>
            <div class="p-5 space-y-3 text-xs">
                <input id="archive-search" type="text" oninput="filterPatientsArchive()" placeholder="🔍 ابحث باسم المريض، رقم الهاتف، أو رمز الباركود..." class="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm bg-slate-50">
                <div id="archive-list" class="space-y-2 max-h-[60vh] overflow-y-auto"></div>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
    filterPatientsArchive();
};

window.filterPatientsArchive = function() {
    const q = (document.getElementById('archive-search')?.value || '').trim().toLowerCase();
    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    const filtered = allVisits.filter(v =>
        (v.name || '').toLowerCase().includes(q) ||
        (v.barcode || '').toLowerCase().includes(q) ||
        (v.phone || '').includes(q)
    );

    const box = document.getElementById('archive-list');
    if (!box) return;
    box.innerHTML = filtered.length === 0
        ? '<p class="text-center text-slate-400 py-6">لا توجد سجلات مطابقة للبحث.</p>'
        : filtered.map(v => `
        <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-2">
            <div>
                <p class="font-bold text-sm text-slate-800">${v.name} <span class="text-xs font-normal text-slate-500">(${v.age} سنة - ${v.gender})</span></p>
                <p class="text-[11px] text-slate-500 mt-0.5">الرمز: <strong>${v.barcode}</strong> | التاريخ: ${v.date} | الحالة: <strong class="${v.status === 'Completed' ? 'text-emerald-600' : 'text-amber-600'}">${v.status === 'Completed' ? 'مكتمل ✓' : 'قيد الانتظار'}</strong></p>
            </div>
            <div class="flex items-center gap-1.5">
                <button onclick="printPatientReceipt(${v.id})" class="bg-slate-700 text-white font-bold px-2.5 py-1.5 rounded-lg">🧾 وصل مالي</button>
                <button onclick="document.getElementById('archive-modal').remove(); if(typeof openResultsScreen==='function'){ openResultsScreen(); document.getElementById('res-visit-select').value='${v.id}'; loadVisitTestsForResults(); }" class="bg-teal-600 text-white font-bold px-2.5 py-1.5 rounded-lg">📄 التقرير</button>
            </div>
        </div>`).join('');
};

// إضافة زر "سجل المرضى والأرشيف" تلقائياً في أعلى الشاشة الرئيسية
window.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('header');
    if (header && !document.getElementById('btn-top-archive')) {
        const btn = `<button id="btn-top-archive" onclick="openPatientsArchive()" class="bg-teal-600 hover:bg-teal-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs shadow flex items-center gap-1.5"><span>🗂️</span><span>سجل المرضى</span></button>`;
        header.insertAdjacentHTML('beforeend', btn);
    }
});
// 3. نظام التحكم الشامل بإعدادات ورقة النتائج من داخل الإعدادات
window.getReportDesign = function() {
    return JSON.parse(localStorage.getItem('labplus_report_design') || JSON.stringify({
        themeColor: '#0f766e',
        paperSize: 'A4',
        fontSize: '13',
        subTitleEn: 'Al-Batoul Laboratory for Pathological & Hormonal Analyses',
        directorTitle: 'مدير المختبر / المحلل المختص',
        footerNote: 'يُرجى عرض النتائج على الطبيب المختص للتقييم السريري.',
        showWatermark: true,
        watermarkOpacity: '0.07',
        showBarcode: true,
        showSignature: true,
        logoImg: '',
        signImg: ''
    }));
};

window.uploadReportAsset = function(event, key) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        const d = getReportDesign();
        d[key] = e.target.result;
        localStorage.setItem('labplus_report_design', JSON.stringify(d));
        alert('✅ تم رفع الصورة وحفظها في إعدادات الورقة بنجاح!');
    };
    reader.readAsDataURL(file);
};

// دمج إعدادات الورقة تلقائياً داخل نافذة الإعدادات
const origOpenSettingsForPaper = window.openSettingsScreen;
window.openSettingsScreen = function() {
    origOpenSettingsForPaper();
    const body = document.querySelector('#settings-modal .p-5');
    if (!body || document.getElementById('paper-custom-box')) return;

    const d = getReportDesign();
    const paperHTML = `
    <div id="paper-custom-box" class="bg-teal-50/70 p-3.5 rounded-xl border border-teal-200 space-y-2.5 mt-2">
        <p class="font-extrabold text-teal-900 text-xs">📄 تخصيص إعدادات ورقة نتائج التحليل:</p>
        
        <div class="grid grid-cols-3 gap-2">
            <div>
                <label class="block text-[10px] font-bold text-slate-600">لون الورقة:</label>
                <input id="rp-color" type="color" value="${d.themeColor}" class="w-full h-8 rounded cursor-pointer border border-slate-300">
            </div>
            <div>
                <label class="block text-[10px] font-bold text-slate-600">حجم الورق:</label>
                <select id="rp-size" class="w-full h-8 border border-slate-300 rounded-lg px-1.5 bg-white font-bold">
                    <option value="A4" ${d.paperSize === 'A4' ? 'selected' : ''}>A4 قياسي</option>
                    <option value="A5" ${d.paperSize === 'A5' ? 'selected' : ''}>A5 نصفي</option>
                </select>
            </div>
            <div>
                <label class="block text-[10px] font-bold text-slate-600">حجم الخط:</label>
                <select id="rp-font" class="w-full h-8 border border-slate-300 rounded-lg px-1.5 bg-white font-bold">
                    <option value="12" ${d.fontSize === '12' ? 'selected' : ''}>صغير (12px)</option>
                    <option value="13" ${d.fontSize === '13' ? 'selected' : ''}>متوسط (13px)</option>
                    <option value="15" ${d.fontSize === '15' ? 'selected' : ''}>كبير (15px)</option>
                </select>
            </div>
        </div>

        <input id="rp-sub-en" type="text" value="${d.subTitleEn}" placeholder="العنوان الفرعي بالإنجليزية في الترويسة" dir="ltr" class="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white">
        <input id="rp-director" type="text" value="${d.directorTitle}" placeholder="صفة الموقع أسفل الورقة (مثل: مدير المختبر)" class="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white">
        <input id="rp-note" type="text" value="${d.footerNote}" placeholder="الملاحظة الطبية في أسفل الورقة" class="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white">

        <div class="grid grid-cols-2 gap-2 bg-white p-2 rounded-lg border border-slate-200">
            <div>
                <span class="block text-[10px] font-bold text-slate-600 mb-1">🖼️ شعار المختبر:</span>
                <input type="file" accept="image/*" onchange="uploadReportAsset(event, 'logoImg')" class="text-[10px] w-full">
            </div>
            <div>
                <span class="block text-[10px] font-bold text-slate-600 mb-1">✍️ صورة التوقيع/الختم:</span>
                <input type="file" accept="image/*" onchange="uploadReportAsset(event, 'signImg')" class="text-[10px] w-full">
            </div>
        </div>

        <div class="flex flex-wrap gap-3 text-[11px] font-bold text-slate-700 pt-1">
            <label class="flex items-center gap-1"><input id="rp-wm" type="checkbox" ${d.showWatermark ? 'checked' : ''}> خلفية مائية</label>
            <label class="flex items-center gap-1"><input id="rp-bc" type="checkbox" ${d.showBarcode ? 'checked' : ''}> إظهار الباركود</label>
            <label class="flex items-center gap-1"><input id="rp-sig" type="checkbox" ${d.showSignature ? 'checked' : ''}> خانة التوقيع</label>
        </div>
    </div>`;

    const saveBtn = body.querySelector('button[onclick="saveFixSettings()"]');
    if (saveBtn) saveBtn.insertAdjacentHTML('beforebegin', paperHTML);
};
const origSaveFixForPaper = window.saveFixSettings;
window.saveFixSettings = function() {
    if (document.getElementById('rp-color')) {
        const d = getReportDesign();
        d.themeColor = document.getElementById('rp-color').value;
        d.paperSize = document.getElementById('rp-size').value;
        d.fontSize = document.getElementById('rp-font').value;
        d.subTitleEn = document.getElementById('rp-sub-en').value.trim();
        d.directorTitle = document.getElementById('rp-director').value.trim();
        d.footerNote = document.getElementById('rp-note').value.trim();
        d.showWatermark = document.getElementById('rp-wm').checked;
        d.showBarcode = document.getElementById('rp-bc').checked;
        d.showSignature = document.getElementById('rp-sig').checked;
        localStorage.setItem('labplus_report_design', JSON.stringify(d));
    }
    origSaveFixForPaper();
};

// تطبيق التصميم المخصص تلقائياً عند طباعة أي تقرير من البرنامج
window.printCustomLabReport = function(visitObj) {
    const v = visitObj || (typeof currentResultVisit !== 'undefined' ? currentResultVisit : null);
    if (!v) return;
    const s = JSON.parse(localStorage.getItem('labplus_settings') || '{"labName":"مختبر البتول للتحليلات المرضية والهرمونات","address":"العراق - ذي قار - الغراف","phone":"07800000000"}');
    const d = getReportDesign();
    const panels = (typeof compoundPanels !== 'undefined') ? compoundPanels : {};

    let rowsHTML = '';
    (v.tests || []).forEach(t => {
        if (panels[t.code]) {
            rowsHTML += `<tr style="background:${d.themeColor}15;"><td colspan="4" style="padding:8px;font-weight:800;color:${d.themeColor};">${t.name}</td></tr>`;
            panels[t.code].forEach(sub => {
                const val = document.getElementById(`res-val-${sub.code}`)?.value.trim() || v.results?.[sub.code] || '';
                if (val) {
                    rowsHTML += `<tr style="border-bottom:1px solid #e2e8f0;">
                        <td style="padding:6px 14px;">${sub.name}</td>
                        <td style="padding:6px;text-align:center;font-weight:800;">${val}</td>
                        <td style="padding:6px;text-align:center;">${sub.unit}</td>
                        <td style="padding:6px;text-align:center;">${sub.range}</td>
                    </tr>`;
                }
            });
        } else {
            const val = document.getElementById(`res-val-${t.code}`)?.value.trim() || v.results?.[t.code] || '-';
            const range = (typeof getEffectiveRange === 'function') ? getEffectiveRange(t, v.gender) : (t.range || '-');
            rowsHTML += `<tr style="border-bottom:1px solid #e2e8f0;">
                <td style="padding:8px;font-weight:bold;">${t.name}</td>
                <td style="padding:8px;text-align:center;font-weight:800;color:${d.themeColor};">${val}</td>
                <td style="padding:8px;text-align:center;">${t.unit}</td>
                <td style="padding:8px;text-align:center;">${range}</td>
            </tr>`;
        }
    });

    const wmHTML = d.showWatermark ? (d.logoImg
        ? `<img src="${d.logoImg}" style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:280px;opacity:${d.watermarkOpacity};pointer-events:none;z-index:0;">`
        : `<div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-15deg);font-size:65px;font-weight:800;color:${d.themeColor};opacity:0.06;pointer-events:none;white-space:nowrap;">${s.labName}</div>`) : '';

    const win = window.open('', '_blank');
    win.document.write(`
        <html lang="ar" dir="rtl"><head><title>تقرير - ${v.name}</title>
        <style>@page{size:${d.paperSize};margin:12mm;} body{font-family:Tahoma,sans-serif;font-size:${d.fontSize}px;color:#1e293b;margin:0;}</style>
        </head><body>
            ${wmHTML}
            <div style="position:relative;z-index:1;">
                <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid ${d.themeColor};padding-bottom:10px;margin-bottom:14px;">
                    <div style="display:flex;align-items:center;gap:10px;">
                        ${d.logoImg ? `<img src="${d.logoImg}" style="height:56px;width:56px;object-fit:contain;border-radius:8px;">` : ''}
                        <div>
                            <h2 style="margin:0;color:${d.themeColor};font-size:18px;">${s.labName}</h2>
                            <p style="margin:2px 0;font-size:11px;color:#475569;">${d.subTitleEn}</p>
                            <p style="margin:0;font-size:11px;color:#64748b;">${s.address} | ${s.phone}</p>
                        </div>
                    </div>
                    <div style="background:${d.themeColor};color:#fff;padding:6px 12px;border-radius:8px;text-align:center;font-weight:bold;">Lab+</div>
                </div>

                <div style="background:#f8fafc;border:1px solid #cbd5e1;border-right:4px solid ${d.themeColor};border-radius:8px;padding:10px;margin-bottom:14px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
                    <div><strong>المريض:</strong> ${v.name} &nbsp;|&nbsp; <strong>العمر:</strong> ${v.age} &nbsp;|&nbsp; <strong>الجنس:</strong> ${v.gender}</div>
                    <div><strong>التاريخ:</strong> ${v.date} ${d.showBarcode ? `&nbsp;|&nbsp; <strong>الرمز:</strong> ${v.barcode}` : ''}</div>
                </div>

                <table style="width:100%;border-collapse:collapse;text-align:right;margin-bottom:20px;">
                    <thead><tr style="background:${d.themeColor};color:#fff;">
                        <th style="padding:8px;">Test Name</th>
                        <th style="padding:8px;text-align:center;">Result</th>
                        <th style="padding:8px;text-align:center;">Unit</th>
                        <th style="padding:8px;text-align:center;">Ref. Range</th>
                    </tr></thead>
                    <tbody>${rowsHTML}</tbody>
                </table>

                <div style="border-top:1px solid #cbd5e1;padding-top:12px;display:flex;justify-content:space-between;align-items:flex-end;font-size:11px;">
                    <div>${d.footerNote}</div>
                    ${d.showSignature ? `<div style="text-align:center;">
                        ${d.signImg ? `<img src="${d.signImg}" style="height:40px;display:block;margin:0 auto 4px;">` : '<div style="height:30px;"></div>'}
                        <div style="border-top:1px dashed #64748b;padding-top:4px;min-width:130px;font-weight:bold;">${d.directorTitle}</div>
                    </div>` : ''}
                </div>
            </div>
            <script>window.print();<\/script>
        </body></html>
    `);
    win.document.close();
};

// ربط الطباعة المخصصة مع زر الحفظ والطباعة
const origSaveReportForCustom = window.saveAndPrintReport;
window.saveAndPrintReport = function() {
    const visitSnapshot = (typeof currentResultVisit !== 'undefined') ? currentResultVisit : null;
    const origOpen = window.open;
    window.open = function() { return { document: { write(){}, close(){} } }; };
    if (typeof origSaveReportForCustom === 'function') origSaveReportForCustom();
    window.open = origOpen;
    if (visitSnapshot) printCustomLabReport(visitSnapshot);
};
// 3. نظام التحكم الشامل بأحجام النصوص ومواقع الأجزاء في ورقة النتائج
window.getReportDesign = function() {
    return JSON.parse(localStorage.getItem('labplus_report_design') || JSON.stringify({
        themeColor: '#0f766e',
        paperSize: 'A4',
        labNameSize: '20',
        patientSize: '13',
        doctorSize: '12',
        resultSize: '13',
        headerAlign: 'right',
        signAlign: 'left',
        subTitleEn: 'Al-Batoul Laboratory for Pathological & Hormonal Analyses',
        directorTitle: 'مدير المختبر / المحلل المختص',
        footerNote: 'يُرجى عرض النتائج على الطبيب المختص للتقييم السريري.',
        showWatermark: true,
        watermarkOpacity: '0.07',
        showBarcode: true,
        showSignature: true,
        logoImg: '',
        signImg: ''
    }));
};

window.uploadReportAsset = function(event, key) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        const d = getReportDesign();
        d[key] = e.target.result;
        localStorage.setItem('labplus_report_design', JSON.stringify(d));
        alert('✅ تم رفع الصورة وحفظها في إعدادات الورقة بنجاح!');
    };
    reader.readAsDataURL(file);
};

const origOpenSettingsForPaper = window.openSettingsScreen;
window.openSettingsScreen = function() {
    origOpenSettingsForPaper();
    const body = document.querySelector('#settings-modal .p-5');
    if (!body || document.getElementById('paper-custom-box')) return;

    const d = getReportDesign();
    const paperHTML = `
    <div id="paper-custom-box" class="bg-teal-50/70 p-3.5 rounded-xl border border-teal-200 space-y-2.5 mt-2">
        <p class="font-extrabold text-teal-900 text-xs">📄 التحكم في تصميم الورقة وأحجام النصوص ومواقعها:</p>
        
        <div class="grid grid-cols-2 gap-2">
            <div>
                <label class="block text-[10px] font-bold text-slate-600">لون الورقة:</label>
                <input id="rp-color" type="color" value="${d.themeColor}" class="w-full h-8 rounded cursor-pointer border border-slate-300">
            </div>
            <div>
                <label class="block text-[10px] font-bold text-slate-600">حجم الورق:</label>
                <select id="rp-size" class="w-full h-8 border border-slate-300 rounded-lg px-2 bg-white font-bold">
                    <option value="A4" ${d.paperSize === 'A4' ? 'selected' : ''}>A4 قياسي</option>
                    <option value="A5" ${d.paperSize === 'A5' ? 'selected' : ''}>A5 نصفي</option>
                </select>
            </div>
        </div>

        <p class="text-[11px] font-extrabold text-slate-700 pt-1">🔠 أحجام النصوص (بالبيكسل px):</p>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white p-2 rounded-lg border border-slate-200">
            <div>
                <label class="block text-[10px] text-slate-500">اسم المختبر:</label>
                <input id="rp-sz-lab" type="number" min="12" max="36" value="${d.labNameSize}" class="w-full border border-slate-300 rounded px-2 py-1 text-center font-bold">
            </div>
            <div>
                <label class="block text-[10px] text-slate-500">اسم المريض:</label>
                <input id="rp-sz-pat" type="number" min="10" max="24" value="${d.patientSize}" class="w-full border border-slate-300 rounded px-2 py-1 text-center font-bold">
            </div>
            <div>
                <label class="block text-[10px] text-slate-500">الطبيب/التوقيع:</label>
                <input id="rp-sz-doc" type="number" min="9" max="20" value="${d.doctorSize}" class="w-full border border-slate-300 rounded px-2 py-1 text-center font-bold">
            </div>
            <div>
                <label class="block text-[10px] text-slate-500">جدول النتائج:</label>
                <input id="rp-sz-res" type="number" min="10" max="20" value="${d.resultSize}" class="w-full border border-slate-300 rounded px-2 py-1 text-center font-bold">
            </div>
        </div>

        <p class="text-[11px] font-extrabold text-slate-700 pt-1">📐 التحكم في مكان كل جزء:</p>
        <div class="grid grid-cols-2 gap-2">
            <div>
                <label class="block text-[10px] font-bold text-slate-600">مكان ترويسة المختبر:</label>
                <select id="rp-pos-head" class="w-full border border-slate-300 rounded-lg px-2 py-1.5 bg-white font-bold">
                    <option value="right" ${d.headerAlign === 'right' ? 'selected' : ''}>يمين (قياسي)</option>
                    <option value="center" ${d.headerAlign === 'center' ? 'selected' : ''}>وسط الورقة</option>
                    <option value="left" ${d.headerAlign === 'left' ? 'selected' : ''}>يسار (معكوس)</option>
                </select>
            </div>
            <div>
                <label class="block text-[10px] font-bold text-slate-600">مكان توقيع الطبيب/المدير:</label>
                <select id="rp-pos-sign" class="w-full border border-slate-300 rounded-lg px-2 py-1.5 bg-white font-bold">
                    <option value="left" ${d.signAlign === 'left' ? 'selected' : ''}>أسفل اليسار</option>
                    <option value="center" ${d.signAlign === 'center' ? 'selected' : ''}>أسفل الوسط</option>
                    <option value="right" ${d.signAlign === 'right' ? 'selected' : ''}>أسفل اليمين</option>
                </select>
            </div>
        </div>

        <input id="rp-sub-en" type="text" value="${d.subTitleEn}" placeholder="العنوان الفرعي بالإنجليزية" dir="ltr" class="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white">
        <input id="rp-director" type="text" value="${d.directorTitle}" placeholder="صفة الموقع (مثل: مدير المختبر)" class="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white">
        <input id="rp-note" type="text" value="${d.footerNote}" placeholder="الملاحظة الطبية السفلية" class="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white">

        <div class="grid grid-cols-2 gap-2 bg-white p-2 rounded-lg border border-slate-200">
            <div>
                <span class="block text-[10px] font-bold text-slate-600 mb-1">🖼️ شعار المختبر:</span>
                <input type="file" accept="image/*" onchange="uploadReportAsset(event, 'logoImg')" class="text-[10px] w-full">
            </div>
            <div>
                <span class="block text-[10px] font-bold text-slate-600 mb-1">✍️ صورة التوقيع/الختم:</span>
                <input type="file" accept="image/*" onchange="uploadReportAsset(event, 'signImg')" class="text-[10px] w-full">
            </div>
        </div>

        <div class="flex flex-wrap gap-3 text-[11px] font-bold text-slate-700 pt-1">
            <label class="flex items-center gap-1"><input id="rp-wm" type="checkbox" ${d.showWatermark ? 'checked' : ''}> خلفية مائية</label>
            <label class="flex items-center gap-1"><input id="rp-bc" type="checkbox" ${d.showBarcode ? 'checked' : ''}> إظهار الباركود</label>
            <label class="flex items-center gap-1"><input id="rp-sig" type="checkbox" ${d.showSignature ? 'checked' : ''}> خانة التوقيع</label>
        </div>
    </div>`;

    const saveBtn = body.querySelector('button[onclick="saveFixSettings()"]');
    if (saveBtn) saveBtn.insertAdjacentHTML('beforebegin', paperHTML);
};
const origSaveFixForPaper = window.saveFixSettings;
window.saveFixSettings = function() {
    if (document.getElementById('rp-color')) {
        const d = getReportDesign();
        d.themeColor = document.getElementById('rp-color').value;
        d.paperSize = document.getElementById('rp-size').value;
        d.labNameSize = document.getElementById('rp-sz-lab').value || '20';
        d.patientSize = document.getElementById('rp-sz-pat').value || '13';
        d.doctorSize = document.getElementById('rp-sz-doc').value || '12';
        d.resultSize = document.getElementById('rp-sz-res').value || '13';
        d.headerAlign = document.getElementById('rp-pos-head').value;
        d.signAlign = document.getElementById('rp-pos-sign').value;
        d.subTitleEn = document.getElementById('rp-sub-en').value.trim();
        d.directorTitle = document.getElementById('rp-director').value.trim();
        d.footerNote = document.getElementById('rp-note').value.trim();
        d.showWatermark = document.getElementById('rp-wm').checked;
        d.showBarcode = document.getElementById('rp-bc').checked;
        d.showSignature = document.getElementById('rp-sig').checked;
        localStorage.setItem('labplus_report_design', JSON.stringify(d));
    }
    origSaveFixForPaper();
};

window.printCustomLabReport = function(visitObj) {
    const v = visitObj || (typeof currentResultVisit !== 'undefined' ? currentResultVisit : null);
    if (!v) return;
    const s = JSON.parse(localStorage.getItem('labplus_settings') || '{"labName":"مختبر البتول للتحليلات المرضية والهرمونات","address":"العراق - ذي قار - الغراف","phone":"07800000000"}');
    const d = getReportDesign();
    const panels = (typeof compoundPanels !== 'undefined') ? compoundPanels : {};

    let rowsHTML = '';
    (v.tests || []).forEach(t => {
        if (panels[t.code]) {
            rowsHTML += `<tr style="background:${d.themeColor}15;"><td colspan="4" style="padding:8px;font-weight:800;color:${d.themeColor};">${t.name}</td></tr>`;
            panels[t.code].forEach(sub => {
                const val = document.getElementById(`res-val-${sub.code}`)?.value.trim() || v.results?.[sub.code] || '';
                if (val) {
                    rowsHTML += `<tr style="border-bottom:1px solid #e2e8f0;">
                        <td style="padding:6px 14px;">${sub.name}</td>
                        <td style="padding:6px;text-align:center;font-weight:800;">${val}</td>
                        <td style="padding:6px;text-align:center;">${sub.unit}</td>
                        <td style="padding:6px;text-align:center;">${sub.range}</td>
                    </tr>`;
                }
            });
        } else {
            const val = document.getElementById(`res-val-${t.code}`)?.value.trim() || v.results?.[t.code] || '-';
            const range = (typeof getEffectiveRange === 'function') ? getEffectiveRange(t, v.gender) : (t.range || '-');
            rowsHTML += `<tr style="border-bottom:1px solid #e2e8f0;">
                <td style="padding:8px;font-weight:bold;">${t.name}</td>
                <td style="padding:8px;text-align:center;font-weight:800;color:${d.themeColor};">${val}</td>
                <td style="padding:8px;text-align:center;">${t.unit}</td>
                <td style="padding:8px;text-align:center;">${range}</td>
            </tr>`;
        }
    });

    const headFlex = d.headerAlign === 'center' ? 'flex-direction:column;text-align:center;' : (d.headerAlign === 'left' ? 'flex-direction:row-reverse;text-align:left;' : 'justify-content:space-between;text-align:right;');
    const signFlex = d.signAlign === 'right' ? 'flex-direction:row-reverse;' : (d.signAlign === 'center' ? 'flex-direction:column;align-items:center;gap:12px;' : 'justify-content:space-between;');

    const wmHTML = d.showWatermark ? (d.logoImg
        ? `<img src="${d.logoImg}" style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:280px;opacity:${d.watermarkOpacity};pointer-events:none;z-index:0;">`
        : `<div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-15deg);font-size:65px;font-weight:800;color:${d.themeColor};opacity:0.06;pointer-events:none;white-space:nowrap;">${s.labName}</div>`) : '';

    const win = window.open('', '_blank');
    win.document.write(`
        <html lang="ar" dir="rtl"><head><title>تقرير - ${v.name}</title>
        <style>@page{size:${d.paperSize};margin:12mm;} body{font-family:Tahoma,sans-serif;color:#1e293b;margin:0;}</style>
        </head><body>
            ${wmHTML}
            <div style="position:relative;z-index:1;">
                <div style="display:flex;${headFlex}align-items:center;gap:10px;border-bottom:3px solid ${d.themeColor};padding-bottom:10px;margin-bottom:14px;">
                    <div style="display:flex;align-items:center;gap:10px;">
                        ${d.logoImg ? `<img src="${d.logoImg}" style="height:58px;width:58px;object-fit:contain;border-radius:8px;">` : ''}
                        <div>
                            <h2 style="margin:0;color:${d.themeColor};font-size:${d.labNameSize}px;">${s.labName}</h2>
                            <p style="margin:2px 0;font-size:11px;color:#475569;">${d.subTitleEn}</p>
                            <p style="margin:0;font-size:11px;color:#64748b;">${s.address} | ${s.phone}</p>
                        </div>
                    </div>
                    <div style="background:${d.themeColor};color:#fff;padding:6px 12px;border-radius:8px;font-weight:bold;">Lab+</div>
                </div>

                <div style="background:#f8fafc;border:1px solid #cbd5e1;border-right:4px solid ${d.themeColor};border-radius:8px;padding:10px;margin-bottom:14px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:${d.patientSize}px;">
                    <div><strong>المريض:</strong> ${v.name} &nbsp;|&nbsp; <strong>العمر:</strong> ${v.age} &nbsp;|&nbsp; <strong>الجنس:</strong> ${v.gender}</div>
                    <div><strong>التاريخ:</strong> ${v.date} ${d.showBarcode ? `&nbsp;|&nbsp; <strong>الرمز:</strong> ${v.barcode}` : ''}</div>
                </div>

                <table style="width:100%;border-collapse:collapse;text-align:right;margin-bottom:20px;font-size:${d.resultSize}px;">
                    <thead><tr style="background:${d.themeColor};color:#fff;">
                        <th style="padding:8px;">Test Name</th>
                        <th style="padding:8px;text-align:center;">Result</th>
                        <th style="padding:8px;text-align:center;">Unit</th>
                        <th style="padding:8px;text-align:center;">Ref. Range</th>
                    </tr></thead>
                    <tbody>${rowsHTML}</tbody>
                </table>

                <div style="border-top:1px solid #cbd5e1;padding-top:12px;display:flex;${signFlex}align-items:flex-end;font-size:${d.doctorSize}px;">
                    <div>${d.footerNote}</div>
                    ${d.showSignature ? `<div style="text-align:center;">
                        ${d.signImg ? `<img src="${d.signImg}" style="height:40px;display:block;margin:0 auto 4px;">` : '<div style="height:30px;"></div>'}
                        <div style="border-top:1px dashed #64748b;padding-top:4px;min-width:140px;font-weight:bold;">${d.directorTitle}</div>
                    </div>` : ''}
                </div>
            </div>
            <script>window.print();<\/script>
        </body></html>
    `);
    win.document.close();
};

const origSaveReportForCustom = window.saveAndPrintReport;
window.saveAndPrintReport = function() {
    const visitSnapshot = (typeof currentResultVisit !== 'undefined') ? currentResultVisit : null;
    const origOpen = window.open;
    window.open = function() { return { document: { write(){}, close(){} } }; };
    if (typeof origSaveReportForCustom === 'function') origSaveReportForCustom();
    window.open = origOpen;
    if (visitSnapshot) printCustomLabReport(visitSnapshot);
};
// 4. زر المعاينة الفورية لتصميم ورقة النتائج من داخل الإعدادات
window.previewLabReportDesign = function() {
    if (document.getElementById('rp-color')) {
        const d = getReportDesign();
        d.themeColor = document.getElementById('rp-color').value;
        d.paperSize = document.getElementById('rp-size').value;
        d.labNameSize = document.getElementById('rp-sz-lab').value || '20';
        d.patientSize = document.getElementById('rp-sz-pat').value || '13';
        d.doctorSize = document.getElementById('rp-sz-doc').value || '12';
        d.resultSize = document.getElementById('rp-sz-res').value || '13';
        d.headerAlign = document.getElementById('rp-pos-head').value;
        d.signAlign = document.getElementById('rp-pos-sign').value;
        d.subTitleEn = document.getElementById('rp-sub-en').value.trim();
        d.directorTitle = document.getElementById('rp-director').value.trim();
        d.footerNote = document.getElementById('rp-note').value.trim();
        d.showWatermark = document.getElementById('rp-wm').checked;
        d.showBarcode = document.getElementById('rp-bc').checked;
        d.showSignature = document.getElementById('rp-sig').checked;
        localStorage.setItem('labplus_report_design', JSON.stringify(d));
    }

    const demoVisit = {
        name: 'أحمد محمد علي (نموذج معاينة)',
        age: '32',
        gender: 'ذكر',
        date: new Date().toISOString().split('T')[0],
        barcode: 'LAB-123456',
        tests: [
            { code: 'FBS', name: 'Fasting Blood Sugar (FBS)', unit: 'mg/dL', range: '70 - 110' },
            { code: 'TSH', name: 'TSH (Thyroid Stimulating Hormone)', unit: 'uIU/mL', range: '0.4 - 4.2' },
            { code: 'VITD', name: 'Vitamin D3 (25-OH)', unit: 'ng/mL', range: '30 - 100' }
        ],
        results: { 'FBS': '98', 'TSH': '2.35', 'VITD': '42.0' }
    };
    printCustomLabReport(demoVisit);
};

// حقن زر المعاينة الفورية تلقائياً داخل صندوق إعدادات الورقة
const prevOpenSettingsPreview = window.openSettingsScreen;
window.openSettingsScreen = function() {
    prevOpenSettingsPreview();
    const paperBox = document.getElementById('paper-custom-box');
    if (paperBox && !document.getElementById('btn-preview-paper')) {
        const btn = `<button id="btn-preview-paper" type="button" onclick="previewLabReportDesign()" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-lg shadow mt-2 flex items-center justify-center gap-1.5"><span>👁️</span><span>معاينة فورية لشكل الورقة الآن</span></button>`;
        paperBox.insertAdjacentHTML('beforeend', btn);
    }
};
