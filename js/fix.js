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
            const url = 'https://firebasedatabase.app' + labId + '.json';
    try {
        await fetch(url, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                visits: JSON.parse(localStorage.getItem('labplus_visits') || '[]'),
                labTests: JSON.parse(localStorage.getItem('labplus_tests') || '[]'),
                labSettings: JSON.parse(localStorage.getItem('labplus_settings') || '{}'),
                updatedAt: Date.now()
            })
        });
        if (showMsg) alert(`☁️ تم رفع ومزامنة بيانات المختبر (${labId}) بنجاح!`);
    } catch (e) { if (showMsg) alert('⚠️ تعذر الاتصال بالسحابة.'); }
};

window.pullNowCloud = async function() {
    const labId = (document.getElementById('fix-lab-id')?.value.trim() || localStorage.getItem('labplus_lab_id') || 'lab_01');
        const url = 'https://firebasedatabase.app' + labId + '.json';
    try {
        const res = await fetch(url);
        const data = await res.json();
        if (data && data.visits) {
            localStorage.setItem('labplus_visits', JSON.stringify(data.visits));
            if (data.labTests) localStorage.setItem('labplus_tests', JSON.stringify(data.labTests));
            alert(`☁️ تم جلب أحدث البيانات للمختبر (${labId})!`);
            location.reload();
        } else { alert('لا توجد بيانات محفوظة لهذا الكود في السحابة بعد.'); }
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
