window.getReportDesign = function() {
    return JSON.parse(localStorage.getItem('labplus_report_design') || JSON.stringify({
        themeColor: '#0f766e', paperSize: 'A4', labNameSize: '20', patientSize: '13',
        doctorSize: '12', resultSize: '13', logoSize: '60', headerAlign: 'right',
        subTitleEn: 'Al-Batoul Laboratory for Pathological & Hormonal Analyses',
        directorTitle: 'مدير المختبر / المحلل المختص',
        footerNote: 'يُرجى عرض النتائج على الطبيب المختص للتقييم السريري.',
        showWatermark: true, watermarkSize: '280', watermarkOpacity: '0.07',
        showBarcode: true, showSignature: true, logoImg: '', signImg: '',
        tableStyle: '1', testNameDir: 'ltr'
    }));
};

window.getCustomTableCfg = function() {
    return JSON.parse(localStorage.getItem('labplus_custom_tbl') || JSON.stringify({
        thBg: '#0f766e', thColor: '#ffffff', borderStyle: 'horizontal', borderColor: '#cbd5e1',
        stripeBg: '#f8fafc', resBg: '#f0fdfa', resColor: '#0f766e', cellPad: '8', radius: '6'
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

window.removeReportAsset = function(key) {
    if (!confirm('هل أنت متأكد من إزالة هذه الصورة؟')) return;
    const d = getReportDesign();
    d[key] = '';
    localStorage.setItem('labplus_report_design', JSON.stringify(d));
    alert('✅ تم إزالة الصورة بنجاح!');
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
            <div style="background:#1e293b;color:#fff;" class="px-6 py-4 flex items-center justify-between">
                <h3 class="font-bold text-lg">⚙️ إعدادات المختبر والورقة والسحابة</h3>
                <button onclick="document.getElementById('settings-modal').remove()">&times;</button>
            </div>
            <div class="p-5 space-y-3 text-xs max-h-[80vh] overflow-y-auto">
                <input id="fix-lab-name" type="text" value="${s.labName}" placeholder="اسم المختبر" class="w-full border border-slate-300 rounded-lg px-3 py-2 font-bold">
                <div class="grid grid-cols-2 gap-2">
                    <input id="fix-lab-addr" type="text" value="${s.address}" placeholder="العنوان" class="border border-slate-300 rounded-lg px-3 py-2">
                    <input id="fix-lab-phone" type="text" value="${s.phone}" placeholder="الهاتف" class="border border-slate-300 rounded-lg px-3 py-2">
                </div>
                <input id="fix-admin-pin" type="text" value="${pin}" placeholder="كلمة مرور الإدارة" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-center font-bold">
                <div class="bg-teal-50/70 p-3 rounded-xl border border-teal-200 space-y-2">
                    <p class="font-extrabold text-teal-900">📄 تصميم الورقة وتخصيص الجدول:</p>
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
                        <select id="rp-test-dir" class="border rounded-lg px-2 py-1.5 bg-white font-bold"><option value="ltr" ${d.testNameDir!=='rtl'?'selected':''}>اسم التحليل: يسار (Left)</option><option value="rtl" ${d.testNameDir==='rtl'?'selected':''}>اسم التحليل: يمين</option></select>
                    </div>
                    <div class="bg-white p-2 rounded-lg border space-y-1.5">
                        <span class="block text-[10px] font-bold text-slate-700">📊 تصميم جدول النتائج (10 قوالب + مخصص):</span>
                        <select id="rp-tbl-style" class="w-full border rounded-lg px-2 py-1.5 bg-slate-50 font-bold">
                            <option value="custom" ${d.tableStyle==='custom'?'selected':''}>★ تصميمي الخاص المخصص (Custom)</option>
                            <option value="batoul" ${d.tableStyle==='batoul'?'selected':''}>1د1. تصميم مختبر البتول الرسمي (كحلي وذهبي مزدوج)</option>   
                            <option value="1" ${d.tableStyle==='1'?'selected':''}>1. كلاسيكي ملون</option>
                            <option value="2" ${d.tableStyle==='2'?'selected':''}>2. شبكي كامل</option>
                            <option value="3" ${d.tableStyle==='3'?'selected':''}>3. عصري نظيف</option>
                            <option value="4" ${d.tableStyle==='4'?'selected':''}>4. بطاقات منفصلة</option>
                            <option value="5" ${d.tableStyle==='5'?'selected':''}>5. تدرج لوني ناعم</option>
                            <option value="6" ${d.tableStyle==='6'?'selected':''}>6. طبي رسمي داكن</option>
                            <option value="7" ${d.tableStyle==='7'?'selected':''}>7. إطار مزدوج رسمي</option>
                            <option value="8" ${d.tableStyle==='8'?'selected':''}>8. تظليل عمود النتيجة</option>
                            <option value="9" ${d.tableStyle==='9'?'selected':''}>9. اقتصادي للحبر</option>
                            <option value="10" ${d.tableStyle==='10'?'selected':''}>10. هندسي عريض</option>
                        </select>
                        <button type="button" onclick="openCustomTableDesigner()" style="background:#d97706;color:#fff;" class="w-full font-bold py-1.5 rounded-lg text-[11px] shadow">🎨 فتح نافذة تصميم جدول خاص</button>
                    </div>
                    <input id="rp-sub-en" type="text" value="${d.subTitleEn}" placeholder="العنوان الفرعي بالإنجليزية" dir="ltr" class="w-full border rounded-lg px-2.5 py-1.5 bg-white">
                    <input id="rp-director" type="text" value="${d.directorTitle}" placeholder="صفة الموقع" class="w-full border rounded-lg px-2.5 py-1.5 bg-white">
                    <input id="rp-note" type="text" value="${d.footerNote}" placeholder="الملاحظة السفلية" class="w-full border rounded-lg px-2.5 py-1.5 bg-white">
                    <div class="grid grid-cols-3 gap-1.5 bg-white p-2 rounded-lg border">
                        <div>
    <span class="block text-[9px] font-bold">🖼️ شعار المختبر</span>
    <input type="file" accept="image/*" onchange="uploadReportAsset(event,'logoImg')" class="text-[9px] w-full">
    ${d.logoImg ? `<button type="button" onclick="removeReportAsset('logoImg')" style="background:#ef4444;color:#fff;padding:2px 6px;border-radius:4px;font-size:9px;margin-top:3px;width:100%;font-weight:bold;">🗑️ إزالة اللوجو</button>` : ''}
</div>

                        <div><span class="block text-[9px] font-bold">📏 حجم اللوجو</span><input id="rp-sz-logo" type="number" value="${d.logoSize||60}" class="w-full border rounded px-1 py-1 text-center font-bold"></div>
                        <div><span class="block text-[9px] font-bold">✍️ التوقيع</span><input type="file" accept="image/*" onchange="uploadReportAsset(event,'signImg')" class="text-[9px] w-full"></div>
                    </div>
                    <div class="grid grid-cols-2 gap-2 bg-white p-2 rounded-lg border">
                        <div><span class="block text-[9px] font-bold">💧 حجم العلامة المائية</span><input id="rp-wm-size" type="number" value="${d.watermarkSize||280}" class="w-full border rounded px-1 py-1 text-center font-bold"></div>
                        <div><span class="block text-[9px] font-bold">🔆 وضوحها (%)</span><input id="rp-wm-op" type="number" value="${Math.round((Number(d.watermarkOpacity)||0.07)*100)}" class="w-full border rounded px-1 py-1 text-center font-bold"></div>
                    </div>
                    <div class="flex flex-wrap gap-3 font-bold">
                        <label><input id="rp-wm" type="checkbox" ${d.showWatermark?'checked':''}> خلفية مائية</label>
                        <label><input id="rp-bc" type="checkbox" ${d.showBarcode?'checked':''}> باركود</label>
                        <label><input id="rp-sig" type="checkbox" ${d.showSignature?'checked':''}> توقيع أسفل اليسار</label>
                    </div>
                    <button type="button" onclick="previewLabReportDesign()" style="background:#4f46e5;color:#fff;" class="w-full font-bold py-2 rounded-lg shadow">👁️ معاينة فورية لشكل الورقة الآن</button>
                    <p class="font-extrabold text-sky-900">☁️ المزامنة السحابية المركزية:</p>
                    <div class="flex gap-2">
                        <input id="fix-lab-id" type="text" value="${labId}" dir="ltr" class="flex-1 border border-sky-300 rounded-lg px-2 py-1.5 bg-white font-bold text-center">
                        <button onclick="syncNowCloud(true)" style="background:#0284c7;color:#fff;" class="font-bold px-3 py-1.5 rounded-lg">رفع للسحابة</button>
                        <button onclick="pullNowCloud()" style="background:#0d9488;color:#fff;" class="font-bold px-3 py-1.5 rounded-lg">جلب</button>
                    </div>
                </div>
                <button onclick="saveFixSettings()" style="background:#0d9488;color:#fff;" class="w-full font-bold py-3 rounded-xl shadow">💾 حفظ جميع الإعدادات</button>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
};
window.openCustomTableDesigner = function() {
    let modal = document.getElementById('tbl-designer-modal');
    if (modal) modal.remove();
    const c = getCustomTableCfg();
    const html = `<div id="tbl-designer-modal" style="z-index:9999;" class="fixed inset-0 bg-slate-900/70 flex items-center justify-center p-3 overflow-y-auto"><div class="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden my-auto"><div style="background:#3730a3;color:#fff;" class="px-5 py-3.5 flex items-center justify-between"><h3 class="font-bold text-base">🎨 مصمم جدول النتائج المخصص</h3><button onclick="document.getElementById('tbl-designer-modal').remove()">&times;</button></div><div class="p-4 space-y-3 text-xs"><div class="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border"><div><label class="block text-[10px] font-bold">خلفية رأس الجدول:</label><input id="ct-th-bg" type="color" value="${c.thBg}" class="w-full h-8 rounded border"></div><div><label class="block text-[10px] font-bold">لون نص رأس الجدول:</label><input id="ct-th-col" type="color" value="${c.thColor}" class="w-full h-8 rounded border"></div></div><div class="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border"><div><label class="block text-[10px] font-bold">نوع الحدود:</label><select id="ct-b-style" class="w-full h-8 border rounded-lg px-2 bg-white font-bold"><option value="horizontal" ${c.borderStyle==='horizontal'?'selected':''}>أفقية فقط</option><option value="grid" ${c.borderStyle==='grid'?'selected':''}>شبكة كاملة</option><option value="dashed" ${c.borderStyle==='dashed'?'selected':''}>متقطعة</option><option value="none" ${c.borderStyle==='none'?'selected':''}>بدون حدود</option></select></div><div><label class="block text-[10px] font-bold">لون الحدود:</label><input id="ct-b-col" type="color" value="${c.borderColor}" class="w-full h-8 rounded border"></div></div><div class="grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-xl border"><div><label class="block text-[10px] font-bold">تظليل الصفوف:</label><input id="ct-stripe" type="color" value="${c.stripeBg}" class="w-full h-8 rounded border"></div><div><label class="block text-[10px] font-bold">خلفية النتيجة:</label><input id="ct-res-bg" type="color" value="${c.resBg}" class="w-full h-8 rounded border"></div><div><label class="block text-[10px] font-bold">خط النتيجة:</label><input id="ct-res-col" type="color" value="${c.resColor}" class="w-full h-8 rounded border"></div></div><div class="grid grid-cols-2 gap-2"><div><label class="block text-[10px] font-bold">تباعد الصفوف (px):</label><input id="ct-pad" type="number" value="${c.cellPad}" class="w-full border rounded-lg px-2 py-1.5 text-center font-bold"></div><div><label class="block text-[10px] font-bold">تدوير الزوايا (px):</label><input id="ct-rad" type="number" value="${c.radius}" class="w-full border rounded-lg px-2 py-1.5 text-center font-bold"></div></div><div class="flex gap-2"><button type="button" onclick="saveCustomTableDesign(true)" style="background:#4f46e5;color:#fff;" class="flex-1 font-bold py-2.5 rounded-xl">👁️ حفظ ومعاينة</button><button type="button" onclick="saveCustomTableDesign(false)" style="background:#0d9488;color:#fff;" class="flex-1 font-bold py-2.5 rounded-xl">💾 اعتماد</button></div></div></div></div>`;
    document.body.insertAdjacentHTML('beforeend', html);
};

window.saveCustomTableDesign = function(doPreview) {
    localStorage.setItem('labplus_custom_tbl', JSON.stringify({
        thBg: document.getElementById('ct-th-bg').value, thColor: document.getElementById('ct-th-col').value,
        borderStyle: document.getElementById('ct-b-style').value, borderColor: document.getElementById('ct-b-col').value,
        stripeBg: document.getElementById('ct-stripe').value, resBg: document.getElementById('ct-res-bg').value,
        resColor: document.getElementById('ct-res-col').value, cellPad: document.getElementById('ct-pad').value || '8', radius: document.getElementById('ct-rad').value || '6'
    }));
    const sel = document.getElementById('rp-tbl-style');
    if (sel) sel.value = 'custom';
    const d = getReportDesign();
    d.tableStyle = 'custom';
    localStorage.setItem('labplus_report_design', JSON.stringify(d));
    document.getElementById('tbl-designer-modal')?.remove();
    if (doPreview) previewLabReportDesign();
    else alert('✅ تم اعتماد تصميمك الخاص للجدول!');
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
    d.testNameDir = document.getElementById('rp-test-dir')?.value || 'ltr';
    d.tableStyle = document.getElementById('rp-tbl-style')?.value || '1';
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
    localStorage.setItem('labplus_settings', JSON.stringify({ labName: document.getElementById('fix-lab-name').value.trim(), address: document.getElementById('fix-lab-addr').value.trim(), phone: document.getElementById('fix-lab-phone').value.trim() }));
    localStorage.setItem('labplus_admin_pin', document.getElementById('fix-admin-pin').value.trim());
    localStorage.setItem('labplus_lab_id', document.getElementById('fix-lab-id').value.trim() || 'lab_01');
    document.getElementById('settings-modal').remove();
    alert('✅ تم حفظ جميع الإعدادات بنجاح!');
};
window.printCustomLabReport = function(v) {
    if (!v) return;
        const dCheck = getReportDesign();
    if (dCheck.tableStyle === 'batoul') {
        const s = JSON.parse(localStorage.getItem('labplus_settings') || '{"labName":"مختبر البتول للتحليلات المرضية والهرمونات","address":"العراق - ذي قار - الغراف","phone":"07800000000"}');
        const panels = (typeof compoundPanels !== 'undefined') ? compoundPanels : {};
        const docMap = JSON.parse(localStorage.getItem('labplus_visit_doctors') || '{}');
        const rawDoc = v.doctor || v.refDoctor || docMap[v.barcode] || docMap[v.name] || '';
        const cleanDoc = rawDoc.replace(/^د\.?\s*/, '').trim();
        const doctorFormatted = cleanDoc ? `الدكتور ${cleanDoc} المحترم` : 'مراجع مباشر';
        const isLeft = dCheck.testNameDir !== 'rtl';
        const nameAlign = isLeft ? 'left' : 'right';

        let rowsHTML = '';
        let rowCount = 0;
        (v.tests || []).forEach(t => {
            if (panels[t.code]) {
                rowsHTML += `<tr style="background:#e2e8f0;"><td colspan="4" style="padding:7px 12px;font-weight:800;color:#0c243c;text-align:${nameAlign};border-bottom:1px solid #cbd5e1;">${t.name}</td></tr>`;
                rowCount++;
                panels[t.code].forEach(sub => {
                    const val = document.getElementById(`res-val-${sub.code}`)?.value.trim() || v.results?.[sub.code] || '';
                    if (val) {
                        const bg = rowCount % 2 === 1 ? '#f0f7fa' : '#ffffff';
                        rowsHTML += `<tr style="background:${bg};"><td style="padding:7px 12px;border-bottom:1px solid #cbd5e1;border-left:1px solid #cbd5e1;text-align:${nameAlign};padding-${nameAlign}:18px;font-weight:600;">${sub.name}</td><td style="padding:7px 8px;border-bottom:1px solid #cbd5e1;border-left:1px solid #cbd5e1;text-align:center;font-weight:800;color:#0c243c;">${val}</td><td style="padding:7px 8px;border-bottom:1px solid #cbd5e1;border-left:1px solid #cbd5e1;text-align:center;color:#334155;">${sub.unit}</td><td style="padding:7px 8px;border-bottom:1px solid #cbd5e1;text-align:center;color:#334155;">${sub.range}</td></tr>`;
                        rowCount++;
                    }
                });
            } else {
                const val = document.getElementById(`res-val-${t.code}`)?.value.trim() || v.results?.[t.code] || '-';
                const range = (typeof getEffectiveRange === 'function') ? getEffectiveRange(t, v.gender) : (t.range || '-');
                const bg = rowCount % 2 === 1 ? '#f0f7fa' : '#ffffff';
                rowsHTML += `<tr style="background:${bg};"><td style="padding:8px 12px;border-bottom:1px solid #cbd5e1;border-left:1px solid #cbd5e1;text-align:${nameAlign};font-weight:700;color:#0f172a;">${t.name}</td><td style="padding:8px 8px;border-bottom:1px solid #cbd5e1;border-left:1px solid #cbd5e1;text-align:center;font-weight:800;color:#0c243c;font-size:1.05em;">${val}</td><td style="padding:8px 8px;border-bottom:1px solid #cbd5e1;border-left:1px solid #cbd5e1;text-align:center;color:#334155;">${t.unit}</td><td style="padding:8px 8px;border-bottom:1px solid #cbd5e1;text-align:center;color:#334155;">${range}</td></tr>`;
                rowCount++;
            }
        });
                while (rowCount < 5) {
            const bg = rowCount % 2 === 1 ? '#f0f7fa' : '#ffffff';
            rowsHTML += `<tr style="background:${bg};height:22px;"><td style="border-bottom:1px solid #e2e8f0;border-left:1px solid #cbd5e1;"></td><td style="border-bottom:1px solid #e2e8f0;border-left:1px solid #cbd5e1;"></td><td style="border-bottom:1px solid #e2e8f0;border-left:1px solid #cbd5e1;"></td><td style="border-bottom:1px solid #e2e8f0;"></td></tr>`;
            rowCount++;
        }

        const wmSz = dCheck.watermarkSize || 280;
        const wmOp = dCheck.watermarkOpacity || '0.06';
        const wmHTML = dCheck.showWatermark ? (dCheck.logoImg ? `<img src="${dCheck.logoImg}" style="position:fixed;top:52%;left:50%;transform:translate(-50%,-50%);width:${wmSz}px;opacity:${wmOp};pointer-events:none;z-index:0;">` : `<div style="position:fixed;top:52%;left:50%;transform:translate(-50%,-50%) rotate(-15deg);font-size:52px;font-weight:900;color:#0c243c;opacity:${wmOp};pointer-events:none;white-space:nowrap;">${s.labName}</div>`) : '';
        const defaultMicroscopeSVG = `<svg viewBox="0 0 64 64" width="54" height="54" fill="none" stroke="#c59b27" stroke-width="2.5"><path d="M24 12h10v16H24z"/><path d="M29 8v4M22 28h14M34 22c8 0 12 6 12 14s-4 14-12 14H18"/><path d="M14 54h36v4H14zM20 38h14"/></svg>`;
        const logoContent = dCheck.logoImg ? `<img src="${dCheck.logoImg}" style="height:${dCheck.logoSize||62}px;width:${dCheck.logoSize||62}px;object-fit:contain;border-radius:10px;">` : defaultMicroscopeSVG;
        const pageH = (dCheck.paperSize === 'A5') ? '196mm' : '280mm';

        const win = window.open('', '_blank');
                win.document.write(`<html lang="ar" dir="rtl"><head><title>تقرير - ${v.name}</title><style>@page{size:${dCheck.paperSize||'A4'};margin:5mm;}body{font-family:'Segoe UI',Tahoma,sans-serif;color:#0f172a;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;}</style></head><body>${wmHTML}<div style="position:relative;z-index:1;height:${pageH};display:flex;flex-direction:column;justify-content:space-between;box-sizing:border-box;"><div><div style="background:linear-gradient(135deg,#0c243c 0%,#163a5f 100%);color:#ffffff;border-bottom:4px solid #c59b27;padding:14px 20px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center;"><div style="text-align:right;"><h1 style="margin:0;font-size:${dCheck.labNameSize||22}px;font-weight:900;color:#ffffff;">${s.labName}</h1><p style="margin:4px 0 0;font-size:10.5px;color:#e2e8f0;letter-spacing:0.8px;font-weight:600;" dir="ltr">${dCheck.subTitleEn||'AL-BATOUL LABORATORY FOR PATHOLOGICAL ANALYSES & HORMONES'}</p></div><div style="display:flex;align-items:center;gap:14px;"><div style="width:6px;height:62px;background:#c59b27;transform:skewX(-22deg);"></div><div style="width:14px;height:62px;background:#1e4e79;transform:skewX(-22deg);border-left:2px solid #c59b27;"></div><div>${logoContent}</div></div></div><div style="background:#eef4f8;border:1px solid #cbd5e1;border-radius:12px;padding:10px 14px;margin:10px 0;display:grid;grid-template-columns:1fr 1fr;gap:8px 20px;font-size:${dCheck.patientSize||12.5}px;"><div style="display:flex;justify-content:space-between;border-bottom:1px dashed #94a3b8;padding-bottom:3px;"><span style="font-weight:800;color:#0c243c;">اسم المريض:</span><span style="font-weight:800;">${v.name}</span><span style="font-weight:700;color:#475569;font-size:11px;" dir="ltr">Patient Name</span></div><div style="display:flex;justify-content:space-between;border-bottom:1px dashed #94a3b8;padding-bottom:3px;"><span style="font-weight:800;color:#0c243c;">الطبيب المعالج:</span><span style="font-weight:800;color:#0f766e;">${doctorFormatted}</span><span style="font-weight:700;color:#475569;font-size:11px;" dir="ltr">Referring Dr.</span></div><div style="display:flex;justify-content:space-between;border-bottom:1px dashed #94a3b8;padding-bottom:3px;"><span style="font-weight:800;color:#0c243c;">العمر والجنس:</span><span style="font-weight:700;">${String(v.age).replace(/سنة/g,'').trim()} سنة / ${v.gender}</span><span style="font-weight:700;color:#475569;font-size:11px;" dir="ltr">Age & Gender</span></div><div style="display:flex;justify-content:space-between;border-bottom:1px dashed #94a3b8;padding-bottom:3px;"><span style="font-weight:800;color:#0c243c;">رقم العينة:</span><span style="font-weight:800;" dir="ltr">${v.barcode||'-'}</span><span style="font-weight:700;color:#475569;font-size:11px;" dir="ltr">Sample ID</span></div><div style="display:flex;justify-content:space-between;grid-column:1 / -1;"><span style="font-weight:800;color:#0c243c;">تاريخ الفحص:</span><span style="font-weight:700;" dir="ltr">${v.date||'-'}</span><span style="font-weight:700;color:#475569;font-size:11px;" dir="ltr">Report Date</span></div></div><div style="border:1.5px solid #0c243c;border-radius:12px;overflow:hidden;margin-bottom:10px;"><table dir="ltr" style="width:100%;border-collapse:collapse;font-size:${dCheck.resultSize||13}px;"><thead><tr style="background:linear-gradient(180deg,#163a5f 0%,#0c243c 100%);color:#ffffff;"><th style="padding:8px 12px;text-align:${nameAlign};border-right:1px solid #334155;">Test Name<br><span style="font-size:11px;color:#e2e8f0;font-weight:normal;">(اسم الفحص)</span></th><th style="padding:8px;text-align:center;border-right:1px solid #334155;">Result<br><span style="font-size:11px;color:#e2e8f0;font-weight:normal;">(النتيجة)</span></th><th style="padding:8px;text-align:center;border-right:1px solid #334155;">Unit<br><span style="font-size:11px;color:#e2e8f0;font-weight:normal;">(الوحدة)</span></th><th style="padding:8px;text-align:center;">Normal Range<br><span style="font-size:11px;color:#e2e8f0;font-weight:normal;">(المعدل الطبيعي)</span></th></tr></thead><tbody>${rowsHTML}</tbody></table></div></div><div><div style="display:flex;justify-content:space-between;align-items:flex-end;padding:0 14px 8px;"><div style="font-size:11px;color:#475569;max-width:55%;">${dCheck.footerNote||''}</div><div style="display:flex;align-items:center;gap:12px;"><div style="text-align:center;">${dCheck.signImg?`<img src="${dCheck.signImg}" style="height:38px;display:block;margin:0 auto 2px;">`:'<div style="height:24px;"></div>'}<div style="border-top:1.5px solid #0c243c;padding-top:3px;font-weight:800;font-size:12px;color:#0c243c;">توقيع وختم المختبر</div><div style="font-size:10px;color:#475569;font-weight:700;">Lab Signature & Stamp</div></div><div style="width:50px;height:50px;border:2px double #94a3b8;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:9px;color:#94a3b8;font-weight:bold;">STAMP</div></div></div><div style="border-top:2px solid #0c243c;padding-top:6px;text-align:center;font-size:11px;color:#0c243c;font-weight:700;"><span>Address (العنوان): ${s.address}</span> &nbsp;|&nbsp; <span>Phone (الهاتف): <span dir="ltr">${s.phone}</span></span></div></div></div><script>window.print();<\/script></body></html>`);
       win.document.close();
        return;

    }
    
    const s = JSON.parse(localStorage.getItem('labplus_settings') || '{"labName":"مختبر البتول للتحليلات المرضية والهرمونات","address":"العراق - ذي قار - الغراف","phone":"07800000000"}');
    const d = getReportDesign();
    const c = getCustomTableCfg();
    const panels = (typeof compoundPanels !== 'undefined') ? compoundPanels : {};
    const st = d.tableStyle || '1';
    const isLeft = d.testNameDir !== 'rtl';
    const tblDir = isLeft ? 'ltr' : 'rtl';
    const nameAlign = isLeft ? 'left' : 'right';

    const stylesMap = {
        '1': { tbl: 'border-collapse:collapse;', th: `background:${d.themeColor};color:#fff;padding:8px;`, td: 'padding:8px;border-bottom:1px solid #e2e8f0;', resTd: `color:${d.themeColor};` },
        '2': { tbl: 'border-collapse:collapse;border:1px solid #94a3b8;', th: `background:${d.themeColor};color:#fff;padding:8px;border:1px solid #94a3b8;`, td: 'padding:8px;border:1px solid #cbd5e1;', resTd: `color:${d.themeColor};` },
        '3': { tbl: 'border-collapse:collapse;', th: `background:transparent;color:${d.themeColor};border-bottom:2px solid ${d.themeColor};padding:9px;`, td: 'padding:9px;border-bottom:1px solid #f1f5f9;', resTd: 'color:#0f172a;' },
        '4': { tbl: 'border-collapse:separate;border-spacing:0 6px;', th: `background:${d.themeColor};color:#fff;padding:8px;border-radius:6px;`, td: 'padding:8px;background:#f8fafc;border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;', resTd: `color:${d.themeColor};` },
        '5': { tbl: 'border-collapse:collapse;', th: `background:linear-gradient(90deg,${d.themeColor},#1e293b);color:#fff;padding:9px;`, td: 'padding:8px;border-bottom:1px solid #e2e8f0;', resTd: `color:${d.themeColor};` },
        '6': { tbl: 'border-collapse:collapse;', th: 'background:#0f172a;color:#fff;padding:9px;', td: 'padding:8px;border-bottom:1px solid #cbd5e1;', resTd: 'color:#0f172a;background:#f1f5f9;' },
        '7': { tbl: `border-collapse:collapse;border:3px double ${d.themeColor};`, th: `background:${d.themeColor}18;color:${d.themeColor};border-bottom:2px solid ${d.themeColor};padding:8px;`, td: 'padding:8px;border-bottom:1px dashed #cbd5e1;', resTd: `color:${d.themeColor};` },
        '8': { tbl: 'border-collapse:collapse;', th: `background:${d.themeColor};color:#fff;padding:8px;`, td: 'padding:8px;border-bottom:1px solid #e2e8f0;', resTd: `background:${d.themeColor}15;color:${d.themeColor};border-left:1px solid #cbd5e1;border-right:1px solid #cbd5e1;` },
        '9': { tbl: 'border-collapse:collapse;border-top:2px solid #000;border-bottom:2px solid #000;', th: 'background:#fff;color:#000;border-bottom:1.5px solid #000;padding:7px;', td: 'padding:7px;border-bottom:1px solid #ddd;', resTd: 'color:#000;' },
        '10': { tbl: 'border-collapse:collapse;', th: `background:#f8fafc;color:#1e293b;border-bottom:3px solid ${d.themeColor};padding:10px;`, td: 'padding:10px;border-bottom:1px solid #e2e8f0;', resTd: `color:${d.themeColor};font-size:1.08em;` }
    };

    const bCss = c.borderStyle === 'grid' ? `border:1px solid ${c.borderColor};` : c.borderStyle === 'dashed' ? `border-bottom:1px dashed ${c.borderColor};` : c.borderStyle === 'none' ? 'border:none;' : `border-bottom:1px solid ${c.borderColor};`;
    const cur = st === 'custom'
        ? { tbl: `border-collapse:collapse;border-radius:${c.radius}px;overflow:hidden;`, th: `background:${c.thBg};color:${c.thColor};padding:${c.cellPad}px;`, td: `padding:${c.cellPad}px;${bCss}`, resTd: `background:${c.resBg};color:${c.resColor};` }
        : (stylesMap[st] || stylesMap['1']);

    let rowsHTML = '';
    let idx = 0;
    (v.tests || []).forEach(t => {
        const rowBg = (st === 'custom' && idx % 2 === 1) ? `background:${c.stripeBg};` : '';
        idx++;
        if (panels[t.code]) {
            rowsHTML += `<tr style="background:${d.themeColor}15;"><td colspan="4" style="padding:8px;font-weight:800;color:${d.themeColor};text-align:${nameAlign};">${t.name}</td></tr>`;
            panels[t.code].forEach(sub => {
                const val = document.getElementById(`res-val-${sub.code}`)?.value.trim() || v.results?.[sub.code] || '';
                if (val) rowsHTML += `<tr style="${rowBg}"><td style="${cur.td}text-align:${nameAlign};padding-${nameAlign}:16px;">${sub.name}</td><td style="${cur.td}${cur.resTd}text-align:center;font-weight:800;">${val}</td><td style="${cur.td}text-align:center;">${sub.unit}</td><td style="${cur.td}text-align:center;">${sub.range}</td></tr>`;
            });
        } else {
            const val = document.getElementById(`res-val-${t.code}`)?.value.trim() || v.results?.[t.code] || '-';
            const range = (typeof getEffectiveRange === 'function') ? getEffectiveRange(t, v.gender) : (t.range || '-');
            rowsHTML += `<tr style="${rowBg}"><td style="${cur.td}text-align:${nameAlign};font-weight:bold;">${t.name}</td><td style="${cur.td}${cur.resTd}text-align:center;font-weight:800;">${val}</td><td style="${cur.td}text-align:center;">${t.unit}</td><td style="${cur.td}text-align:center;">${range}</td></tr>`;
        }
    });

    const headFlex = d.headerAlign === 'center' ? 'flex-direction:column;text-align:center;' : (d.headerAlign === 'left' ? 'flex-direction:row-reverse;text-align:left;' : 'justify-content:space-between;text-align:right;');
    const wmSz = d.watermarkSize || 280;
    const wmOp = d.watermarkOpacity || '0.07';
    const wmHTML = d.showWatermark ? (d.logoImg ? `<img src="${d.logoImg}" style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:${wmSz}px;opacity:${wmOp};pointer-events:none;z-index:0;">` : `<div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-15deg);font-size:${Math.round(wmSz/4)}px;font-weight:800;color:${d.themeColor};opacity:${wmOp};pointer-events:none;white-space:nowrap;">${s.labName}</div>`) : '';
    const logoSz = d.logoSize || 60;
    const rawDoc = v.doctor || v.refDoctor || document.getElementById('reg-ref-doctor-select')?.value || '';
const cleanDocName = rawDoc.replace(/^د\.?\s*/, '').trim();
const docDisplay = cleanDocName ? ` | <strong>الدكتور ${cleanDocName} المحترم</strong>` : '';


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
                        <div><strong>المريض:</strong> ${v.name} | <strong>العمر:</strong> ${v.age} | <strong>الجنس:</strong> ${v.gender}${docDisplay}</div>
                        <div><strong>التاريخ:</strong> ${v.date} ${d.showBarcode ? `| <strong>الرمز:</strong> ${v.barcode}` : ''}</div>
                    </div>
                    <table dir="${tblDir}" style="width:100%;${cur.tbl}margin-bottom:20px;font-size:${d.resultSize}px;">
                        <thead><tr>
                            <th style="${cur.th}text-align:${nameAlign};">Test Name</th>
                            <th style="${cur.th}text-align:center;">Result</th>
                            <th style="${cur.th}text-align:center;">Unit</th>
                            <th style="${cur.th}text-align:center;">Ref. Range</th>
                        </tr></thead>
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
    printCustomLabReport({ name: 'أحمد محمد علي (نموذج معاينة)', age: '32', gender: 'ذكر', date: new Date().toISOString().split('T')[0], barcode: 'LAB-123456', tests: [{ code: 'FBS', name: 'Fasting Blood Sugar (FBS)', unit: 'mg/dL', range: '70 - 110' }, { code: 'TSH', name: 'TSH (Thyroid)', unit: 'uIU/mL', range: '0.4 - 4.2' }], results: { 'FBS': '98', 'TSH': '2.35' } });
};
window.syncNowCloud = async function(showMsg = false) {
    const labId = (document.getElementById('fix-lab-id')?.value.trim() || localStorage.getItem('labplus_lab_id') || 'lab_01');
    localStorage.setItem('labplus_lab_id', labId);
    const url = 'https://lab-plus-cloud' + '-default-rtdb.europe-west1' + '.firebasedatabase.app/labs/' + labId + '.json';
    try {
        await fetch(url, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ visits: JSON.parse(localStorage.getItem('labplus_visits') || '[]'), labTests: JSON.parse(localStorage.getItem('labplus_tests') || '[]'), labSettings: JSON.parse(localStorage.getItem('labplus_settings') || '{}'), updatedAt: Date.now() }) });
        if (showMsg) alert('☁️ تم رفع ومزامنة بيانات المختبر (' + labId + ') بنجاح!');
    } catch (e) { if (showMsg) alert('⚠️ تعذر الاتصال بالسحابة.'); }
};

window.pullNowCloud = async function() {
    const labId = (document.getElementById('fix-lab-id')?.value.trim() || localStorage.getItem('labplus_lab_id') || 'lab_01');
    const url = 'https://lab-plus-cloud' + '-default-rtdb.europe-west1' + '.firebasedatabase.app/labs/' + labId + '.json';
    try {
        const res = await fetch(url);
        const data = await res.json();
        if (data && data.visits) { localStorage.setItem('labplus_visits', JSON.stringify(data.visits)); alert('☁️ تم جلب أحدث البيانات!'); location.reload(); }
    } catch (e) { alert('⚠️ تعذر جلب البيانات.'); }
};

window.openAppointmentsDirect = function() {
    let modal = document.getElementById('appt-modal');
    if (modal) modal.remove();
    const appts = JSON.parse(localStorage.getItem('labplus_appointments') || '[]');
    const html = `<div id="appt-modal" class="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-3 overflow-y-auto"><div class="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden my-auto"><div style="background:#16877c;color:#fff;" class="px-6 py-4 flex items-center justify-between"><h3 class="font-bold text-lg">📅 المواعيد والسحب المنزلي</h3><button onclick="document.getElementById('appt-modal').remove()">&times;</button></div><div class="p-5 space-y-3 text-xs"><div class="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border"><input id="f-apt-name" type="text" placeholder="اسم المراجع *" class="border rounded-lg px-3 py-2"><input id="f-apt-phone" type="tel" placeholder="الهاتف" class="border rounded-lg px-3 py-2"><input id="f-apt-date" type="date" class="border rounded-lg px-3 py-2"><input id="f-apt-note" type="text" placeholder="ملاحظة" class="border rounded-lg px-3 py-2"><button onclick="saveFixAppt()" style="background:#0d9488;color:#fff;" class="font-bold py-2 rounded-lg sm:col-span-2">+ حفظ الموعد</button></div><div class="space-y-2 max-h-56 overflow-y-auto">${appts.length === 0 ? '<p class="text-center text-slate-400 py-3">لا توجد مواعيد حالياً.</p>' : appts.map((a, i) => `<div class="p-2.5 bg-white border rounded-xl flex justify-between items-center"><div><p class="font-bold">${a.name} (${a.phone || '-'})</p><p class="text-slate-500">${a.date} | ${a.note}</p></div><button onclick="deleteFixAppt(${i})" class="text-red-500 font-bold">حذف</button></div>`).join('')}</div></div></div></div>`;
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

window.labActiveTimers = JSON.parse(localStorage.getItem('labplus_active_timers') || '[]');
window.openLabTimerDirect = function() {
    let modal = document.getElementById('timer-modal');
    if (modal) modal.remove();
    const html = `<div id="timer-modal" class="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-3 overflow-y-auto"><div class="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden my-auto"><div style="background:#eab308;color:#0f172a;" class="px-6 py-4 flex items-center justify-between"><h3 class="font-bold text-lg">⏱️ مؤقتات التحاليل المخصصة</h3><button onclick="document.getElementById('timer-modal').remove()">&times;</button></div><div class="p-5 space-y-3 text-xs"><div class="bg-slate-50 p-3 rounded-xl border space-y-2"><input id="tm-label" type="text" placeholder="اسم المؤقت أو العينة" class="w-full border rounded-lg px-3 py-2 bg-white font-bold"><div class="grid grid-cols-3 gap-2 text-center"><div><span class="block text-[10px]">ساعات</span><input id="tm-hrs" type="number" value="0" class="w-full border rounded-lg py-1.5 text-center font-bold"></div><div><span class="block text-[10px]">دقائق</span><input id="tm-mins" type="number" value="5" class="w-full border rounded-lg py-1.5 text-center font-bold"></div><div><span class="block text-[10px]">ثوانٍ</span><input id="tm-secs" type="number" value="0" class="w-full border rounded-lg py-1.5 text-center font-bold"></div></div><button type="button" onclick="addCustomLabTimer()" style="background:#0d9488;color:#fff;" class="w-full font-bold py-2.5 rounded-xl">+ تشغيل المؤقت</button></div><div id="tm-list" class="space-y-2 max-h-52 overflow-y-auto"></div></div></div></div>`;
    document.body.insertAdjacentHTML('beforeend', html);
    renderLabTimersUI();
};

window.addCustomLabTimer = function() {
    const totalSec = (Number(document.getElementById('tm-hrs')?.value||0)*3600) + (Number(document.getElementById('tm-mins')?.value||0)*60) + Number(document.getElementById('tm-secs')?.value||0);
    if (totalSec <= 0) { alert('حدد وقتاً أكبر من صفر.'); return; }
    const label = document.getElementById('tm-label')?.value.trim() || ('مؤقت #' + (window.labActiveTimers.length + 1));
    window.labActiveTimers.unshift({ id: Date.now(), label, endAt: Date.now() + totalSec*1000, alerted: false });
    localStorage.setItem('labplus_active_timers', JSON.stringify(window.labActiveTimers));
    if (document.getElementById('tm-label')) document.getElementById('tm-label').value = '';
    renderLabTimersUI();
};

window.renderLabTimersUI = function() {
    const box = document.getElementById('tm-list');
    if (!box) return;
    box.innerHTML = window.labActiveTimers.length === 0 ? '<p class="text-center text-slate-400 py-3">لا توجد مؤقتات نشطة.</p>' : window.labActiveTimers.map((t, idx) => {
        const rem = Math.max(0, Math.floor((t.endAt - Date.now()) / 1000));
        const m = String(Math.floor(rem / 60)).padStart(2, '0'), s = String(rem % 60).padStart(2, '0');
        return `<div class="p-2.5 rounded-xl border ${rem===0?'bg-red-50 border-red-400':'bg-white'} flex justify-between items-center"><div><p class="font-bold">${t.label}</p><p class="font-extrabold text-base ${rem===0?'text-red-600':'text-teal-700'}" dir="ltr">${rem===0?'🔔 انتهى الوقت!':m+':'+s}</p></div><button onclick="window.labActiveTimers.splice(${idx},1);localStorage.setItem('labplus_active_timers',JSON.stringify(window.labActiveTimers));renderLabTimersUI();" class="bg-slate-200 px-2.5 py-1 rounded-lg font-bold">حذف</button></div>`;
    }).join('');
};

setInterval(() => {
    window.labActiveTimers.forEach(t => {
        if (!t.alerted && Date.now() >= t.endAt) {
            t.alerted = true;
            localStorage.setItem('labplus_active_timers', JSON.stringify(window.labActiveTimers));
            alert('🔔 انتهى وقت المؤقت: ' + t.label);
        }
    });
    if (document.getElementById('tm-list')) renderLabTimersUI();
}, 1000);

(function initFixCleanUI() {
    const st = document.createElement('style');
    st.textContent = `
        [id$="-modal"] > div > div:first-child { padding: 16px 20px !important; min-height: 60px !important; display: flex !important; align-items: center !important; justify-content: space-between !important; }
        [id$="-modal"] > div > div:first-child button { background: #ef4444 !important; color: #000000 !important; width: 42px !important; height: 34px !important; border-radius: 8px !important; font-size: 24px !important; font-weight: 900 !important; border: 1.5px solid #991b1b !important; cursor: pointer !important; display: flex !important; align-items: center !important; justify-content: center !important; padding: 0 !important; }
    `;
    document.head.appendChild(st);

    setInterval(() => {
        document.querySelectorAll('button, a').forEach(el => {
            if (el.dataset.fixBound) return;
            const txt = (el.textContent || '').trim();
            if (txt.includes('الإعدادات')) { el.dataset.fixBound = '1'; el.setAttribute('onclick', 'openSettingsScreen(); return false;'); }
            else if (txt.includes('المواعيد')) { el.dataset.fixBound = '1'; el.setAttribute('onclick', 'openAppointmentsDirect(); return false;'); }
            else if (txt.includes('مؤقت')) { el.dataset.fixBound = '1'; el.setAttribute('onclick', 'openLabTimerDirect(); return false;'); }
            else if (txt.includes('باركود') && typeof openBarcodeModal === 'function') { el.dataset.fixBound = '1'; el.setAttribute('onclick', 'openBarcodeModal(); return false;'); }
        });
    }, 500);
})();

// 10. ربط أمر الطباعة العام بالتصميم المخصص وحفظ اسم الطبيب بشكل دائم
document.addEventListener('change', function(e) {
    if (e.target && e.target.id === 'reg-ref-doctor-select') {
        window._lastChosenDoctor = e.target.value;
    }
});

document.addEventListener('click', function(e) {
    const btn = e.target.closest('button');
    if (!btn) return;
    if ((btn.textContent || '').includes('حفظ') && window._lastChosenDoctor) {
        const docName = window._lastChosenDoctor;
        setTimeout(() => {
            const list = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
            const docMap = JSON.parse(localStorage.getItem('labplus_visit_doctors') || '{}');
            if (list.length > 0) {
                list[0].doctor = docName;
                list[0].refDoctor = docName;
                localStorage.setItem('labplus_visits', JSON.stringify(list));
                if (list[0].barcode) docMap[list[0].barcode] = docName;
                if (list[0].name) docMap[list[0].name] = docName;
                localStorage.setItem('labplus_visit_doctors', JSON.stringify(docMap));
            }
            if (typeof visits !== 'undefined' && visits.length > 0) {
                visits[0].doctor = docName;
                visits[0].refDoctor = docName;
            }
            window._lastChosenDoctor = '';
        }, 300);
    }
}, true);

const _origPrintCustom = window.printCustomLabReport;
window.printCustomLabReport = function(v) {
    if (v) {
        const docMap = JSON.parse(localStorage.getItem('labplus_visit_doctors') || '{}');
        v.doctor = v.doctor || v.refDoctor || docMap[v.barcode] || docMap[v.name] || '';
    }
    _origPrintCustom(v);
};

// اعتراض أمر الطباعة القديم وتوجيهه مباشرة للتصميم المخصص للمريض المفتوح
const _origWindowPrint = window.print.bind(window);
window.print = function() {
    const resModal = document.querySelector('#results-modal:not(.hidden), #res-modal:not(.hidden), [id*="result"]:not(.hidden)');
    if (resModal || document.body.classList.contains('printing-report')) {
        const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
        const modalTxt = resModal ? resModal.innerText : document.body.innerText;
        const v = allVisits.find(x => x.name && modalTxt.includes(x.name)) || allVisits[0];
        if (v) {
            printCustomLabReport(v);
            return;
        }
    }
    _origWindowPrint();
};
