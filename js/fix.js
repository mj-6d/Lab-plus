window.getReportDesign = function() {
    return JSON.parse(localStorage.getItem('labplus_report_design') || JSON.stringify({
        themeColor: '#0f766e', paperSize: 'A4', labNameSize: '20', patientSize: '13',
        doctorSize: '12', resultSize: '13', logoSize: '60', headerAlign: 'right', signAlign: 'left',
        subTitleEn: 'Al-Batoul Laboratory for Pathological & Hormonal Analyses',
        directorTitle: 'مدير المختبر / المحلل المختص',
        footerNote: 'يُرجى عرض النتائج على الطبيب المختص للتقييم السريري.',
        showWatermark: true, watermarkSize: '280', watermarkOpacity: '0.07', showBarcode: true, showSignature: true, logoImg: '', signImg: ''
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
        alert('✅ تم رفع الصورة وحفظها بنجاح!');
    };
    reader.readAsDataURL(file);
};

window.openSettingsScreen = function() {
    const pin = localStorage.getItem('labplus_admin_pin') || '1234';
    if (pin) {
        const entered = prompt('🔒 أدخل كلمة مرور الإدارة (1234):');
        if (entered !== pin) { if (entered !== null) alert('❌ كلمة المرور غير صحيحة!'); return; }
    }
    let modal = document.getElementById('settings-modal');
    if (modal) modal.remove();

    const s = JSON.parse(localStorage.getItem('labplus_settings') || '{"labName":"مختبر البتول للتحليلات المرضية والهرمونات","address":"العراق - ذي قار - الغراف","phone":"07800000000"}');
    const labId = localStorage.getItem('labplus_lab_id') || 'lab_01';
    const d = getReportDesign();

    const html = `
    <div id="settings-modal" class="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-3 overflow-y-auto">
        <div class="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden my-auto">
            <div class="bg-slate-800 text-white px-6 py-4 flex items-center justify-between">
                <h3 class="font-bold text-lg">⚙️ إعدادات المختبر والورقة والسحابة</h3>
                <button onclick="document.getElementById('settings-modal').remove()" class="text-white text-xl font-bold">&times;</button>
            </div>
            <div class="p-5 space-y-3 text-xs max-h-[80vh] overflow-y-auto">
                <input id="fix-lab-name" type="text" value="${s.labName}" placeholder="اسم المختبر" class="w-full border border-slate-300 rounded-lg px-3 py-2 font-bold">
                <div class="grid grid-cols-2 gap-2">
                    <input id="fix-lab-addr" type="text" value="${s.address}" placeholder="العنوان" class="border border-slate-300 rounded-lg px-3 py-2">
                    <input id="fix-lab-phone" type="text" value="${s.phone}" placeholder="الهاتف" class="border border-slate-300 rounded-lg px-3 py-2">
                </div>
                <input id="fix-admin-pin" type="text" value="${pin}" placeholder="كلمة مرور الإدارة" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-center font-bold">

                <div class="bg-teal-50/70 p-3 rounded-xl border border-teal-200 space-y-2">
                    <p class="font-extrabold text-teal-900">📄 التحكم في تصميم الورقة وأحجام النصوص ومواقعها:</p>
                    <div class="grid grid-cols-2 gap-2">
                        <div><span class="text-[10px] font-bold">اللون:</span><input id="rp-color" type="color" value="${d.themeColor}" class="w-full h-8 rounded border"></div>
                        <div><span class="text-[10px] font-bold">الورق:</span><select id="rp-size" class="w-full h-8 border rounded-lg px-2 bg-white font-bold"><option value="A4" ${d.paperSize==='A4'?'selected':''}>A4</option><option value="A5" ${d.paperSize==='A5'?'selected':''}>A5</option></select></div>
                    </div>
                    <div class="grid grid-cols-4 gap-1.5 bg-white p-2 rounded-lg border">
                        <div><span class="block text-[9px]">اسم المختبر</span><input id="rp-sz-lab" type="number" value="${d.labNameSize}" class="w-full border rounded px-1 py-1 text-center font-bold"></div>
                        <div><span class="block text-[9px]">اسم المريض</span><input id="rp-sz-pat" type="number" value="${d.patientSize}" class="w-full border rounded px-1 py-1 text-center font-bold"></div>
                        <div><span class="block text-[9px]">الطبيب</span><input id="rp-sz-doc" type="number" value="${d.doctorSize}" class="w-full border rounded px-1 py-1 text-center font-bold"></div>
                        <div><span class="block text-[9px]">النتائج</span><input id="rp-sz-res" type="number" value="${d.resultSize}" class="w-full border rounded px-1 py-1 text-center font-bold"></div>
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                        <select id="rp-pos-head" class="border rounded-lg px-2 py-1.5 bg-white font-bold"><option value="right" ${d.headerAlign==='right'?'selected':''}>الترويسة: يمين</option><option value="center" ${d.headerAlign==='center'?'selected':''}>الترويسة: وسط</option><option value="left" ${d.headerAlign==='left'?'selected':''}>الترويسة: يسار</option></select>
                        <select id="rp-pos-sign" class="border rounded-lg px-2 py-1.5 bg-white font-bold"><option value="left" ${d.signAlign==='left'?'selected':''}>التوقيع: يسار</option><option value="center" ${d.signAlign==='center'?'selected':''}>التوقيع: وسط</option><option value="right" ${d.signAlign==='right'?'selected':''}>التوقيع: يمين</option></select>
                    </div>
                    <input id="rp-sub-en" type="text" value="${d.subTitleEn}" placeholder="العنوان الفرعي بالإنجليزية" dir="ltr" class="w-full border rounded-lg px-2.5 py-1.5 bg-white">
                    <input id="rp-director" type="text" value="${d.directorTitle}" placeholder="صفة الموقع" class="w-full border rounded-lg px-2.5 py-1.5 bg-white">
                    <input id="rp-note" type="text" value="${d.footerNote}" placeholder="الملاحظة السفلية" class="w-full border rounded-lg px-2.5 py-1.5 bg-white">
                    <div class="grid grid-cols-2 gap-2 bg-white p-2 rounded-lg border">
                        <div><span class="block text-[10px] font-bold">🖼️ شعار المختبر:</span><input type="file" accept="image/*" onchange="uploadReportAsset(event,'logoImg')" class="text-[10px] w-full"></div>
                                              <div class="grid grid-cols-3 gap-2 bg-white p-2 rounded-lg border">
                        <div><span class="block text-[10px] font-bold">🖼️ شعار المختبر:</span><input type="file" accept="image/*" onchange="uploadReportAsset(event,'logoImg')" class="text-[10px] w-full"></div>
                        <div><span class="block text-[10px] font-bold">📏 حجم اللوجو (px):</span><input id="rp-sz-logo" type="number" min="30" max="150" value="${d.logoSize || 60}" class="w-full border rounded px-1 py-1 text-center font-bold"></div>
                        <div><span class="block text-[10px] font-bold">✍️ صورة التوقيع:</span><input type="file" accept="image/*" onchange="uploadReportAsset(event,'signImg')" class="text-[10px] w-full"></div>
                    </div>
                    
                        <div><span class="block text-[10px] font-bold">✍️ صورة التوقيع:</span><input type="file" accept="image/*" onchange="uploadReportAsset(event,'signImg')" class="text-[10px] w-full"></div>
                    </div>
                                        <div class="grid grid-cols-2 gap-2 bg-white p-2 rounded-lg border">
                        <div>
                            <span class="block text-[10px] font-bold text-slate-600">💧 حجم العلامة المائية (px):</span>
                            <input id="rp-wm-size" type="number" min="100" max="600" value="${d.watermarkSize || 280}" class="w-full border rounded px-2 py-1 text-center font-bold">
                        </div>
                        <div>
                            <span class="block text-[10px] font-bold text-slate-600">🔆 درجة وضوحها (%):</span>
                            <input id="rp-wm-op" type="number" min="2" max="50" value="${Math.round((Number(d.watermarkOpacity) || 0.07) * 100)}" class="w-full border rounded px-2 py-1 text-center font-bold">
                        </div>
                    </div>
                    
                    <div class="flex flex-wrap gap-3 font-bold">
                        <label><input id="rp-wm" type="checkbox" ${d.showWatermark?'checked':''}> خلفية مائية</label>
                        <label><input id="rp-bc" type="checkbox" ${d.showBarcode?'checked':''}> باركود</label>
                        <label><input id="rp-sig" type="checkbox" ${d.showSignature?'checked':''}> توقيع</label>
                    </div>
                    <button type="button" onclick="previewLabReportDesign()" class="w-full bg-indigo-600 text-white font-bold py-2 rounded-lg shadow">👁️ معاينة فورية لشكل الورقة الآن</button>
                </div>

                <div class="bg-sky-50 p-3 rounded-xl border border-sky-200 space-y-2">
                    <p class="font-extrabold text-sky-900">☁️ المزامنة السحابية المركزية:</p>
                    <div class="flex gap-2">
                        <input id="fix-lab-id" type="text" value="${labId}" dir="ltr" class="flex-1 border border-sky-300 rounded-lg px-2 py-1.5 bg-white font-bold text-center">
                        <button onclick="syncNowCloud(true)" class="bg-sky-600 text-white font-bold px-3 py-1.5 rounded-lg">رفع للسحابة</button>
                        <button onclick="pullNowCloud()" class="bg-teal-600 text-white font-bold px-3 py-1.5 rounded-lg">جلب</button>
                    </div>
                </div>
                <button onclick="saveFixSettings()" class="w-full bg-teal-600 text-white font-bold py-3 rounded-xl shadow">💾 حفظ جميع الإعدادات</button>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
};
window.collectPaperInputs = function() {
    if (!document.getElementById('rp-color')) return;
    const d = getReportDesign();
    d.themeColor = document.getElementById('rp-color').value;
    d.paperSize = document.getElementById('rp-size').value;
    d.labNameSize = document.getElementById('rp-sz-lab').value || '20';
    d.patientSize = document.getElementById('rp-sz-pat').value || '13';
    d.doctorSize = document.getElementById('rp-sz-doc').value || '12';
    d.resultSize = document.getElementById('rp-sz-res').value || '13';
    d.logoSize = document.getElementById('rp-sz-logo')?.value || '60';
    d.headerAlign = document.getElementById('rp-pos-head').value;
    d.signAlign = document.getElementById('rp-pos-sign').value;
    d.subTitleEn = document.getElementById('rp-sub-en').value.trim();
    d.directorTitle = document.getElementById('rp-director').value.trim();
    d.footerNote = document.getElementById('rp-note').value.trim();
    d.showWatermark = document.getElementById('rp-wm').checked;
        d.watermarkSize = document.getElementById('rp-wm-size')?.value || '280';
    d.watermarkOpacity = ((Number(document.getElementById('rp-wm-op')?.value) || 7) / 100).toFixed(2);
    d.showBarcode = document.getElementById('rp-bc').checked;
    d.showSignature = document.getElementById('rp-sig').checked;
    localStorage.setItem('labplus_report_design', JSON.stringify(d));
};

window.saveFixSettings = function() {
    collectPaperInputs();
    localStorage.setItem('labplus_settings', JSON.stringify({
        labName: document.getElementById('fix-lab-name').value.trim(),
        address: document.getElementById('fix-lab-addr').value.trim(),
        phone: document.getElementById('fix-lab-phone').value.trim()
    }));
    localStorage.setItem('labplus_admin_pin', document.getElementById('fix-admin-pin').value.trim());
    localStorage.setItem('labplus_lab_id', document.getElementById('fix-lab-id').value.trim() || 'lab_01');
    document.getElementById('settings-modal').remove();
    alert('✅ تم حفظ جميع الإعدادات بنجاح!');
};

window.printCustomLabReport = function(v) {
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
                if (val) rowsHTML += `<tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:6px 14px;">${sub.name}</td><td style="padding:6px;text-align:center;font-weight:800;">${val}</td><td style="padding:6px;text-align:center;">${sub.unit}</td><td style="padding:6px;text-align:center;">${sub.range}</td></tr>`;
            });
        } else {
            const val = document.getElementById(`res-val-${t.code}`)?.value.trim() || v.results?.[t.code] || '-';
            const range = (typeof getEffectiveRange === 'function') ? getEffectiveRange(t, v.gender) : (t.range || '-');
            rowsHTML += `<tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:8px;font-weight:bold;">${t.name}</td><td style="padding:8px;text-align:center;font-weight:800;color:${d.themeColor};">${val}</td><td style="padding:8px;text-align:center;">${t.unit}</td><td style="padding:8px;text-align:center;">${range}</td></tr>`;
        }
    });
    const headFlex = d.headerAlign === 'center' ? 'flex-direction:column;text-align:center;' : (d.headerAlign === 'left' ? 'flex-direction:row-reverse;text-align:left;' : 'justify-content:space-between;text-align:right;');
        const wmSz = d.watermarkSize || 280;
    const wmOp = d.watermarkOpacity || '0.07';
    const wmHTML = d.showWatermark ? (d.logoImg ? `<img src="${d.logoImg}" style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:${wmSz}px;opacity:${wmOp};pointer-events:none;z-index:0;">` : `<div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-15deg);font-size:${Math.round(wmSz/4)}px;font-weight:800;color:${d.themeColor};opacity:${wmOp};pointer-events:none;white-space:nowrap;">${s.labName}</div>`) : '';
    const logoSz = d.logoSize || 60;

    const win = window.open('', '_blank');
    win.document.write(`
        <html lang="ar" dir="rtl"><head><title>تقرير - ${v.name}</title>
        <style>@page{size:${d.paperSize};margin:12mm;}body{font-family:Tahoma,sans-serif;color:#1e293b;margin:0;}</style>
        </head><body>
            ${wmHTML}
            <div style="position:relative;z-index:1;min-height:92vh;display:flex;flex-direction:column;justify-content:space-between;">
                <div>
                    <div style="display:flex;${headFlex}align-items:center;gap:10px;border-bottom:3px solid ${d.themeColor};padding-bottom:10px;margin-bottom:14px;">
                        <div style="display:flex;align-items:center;gap:10px;">
                            ${d.logoImg ? `<img src="${d.logoImg}" style="height:${logoSz}px;width:${logoSz}px;object-fit:contain;border-radius:8px;">` : ''}
                            <div>
                                <h2 style="margin:0;color:${d.themeColor};font-size:${d.labNameSize}px;">${s.labName}</h2>
                                <p style="margin:2px 0;font-size:11px;color:#475569;">${d.subTitleEn}</p>
                                <p style="margin:0;font-size:11px;color:#64748b;">${s.address} | ${s.phone}</p>
                            </div>
                        </div>
                        <div style="background:${d.themeColor};color:#fff;padding:6px 12px;border-radius:8px;font-weight:bold;">Lab+</div>
                    </div>
                    <div style="background:#f8fafc;border:1px solid #cbd5e1;border-right:4px solid ${d.themeColor};border-radius:8px;padding:10px;margin-bottom:14px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:${d.patientSize}px;">
                        <div><strong>المريض:</strong> ${v.name} | <strong>العمر:</strong> ${v.age} | <strong>الجنس:</strong> ${v.gender}</div>
                        <div><strong>التاريخ:</strong> ${v.date} ${d.showBarcode ? `| <strong>الرمز:</strong> ${v.barcode}` : ''}</div>
                    </div>
                    <table style="width:100%;border-collapse:collapse;text-align:right;margin-bottom:20px;font-size:${d.resultSize}px;">
                        <thead><tr style="background:${d.themeColor};color:#fff;"><th style="padding:8px;">Test Name</th><th style="padding:8px;text-align:center;">Result</th><th style="padding:8px;text-align:center;">Unit</th><th style="padding:8px;text-align:center;">Ref. Range</th></tr></thead>
                        <tbody>${rowsHTML}</tbody>
                    </table>
                </div>
                <div style="border-top:1px solid #cbd5e1;padding-top:14px;display:flex;justify-content:space-between;align-items:flex-end;font-size:${d.doctorSize}px;">
                    <div style="text-align:right;max-width:60%;">${d.footerNote}</div>
                    ${d.showSignature ? `<div style="text-align:center;margin-right:auto;">
                        ${d.signImg ? `<img src="${d.signImg}" style="height:45px;display:block;margin:0 auto 4px;">` : '<div style="height:32px;"></div>'}
                        <div style="border-top:1px dashed #64748b;padding-top:4px;min-width:140px;font-weight:bold;">${d.directorTitle}</div>
                    </div>` : ''}
                </div>
            </div>
            <script>window.print();<\/script>
        </body></html>
    `);
    win.document.close();
};


window.previewLabReportDesign = function() {
    collectPaperInputs();
    printCustomLabReport({
        name: 'أحمد محمد علي (نموذج معاينة)', age: '32', gender: 'ذكر',
        date: new Date().toISOString().split('T')[0], barcode: 'LAB-123456',
        tests: [{ code: 'FBS', name: 'Fasting Blood Sugar (FBS)', unit: 'mg/dL', range: '70 - 110' }, { code: 'TSH', name: 'TSH (Thyroid)', unit: 'uIU/mL', range: '0.4 - 4.2' }],
        results: { 'FBS': '98', 'TSH': '2.35' }
    });
};
window.syncNowCloud = async function(showMsg = false) {
    const labId = (document.getElementById('fix-lab-id')?.value.trim() || localStorage.getItem('labplus_lab_id') || 'lab_01');
    localStorage.setItem('labplus_lab_id', labId);
    const p1 = 'https://lab-plus-cloud';
    const p2 = '-default-rtdb.europe-west1';
    const p3 = '.firebasedatabase.app';
    const url = p1 + p2 + p3 + '/labs/' + labId + '.json';
    try {
        await fetch(url, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ visits: JSON.parse(localStorage.getItem('labplus_visits') || '[]'), labTests: JSON.parse(localStorage.getItem('labplus_tests') || '[]'), labSettings: JSON.parse(localStorage.getItem('labplus_settings') || '{}'), updatedAt: Date.now() }) });
        if (showMsg) alert('☁️ تم رفع ومزامنة بيانات المختبر (' + labId + ') بنجاح!');
    } catch (e) { if (showMsg) alert('⚠️ تعذر الاتصال بالسحابة.'); }
};

window.pullNowCloud = async function() {
    const labId = (document.getElementById('fix-lab-id')?.value.trim() || localStorage.getItem('labplus_lab_id') || 'lab_01');
    const p1 = 'https://lab-plus-cloud';
    const p2 = '-default-rtdb.europe-west1';
    const p3 = '.firebasedatabase.app';
    const url = p1 + p2 + p3 + '/labs/' + labId + '.json';
    try {
        const res = await fetch(url);
        const data = await res.json();
        if (data && data.visits) {
            localStorage.setItem('labplus_visits', JSON.stringify(data.visits));
            alert('☁️ تم جلب أحدث البيانات للمختبر (' + labId + ')!');
            location.reload();
        }
    } catch (e) { alert('⚠️ تعذر جلب البيانات.'); }
};

window.openAppointmentsDirect = function() {
    let modal = document.getElementById('appt-modal');
    if (modal) modal.remove();
    const appts = JSON.parse(localStorage.getItem('labplus_appointments') || '[]');
    const html = `<div id="appt-modal" class="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-3 overflow-y-auto"><div class="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden my-auto"><div style="background:#16877c" class="text-white px-6 py-4 flex items-center justify-between"><h3 class="font-bold text-lg">📅 المواعيد والسحب المنزلي</h3><button onclick="document.getElementById('appt-modal').remove()" class="text-white text-xl font-bold">&times;</button></div><div class="p-5 space-y-3 text-xs"><div class="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border"><input id="f-apt-name" type="text" placeholder="اسم المراجع *" class="border rounded-lg px-3 py-2"><input id="f-apt-phone" type="tel" placeholder="الهاتف" class="border rounded-lg px-3 py-2"><input id="f-apt-date" type="date" class="border rounded-lg px-3 py-2"><input id="f-apt-note" type="text" placeholder="ملاحظة" class="border rounded-lg px-3 py-2"><button onclick="saveFixAppt()" class="bg-teal-600 text-white font-bold py-2 rounded-lg sm:col-span-2">+ حفظ الموعد</button></div><div class="space-y-2 max-h-56 overflow-y-auto">${appts.length === 0 ? '<p class="text-center text-slate-400 py-3">لا توجد مواعيد حالياً.</p>' : appts.map((a, i) => `<div class="p-2.5 bg-white border rounded-xl flex justify-between items-center"><div><p class="font-bold">${a.name} (${a.phone || '-'})</p><p class="text-slate-500">${a.date} | ${a.note}</p></div><button onclick="deleteFixAppt(${i})" class="text-red-500 font-bold">حذف</button></div>`).join('')}</div></div></div></div>`;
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

window.deleteFixAppt = function(i) {
    const appts = JSON.parse(localStorage.getItem('labplus_appointments') || '[]');
    appts.splice(i, 1);
    localStorage.setItem('labplus_appointments', JSON.stringify(appts));
    openAppointmentsDirect();
};

window.printPatientReceipt = function(visitId) {
    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    const v = allVisits.find(x => x.id === visitId) || allVisits[0];
    if (!v) return;
    const s = JSON.parse(localStorage.getItem('labplus_settings') || '{"labName":"مختبر البتول","address":"العراق - ذي قار - الغراف","phone":"07800000000"}');
    const win = window.open('', '_blank');
    win.document.write(`<html lang="ar" dir="rtl"><head><title>وصل - ${v.name}</title></head><body style="font-family:Tahoma,sans-serif;width:76mm;margin:0 auto;padding:8px;font-size:12px;"><div style="text-align:center;border-bottom:1px dashed #000;padding-bottom:6px;margin-bottom:6px;"><h3 style="margin:0;">${s.labName}</h3><p style="margin:2px 0;font-size:10px;">${s.address} | ${s.phone}</p></div><p><strong>المراجع:</strong> ${v.name}</p><p><strong>الرمز:</strong> ${v.barcode} | <strong>التاريخ:</strong> ${v.date}</p><div style="border-top:1px dashed #000;border-bottom:1px dashed #000;padding:5px 0;margin:6px 0;"><strong>التحاليل:</strong><ul style="margin:4px 0;padding-right:16px;font-size:11px;">${(v.tests || []).map(t => `<li>${t.name}</li>`).join('')}</ul></div><p style="font-size:13px;text-align:center;"><strong>المدفوع: ${(v.finalTotal || 0).toLocaleString()} د.ع</strong></p><script>window.print();<\/script></body></html>`);
    win.document.close();
};
