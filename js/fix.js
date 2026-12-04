window.getReportDesign = function() {
    return JSON.parse(localStorage.getItem('labplus_report_design') || JSON.stringify({
        themeColor: '#0f766e', paperSize: 'A4', labNameSize: '20', patientSize: '13',
        doctorSize: '12', resultSize: '13', logoSize: '60', headerAlign: 'right', signAlign: 'left',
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
                        <button type="button" onclick="openCustomTableDesigner()" class="w-full bg-amber-600 text-white font-bold py-1.5 rounded-lg text-[11px] shadow">🎨 فتح نافذة تصميم جدول خاص</button>
                    </div>
                    <input id="rp-sub-en" type="text" value="${d.subTitleEn}" placeholder="العنوان الفرعي بالإنجليزية" dir="ltr" class="w-full border rounded-lg px-2.5 py-1.5 bg-white">
                    <input id="rp-director" type="text" value="${d.directorTitle}" placeholder="صفة الموقع" class="w-full border rounded-lg px-2.5 py-1.5 bg-white">
                    <input id="rp-note" type="text" value="${d.footerNote}" placeholder="الملاحظة السفلية" class="w-full border rounded-lg px-2.5 py-1.5 bg-white">
                    <div class="grid grid-cols-3 gap-1.5 bg-white p-2 rounded-lg border">
                        <div><span class="block text-[9px] font-bold">🖼️ شعار المختبر</span><input type="file" accept="image/*" onchange="uploadReportAsset(event,'logoImg')" class="text-[9px] w-full"></div>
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
                    <button type="button" onclick="previewLabReportDesign()" class="w-full bg-indigo-600 text-white font-bold py-2 rounded-lg shadow">👁️ معاينة فورية لشكل الورقة الآن</button>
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
window.openCustomTableDesigner = function() {
    let modal = document.getElementById('tbl-designer-modal');
    if (modal) modal.remove();
    const c = getCustomTableCfg();
    const html = `<div id="tbl-designer-modal" style="z-index:9999;" class="fixed inset-0 bg-slate-900/70 z-[60] flex items-center justify-center p-3 overflow-y-auto"><div class="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden my-auto"><div class="bg-indigo-700 text-white px-5 py-3.5 flex items-center justify-between"><h3 class="font-bold text-base">🎨 مصمم جدول النتائج المخصص</h3><button onclick="document.getElementById('tbl-designer-modal').remove()" class="text-white text-xl font-bold">&times;</button></div><div class="p-4 space-y-3 text-xs"><div class="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border"><div><label class="block text-[10px] font-bold">خلفية رأس الجدول:</label><input id="ct-th-bg" type="color" value="${c.thBg}" class="w-full h-8 rounded border"></div><div><label class="block text-[10px] font-bold">لون نص رأس الجدول:</label><input id="ct-th-col" type="color" value="${c.thColor}" class="w-full h-8 rounded border"></div></div><div class="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border"><div><label class="block text-[10px] font-bold">نوع الحدود:</label><select id="ct-b-style" class="w-full h-8 border rounded-lg px-2 bg-white font-bold"><option value="horizontal" ${c.borderStyle==='horizontal'?'selected':''}>أفقية فقط</option><option value="grid" ${c.borderStyle==='grid'?'selected':''}>شبكة كاملة</option><option value="dashed" ${c.borderStyle==='dashed'?'selected':''}>متقطعة</option><option value="none" ${c.borderStyle==='none'?'selected':''}>بدون حدود</option></select></div><div><label class="block text-[10px] font-bold">لون الحدود:</label><input id="ct-b-col" type="color" value="${c.borderColor}" class="w-full h-8 rounded border"></div></div><div class="grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-xl border"><div><label class="block text-[10px] font-bold">تظليل الصفوف:</label><input id="ct-stripe" type="color" value="${c.stripeBg}" class="w-full h-8 rounded border"></div><div><label class="block text-[10px] font-bold">خلفية النتيجة:</label><input id="ct-res-bg" type="color" value="${c.resBg}" class="w-full h-8 rounded border"></div><div><label class="block text-[10px] font-bold">خط النتيجة:</label><input id="ct-res-col" type="color" value="${c.resColor}" class="w-full h-8 rounded border"></div></div><div class="grid grid-cols-2 gap-2"><div><label class="block text-[10px] font-bold">تباعد الصفوف (px):</label><input id="ct-pad" type="number" value="${c.cellPad}" class="w-full border rounded-lg px-2 py-1.5 text-center font-bold"></div><div><label class="block text-[10px] font-bold">تدوير الزوايا (px):</label><input id="ct-rad" type="number" value="${c.radius}" class="w-full border rounded-lg px-2 py-1.5 text-center font-bold"></div></div><div class="flex gap-2"><button type="button" onclick="saveCustomTableDesign(true)" class="flex-1 bg-indigo-600 text-white font-bold py-2.5 rounded-xl">👁️ حفظ ومعاينة</button><button type="button" onclick="saveCustomTableDesign(false)" class="flex-1 bg-teal-600 text-white font-bold py-2.5 rounded-xl">💾 اعتماد</button></div></div></div></div>`;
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

    const win = window.open('', '_blank');
    win.document.write(`<html lang="ar" dir="rtl"><head><title>تقرير - ${v.name}</title><style>@page{size:${d.paperSize};margin:12mm;}body{font-family:Tahoma,sans-serif;color:#1e293b;margin:0;}</style></head><body>${wmHTML}<div style="position:relative;z-index:1;min-height:92vh;display:flex;flex-direction:column;justify-content:space-between;"><div><div style="display:flex;${headFlex}align-items:center;gap:10px;border-bottom:3px solid ${d.themeColor};padding-bottom:10px;margin-bottom:14px;"><div style="display:flex;align-items:center;gap:10px;">${d.logoImg ? `<img src="${d.logoImg}" style="height:${logoSz}px;width:${logoSz}px;object-fit:contain;border-radius:8px;">` : ''}<div><h2 style="margin:0;color:${d.themeColor};font-size:${d.labNameSize}px;">${s.labName}</h2><p style="margin:2px 0;font-size:11px;color:#475569;">${d.subTitleEn}</p><p style="margin:0;font-size:11px;color:#64748b;">${s.address} | ${s.phone}</p></div></div><div style="background:${d.themeColor};color:#fff;padding:6px 12px;border-radius:8px;font-weight:bold;">Lab+</div></div><div style="background:#f8fafc;border:1px solid #cbd5e1;border-right:4px solid ${d.themeColor};border-radius:8px;padding:10px;margin-bottom:14px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:${d.patientSize}px;"><div><strong>المريض:</strong> ${v.name} | <strong>العمر:</strong> ${v.age} | <strong>الجنس:</strong> ${v.gender}</div><div><strong>التاريخ:</strong> ${v.date} ${d.showBarcode ? `| <strong>الرمز:</strong> ${v.barcode}` : ''}</div></div><table dir="${tblDir}" style="width:100%;${cur.tbl}margin-bottom:20px;font-size:${d.resultSize}px;"><thead><tr><th style="${cur.th}text-align:${nameAlign};">Test Name</th><th style="${cur.th}text-align:center;">Result</th><th style="${cur.th}text-align:center;">Unit</th><th style="${cur.th}text-align:center;">Ref. Range</th></tr></thead><tbody>${rowsHTML}</tbody></table></div><div style="border-top:1px solid #cbd5e1;padding-top:14px;display:flex;justify-content:space-between;align-items:flex-end;font-size:${d.doctorSize}px;"><div style="text-align:right;max-width:60%;">${d.footerNote}</div>${d.showSignature ? `<div style="text-align:center;margin-right:auto;">${d.signImg ? `<img src="${d.signImg}" style="height:45px;display:block;margin:0 auto 4px;">` : '<div style="height:32px;"></div>'}<div style="border-top:1px dashed #64748b;padding-top:4px;min-width:140px;font-weight:bold;">${d.directorTitle}</div></div>` : ''}</div></div><script>window.print();<\/script></body></html>`);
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
// 6. تكبير شريط العنوان في جميع النوافذ وتصميم زر الإغلاق (×) بالأسود داخل مستطيل أحمر
(function styleAllModalsUniformly() {
    const style = document.createElement('style');
    style.textContent = `
        /* تكبير شريط العنوان في جميع النوافذ المنبثقة بالبرنامج */
        [id$="-modal"] > div > div:first-child {
            padding: 16px 20px !important;
            min-height: 60px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
        }
        [id$="-modal"] > div > div:first-child h3 {
            font-size: 17px !important;
            font-weight: 800 !important;
        }

        /* ضمان وضوح خلفيات النوافذ والأزرار */
        #settings-modal > div > div:first-child { background: #1e293b !important; color: #ffffff !important; }
        #tbl-designer-modal > div > div:first-child { background: #3730a3 !important; color: #ffffff !important; }
        #appt-modal > div > div:first-child { background: #0f766e !important; color: #ffffff !important; }
        #settings-modal button.bg-indigo-600, #tbl-designer-modal button.bg-indigo-600 { background: #4f46e5 !important; color: #ffffff !important; }
        #settings-modal button.bg-amber-600 { background: #d97706 !important; color: #ffffff !important; }
        #settings-modal button.bg-sky-600 { background: #0284c7 !important; color: #ffffff !important; }
        #settings-modal button.bg-teal-600, #tbl-designer-modal button.bg-teal-600, #appt-modal button.bg-teal-600 { background: #0d9488 !important; color: #ffffff !important; }

        /* زر الإغلاق (×) باللون الأسود العريض داخل مستطيل أحمر في جميع النوافذ */
        [id$="-modal"] > div > div:first-child button {
            background: #ef4444 !important;
            color: #000000 !important;
            width: 42px !important;
            height: 34px !important;
            border-radius: 8px !important;
            font-size: 24px !important;
            font-weight: 900 !important;
            line-height: 1 !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            cursor: pointer !important;
            border: 1.5px solid #991b1b !important;
            box-shadow: 0 2px 5px rgba(0,0,0,0.25) !important;
            padding: 0 !important;
        }
        [id$="-modal"] > div > div:first-child button:hover {
            background: #dc2626 !important;
        }
    `;
    document.head.appendChild(style);
})();

// 7. تفعيل شريط البحث العلوي + وضع أيقونة المكبر في الجانب الأيسر
(function setupTopSearchBar() {
    function run() {
        const input = document.querySelector('header input');
        if (!input || document.getElementById('top-search-results')) return;

        // إعادة تنسيق حاوية البحث لوضع المكبر في الجانب الأيسر داخل الحقل
        const wrap = input.parentElement;
        wrap.style.cssText = 'position:relative;display:flex;align-items:center;width:100%;';
        input.style.cssText = 'width:100%;padding:8px 14px 8px 38px;border:1px solid #cbd5e1;border-radius:12px;background:#f8fafc;font-size:13px;outline:none;';

        // إخفاء أيقونة المكبر القديمة إن وجدت وإضافة أيقونة مكبر أنيقة في اليسار
        wrap.querySelectorAll('i, svg, span').forEach(el => el.style.display = 'none');
        const glass = document.createElement('span');
        glass.innerHTML = '🔍';
        glass.style.cssText = 'position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:15px;pointer-events:none;opacity:0.7;';
        wrap.appendChild(glass);

        // إنشاء قائمة النتائج المنسدلة
        const dropdown = document.createElement('div');
        dropdown.id = 'top-search-results';
        dropdown.style.cssText = 'position:absolute;top:110%;right:0;left:0;background:#ffffff;border:1px solid #94a3b8;border-radius:12px;box-shadow:0 12px 30px rgba(0,0,0,0.2);z-index:99999;max-height:320px;overflow-y:auto;display:none;padding:6px;';
        wrap.appendChild(dropdown);

        const doFilter = () => {
            const q = input.value.trim().toLowerCase();
            if (!q) { dropdown.style.display = 'none'; return; }

            // قراءة المرضى من الذاكرة أو المتغير العام
            let list = [];
            try { list = JSON.parse(localStorage.getItem('labplus_visits') || '[]'); } catch(e) {}
            if ((!list || list.length === 0) && typeof visits !== 'undefined') list = visits;

            const matches = list.filter(v =>
                (v.name || '').toLowerCase().includes(q) ||
                (v.barcode || '').toLowerCase().includes(q) ||
                (v.phone || '').includes(q)
            );

            if (matches.length === 0) {
                dropdown.innerHTML = '<p style="text-align:center;color:#64748b;padding:12px;font-size:12px;margin:0;">لا يوجد مريض مطابق لهذا الاسم أو الباركود.</p>';
            } else {
                dropdown.innerHTML = matches.map(v => `
                    <div style="padding:9px 10px;border-bottom:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;">
                        <div>
                            <div style="font-weight:bold;color:#0f172a;">${v.name} <span style="color:#64748b;font-weight:normal;">(${v.age || '-'} سنة)</span></div>
                            <div style="font-size:11px;color:#0f766e;">${v.barcode || ''} | ${v.date || ''}</div>
                        </div>
                        <div style="display:flex;gap:5px;">
                            <button type="button" onclick="const found=(JSON.parse(localStorage.getItem('labplus_visits')||'[]')).find(x=>x.id===${v.id});if(found)printCustomLabReport(found);document.getElementById('top-search-results').style.display='none';" style="background:#0d9488;color:#fff;border:none;padding:6px 10px;border-radius:7px;font-weight:bold;cursor:pointer;">📄 التقرير</button>
                            <button type="button" onclick="if(typeof printPatientReceipt==='function')printPatientReceipt(${v.id});document.getElementById('top-search-results').style.display='none';" style="background:#334155;color:#fff;border:none;padding:6px 8px;border-radius:7px;font-weight:bold;cursor:pointer;">🧾 وصل</button>
                        </div>
                    </div>
                `).join('');
            }
            dropdown.style.display = 'block';
        };

        input.addEventListener('input', doFilter);
        input.addEventListener('keyup', doFilter);
        input.addEventListener('focus', doFilter);

        document.addEventListener('click', (e) => {
            if (!wrap.contains(e.target)) dropdown.style.display = 'none';
        });
    }

    setTimeout(run, 300);
})();

// 9. نظام مؤقتات التحاليل المتعددة والمخصصة (Multi Custom Timers)
window.labActiveTimers = JSON.parse(localStorage.getItem('labplus_active_timers') || '[]');

window.saveTimersState = function() {
    localStorage.setItem('labplus_active_timers', JSON.stringify(window.labActiveTimers));
};

window.openLabTimerDirect = function() {
    let modal = document.getElementById('timer-modal');
    if (modal) modal.remove();

    const html = `
    <div id="timer-modal" class="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-3 overflow-y-auto">
        <div class="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden my-auto">
            <div style="background:#eab308;color:#0f172a;" class="px-6 py-4 flex items-center justify-between">
                <h3 class="font-bold text-lg">⏱️ مؤقتات التحاليل المخصصة | Lab+</h3>
                <button onclick="document.getElementById('timer-modal').remove()">&times;</button>
            </div>
            <div class="p-5 space-y-3 text-xs">
                <div class="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2.5">
                    <div>
                        <label class="block text-[11px] font-bold text-slate-700 mb-1">اسم المؤقت / التحليل / رقم العينة:</label>
                        <input id="tm-label" type="text" placeholder="مثال: ESR عينة 12 أو حضانة بكتيريا..." class="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white font-bold">
                    </div>

                    <div>
                        <span class="block text-[10px] font-bold text-slate-500 mb-1">أوقات سريعة جاهزة:</span>
                        <div class="grid grid-cols-4 gap-1.5">
                            <button type="button" onclick="addLabTimerSeconds(300)" style="background:#d97706;color:#fff;" class="font-bold py-1.5 rounded-lg">5 د</button>
                            <button type="button" onclick="addLabTimerSeconds(600)" style="background:#d97706;color:#fff;" class="font-bold py-1.5 rounded-lg">10 د</button>
                            <button type="button" onclick="addLabTimerSeconds(900)" style="background:#d97706;color:#fff;" class="font-bold py-1.5 rounded-lg">15 د</button>
                            <button type="button" onclick="addLabTimerSeconds(3600)" style="background:#d97706;color:#fff;" class="font-bold py-1.5 rounded-lg">60 د</button>
                        </div>
                    </div>

                    <div class="bg-white p-2.5 rounded-lg border border-slate-200 space-y-2">
                        <span class="block text-[11px] font-extrabold text-teal-800">🎛️ ضبط مؤقت مخصص (ساعة : دقيقة : ثانية):</span>
                        <div class="grid grid-cols-3 gap-2 text-center">
                            <div>
                                <span class="block text-[10px] text-slate-500">ساعات</span>
                                <input id="tm-hrs" type="number" min="0" max="48" value="0" class="w-full border border-slate-300 rounded-lg py-1.5 text-center font-bold text-sm">
                            </div>
                            <div>
                                <span class="block text-[10px] text-slate-500">دقائق</span>
                                <input id="tm-mins" type="number" min="0" max="59" value="5" class="w-full border border-slate-300 rounded-lg py-1.5 text-center font-bold text-sm">
                            </div>
                            <div>
                                <span class="block text-[10px] text-slate-500">ثوانٍ</span>
                                <input id="tm-secs" type="number" min="0" max="59" value="0" class="w-full border border-slate-300 rounded-lg py-1.5 text-center font-bold text-sm">
                            </div>
                        </div>
                        <button type="button" onclick="addCustomLabTimer()" style="background:#0d9488;color:#ffffff;" class="w-full font-bold py-2.5 rounded-xl shadow text-xs">+ إضافة وتشغيل المؤقت المسمّى</button>
                    </div>
                </div>

                <div class="flex items-center justify-between pt-1">
                    <span class="font-extrabold text-slate-700">المؤقتات النشطة حالياً (<span id="tm-count">0</span>):</span>
                    <button type="button" onclick="window.labActiveTimers=[];saveTimersState();renderLabTimersUI();" class="text-red-600 font-bold text-[11px]">مسح الكل</button>
                </div>
                <div id="tm-list" class="space-y-2 max-h-56 overflow-y-auto"></div>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
    renderLabTimersUI();
};

window.addCustomLabTimer = function() {
    const h = Number(document.getElementById('tm-hrs')?.value || 0);
    const m = Number(document.getElementById('tm-mins')?.value || 0);
    const s = Number(document.getElementById('tm-secs')?.value || 0);
    const totalSec = (h * 3600) + (m * 60) + s;
    if (totalSec <= 0) { alert('يرجى تحديد وقت أكبر من صفر (ساعة أو دقيقة أو ثانية).'); return; }
    addLabTimerSeconds(totalSec);
};

window.addLabTimerSeconds = function(totalSec) {
    const rawLabel = document.getElementById('tm-label')?.value.trim();
    const label = rawLabel || ('مؤقت رقم #' + (window.labActiveTimers.length + 1));
    window.labActiveTimers.unshift({
        id: Date.now() + Math.random(),
        label: label,
        endAt: Date.now() + (totalSec * 1000),
        alerted: false
    });
    saveTimersState();
    if (document.getElementById('tm-label')) document.getElementById('tm-label').value = '';
    renderLabTimersUI();
};

window.renderLabTimersUI = function() {
    const box = document.getElementById('tm-list');
    const cnt = document.getElementById('tm-count');
    if (cnt) cnt.textContent = window.labActiveTimers.length;
    if (!box) return;

    if (window.labActiveTimers.length === 0) {
        box.innerHTML = '<p class="text-center text-slate-400 py-4 bg-slate-50 rounded-xl">لا توجد مؤقتات نشطة. اكتب اسم التحليل واضبط الوقت أعلاه لإضافة مؤقت.</p>';
        return;
    }

    box.innerHTML = window.labActiveTimers.map((t, idx) => {
        const rem = Math.max(0, Math.floor((t.endAt - Date.now()) / 1000));
        const hrs = Math.floor(rem / 3600);
        const mins = String(Math.floor((rem % 3600) / 60)).padStart(2, '0');
        const secs = String(rem % 60).padStart(2, '0');
        const timeStr = hrs > 0 ? `${String(hrs).padStart(2, '0')}:${mins}:${secs}` : `${mins}:${secs}`;
        const done = rem === 0;

        return `
        <div class="p-3 rounded-xl border ${done ? 'bg-red-50 border-red-400 animate-pulse' : 'bg-white border-slate-200 shadow-sm'} flex items-center justify-between gap-2">
            <div>
                <p class="font-extrabold text-slate-800 text-xs">${t.label}</p>
                <p class="font-extrabold text-lg ${done ? 'text-red-600' : 'text-teal-700'} mt-0.5" dir="ltr">${done ? '🔔 انتهى الوقت!' : timeStr}</p>
            </div>
            <button type="button" onclick="window.labActiveTimers.splice(${idx},1);saveTimersState();renderLabTimersUI();" style="background:#e2e8f0;color:#1e293b;" class="font-bold px-3 py-1.5 rounded-lg text-xs">حذف</button>
        </div>`;
    }).join('');
};

setInterval(() => {
    let changed = false;
    window.labActiveTimers.forEach(t => {
        if (!t.alerted && Date.now() >= t.endAt) {
            t.alerted = true;
            changed = true;
            saveTimersState();
            try {
                const ctx = new (window.AudioContext || window.webkitAudioContext)();
                const osc = ctx.createOscillator();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(880, ctx.currentTime);
                osc.connect(ctx.destination);
                osc.start();
                osc.stop(ctx.currentTime + 0.7);
            } catch (e) {}
            alert('🔔 تنبيه المختبر: انتهى وقت المؤقت الخاص بـ (' + t.label + ')!');
        }
    });
    if (document.getElementById('tm-list') && (window.labActiveTimers.length > 0 || changed)) {
        renderLabTimersUI();
    }
}, 1000);

setTimeout(() => {
    document.querySelectorAll('button, a').forEach(el => {
        if ((el.textContent || '').includes('مؤقت')) {
            el.removeAttribute('onclick');
            el.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                openLabTimerDirect();
            });
        }
    });
}, 400);

};

// 10. لوحة الإحصائيات والتحليلات الاحترافية الشاملة (Pro Analytics + Test Search)
window.searchSpecificTestStats = function() {
    const q = (document.getElementById('stats-test-search')?.value || '').trim().toLowerCase();
    const resBox = document.getElementById('stats-search-result');
    if (!resBox) return;
    if (!q) { resBox.innerHTML = ''; return; }

    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    const found = {};
    allVisits.forEach(v => {
        (v.tests || []).forEach(t => {
            if ((t.name || '').toLowerCase().includes(q) || (t.code || '').toLowerCase().includes(q)) {
                if (!found[t.name]) found[t.name] = { count: 0, rev: 0 };
                found[t.name].count += 1;
                found[t.name].rev += (Number(t.price) || 0);
            }
        });
    });

    const entries = Object.entries(found);
    resBox.innerHTML = entries.length === 0
        ? '<p style="text-align:center;color:#94a3b8;font-size:11px;padding:6px;">لم يُعمل هذا التحليل في السجلات بعد.</p>'
        : entries.map(([name, info]) => `
            <div style="background:#e0f2fe;border:1px solid #7dd3fc;padding:8px 10px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
                <strong style="color:#0369a1;">${name}</strong>
                <span style="font-weight:800;color:#0f172a;">عُمل ${info.count} مرة | ${info.rev.toLocaleString()} د.ع</span>
            </div>
        `).join('');
};

window.openStatsScreenDirect = function(period = 'all') {
    const sb = document.getElementById('sidebar');
    if (sb && !sb.classList.contains('translate-x-full')) sb.classList.add('translate-x-full');
    document.getElementById('mobile-overlay')?.classList.add('hidden');

    let modal = document.getElementById('stats-modal');
    if (modal) modal.remove();

    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    const allExpenses = JSON.parse(localStorage.getItem('labplus_expenses') || '[]');
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    const filterByDate = (dateStr) => {
        if (!dateStr || period === 'all') return true;
        if (period === 'today') return dateStr === todayStr;
        const diffDays = (now - new Date(dateStr)) / (1000 * 60 * 60 * 24);
        if (period === 'week') return diffDays <= 7;
        if (period === 'month') return diffDays <= 30;
        return true;
    };

    const visitsList = allVisits.filter(v => filterByDate(v.date));
    const expList = allExpenses.filter(e => filterByDate(e.date));

    const totalRev = visitsList.reduce((s, v) => s + (Number(v.finalTotal) || 0), 0);
    const totalExp = expList.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const netProfit = totalRev - totalExp;
    const avgTicket = visitsList.length > 0 ? Math.round(totalRev / visitsList.length) : 0;

    const completed = visitsList.filter(v => v.status === 'Completed').length;
    const compRate = visitsList.length > 0 ? Math.round((completed / visitsList.length) * 100) : 0;
    const males = visitsList.filter(v => v.gender === 'ذكر').length;
    const females = visitsList.filter(v => v.gender === 'أنثى').length;

    const last7 = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const ds = d.toISOString().split('T')[0];
        const dayRev = allVisits.filter(v => v.date === ds).reduce((s, v) => s + (Number(v.finalTotal) || 0), 0);
        last7.push({ label: ds.slice(5), rev: dayRev });
    }
    const maxRev = Math.max(...last7.map(x => x.rev), 1000);

    const testStats = {};
    visitsList.forEach(v => {
        (v.tests || []).forEach(t => {
            if (!testStats[t.name]) testStats[t.name] = { count: 0, rev: 0 };
            testStats[t.name].count += 1;
            testStats[t.name].rev += (Number(t.price) || 0);
        });
    });
    const topTests = Object.entries(testStats).sort((a, b) => b[1].count - a[1].count).slice(0, 5);
        const tabBtn = (key, label) => `<button type="button" onclick="openStatsScreenDirect('${key}')" style="background:${period===key?'#0f766e':'#f1f5f9'};color:${period===key?'#ffffff':'#334155'};padding:6px 12px;border-radius:8px;font-weight:bold;border:none;cursor:pointer;">${label}</button>`;

    const html = `
    <div id="stats-modal" style="position:fixed;inset:0;background:rgba(15,23,42,0.65);z-index:9999;display:flex;align-items:center;justify-content:center;padding:12px;overflow-y:auto;">
        <div style="background:#ffffff;border-radius:18px;width:100%;max-width:560px;box-shadow:0 20px 40px rgba(0,0,0,0.25);overflow:hidden;margin:auto;">
            <div style="background:linear-gradient(135deg,#0f766e,#115e59);color:#ffffff;">
                <h3>📊 لوحة الإحصائيات والتحليلات الذكية</h3>
                <button onclick="document.getElementById('stats-modal').remove()">&times;</button>
            </div>

            <div style="padding:16px;max-height:82vh;overflow-y:auto;font-size:12px;" class="space-y-3">
                <div style="display:flex;gap:6px;justify-content:center;background:#f8fafc;padding:6px;border-radius:10px;border:1px solid #e2e8f0;">
                    ${tabBtn('today', 'اليوم')}
                    ${tabBtn('week', 'آخر 7 أيام')}
                    ${tabBtn('month', 'هذا الشهر')}
                    ${tabBtn('all', 'الإجمالي الكلي')}
                </div>

                <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
                    <div style="background:#f0fdfa;border:1px solid #99f6e4;padding:10px;border-radius:12px;">
                        <span style="color:#475569;display:block;font-size:11px;">💰 إجمالي الإيرادات:</span>
                        <strong style="font-size:16px;color:#0f766e;">${totalRev.toLocaleString()} د.ع</strong>
                    </div>
                    <div style="background:#eff6ff;border:1px solid #bfdbfe;padding:10px;border-radius:12px;">
                        <span style="color:#475569;display:block;font-size:11px;">📈 صافي الربح (بعد المصاريف):</span>
                        <strong style="font-size:16px;color:#1d4ed8;">${netProfit.toLocaleString()} د.ع</strong>
                    </div>
                    <div style="background:#fefce8;border:1px solid #fef08a;padding:10px;border-radius:12px;">
                        <span style="color:#475569;display:block;font-size:11px;">🧾 متوسط فاتورة المراجع:</span>
                        <strong style="font-size:15px;color:#a16207;">${avgTicket.toLocaleString()} د.ع</strong>
                    </div>
                    <div style="background:#f8fafc;border:1px solid #cbd5e1;padding:10px;border-radius:12px;">
                        <span style="color:#475569;display:block;font-size:11px;">✅ نسبة إنجاز النتائج:</span>
                        <strong style="font-size:15px;color:#0f172a;">${compRate}% (${completed}/${visitsList.length})</strong>
                    </div>
                </div>

                <div style="background:#f8fafc;border:1px solid #e2e8f0;padding:12px;border-radius:12px;">
                    <p style="font-weight:800;color:#1e293b;margin-bottom:10px;">📅 أداء الإيرادات اليومية (آخر 7 أيام):</p>
                    <div style="display:flex;align-items:flex-end;justify-content:space-between;height:95px;gap:6px;padding-top:10px;">
                        ${last7.map(d => {
                            const h = Math.max(8, Math.round((d.rev / maxRev) * 75));
                            return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;">
                                <span style="font-size:9px;color:#0f766e;font-weight:bold;">${d.rev > 0 ? Math.round(d.rev/1000)+'k' : '0'}</span>
                                <div style="width:100%;max-width:28px;height:${h}px;background:#0d9488;border-radius:6px 6px 2px 2px;"></div>
                                <span style="font-size:9px;color:#64748b;" dir="ltr">${d.label}</span>
                            </div>`;
                        }).join('')}
                    </div>
                </div>

                <div style="background:#ffffff;border:1px solid #e2e8f0;padding:10px 12px;border-radius:12px;display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-weight:800;color:#334155;">👥 توزيع المراجعين:</span>
                    <div style="display:flex;gap:10px;font-weight:bold;">
                        <span style="color:#0284c7;">👨 ذكور: ${males}</span>
                        <span style="color:#db2777;">👩 إناث: ${females}</span>
                    </div>
                </div>

                <div style="background:#f8fafc;border:1px solid #e2e8f0;padding:12px;border-radius:12px;">
                    <p style="font-weight:800;color:#1e293b;margin-bottom:8px;">🔍 استعلام عن عدد مرات عمل أي تحليل:</p>
                    <input id="stats-test-search" type="text" oninput="searchSpecificTestStats()" placeholder="اكتب اسم التحليل (مثلاً: CBC أو TSH أو Vit D)..." style="width:100%;border:1px solid #cbd5e1;border-radius:8px;padding:8px 10px;margin-bottom:8px;background:#ffffff;font-weight:bold;">
                    <div id="stats-search-result"></div>

                    <p style="font-weight:800;color:#1e293b;margin:10px 0 8px;">🏆 أكثر 5 تحاليل طلباً وإيراداً:</p>
                    ${topTests.length === 0 ? '<p style="text-align:center;color:#94a3b8;padding:8px;">لا توجد بيانات في هذه الفترة.</p>' :
                    topTests.map(([name, info], i) => `
                        <div style="display:flex;justify-content:space-between;align-items:center;background:#ffffff;padding:7px 10px;border-radius:8px;border:1px solid #f1f5f9;margin-bottom:5px;">
                            <span style="font-weight:bold;color:#0f172a;">${i + 1}. ${name}</span>
                            <div style="display:flex;gap:6px;align-items:center;">
                                <span style="font-size:11px;color:#64748b;">${info.rev.toLocaleString()} د.ع</span>
                                <span style="background:#ccfbf1;color:#0f766e;font-weight:800;padding:2px 8px;border-radius:99px;">${info.count} مرة</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
};

setTimeout(() => {
    document.querySelectorAll('button, a').forEach(el => {
        if ((el.textContent || '').includes('الإحصائيات')) {
            el.removeAttribute('onclick');
            el.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                openStatsScreenDirect('all');
            });
        }
    });
}, 400);

// اعتراض أي استدعاء للإحصائيات وتوجيهه فوراً للوحة الإحصائيات الاحترافية
const origOpenFeatureForStats = window.openFeature;
window.openFeature = function(name) {
    if (name && name.includes('الإحصائيات')) {
        openStatsScreenDirect('all');
        return;
    }
    if (typeof origOpenFeatureForStats === 'function') origOpenFeatureForStats(name);
};
