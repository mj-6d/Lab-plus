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
