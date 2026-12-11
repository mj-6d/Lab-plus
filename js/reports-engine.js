// 1. محرك رسم الباركود الرسومي SVG
window.generateBarcodeSVGString = function(code) {
    const clean = String(code || 'LP000000').trim();
    let bars = '', x = 4;
    for (let i = 0; i < clean.length; i++) {
        const c = clean.charCodeAt(i);
        const w1 = (c % 3) + 1.4, w2 = ((c >> 2) % 2) + 1.4;
        bars += `<rect x="${x}" y="0" width="${w1}" height="28" fill="#0f172a"/>`; x += w1 + 1.8;
        bars += `<rect x="${x}" y="0" width="${w2}" height="28" fill="#0f172a"/>`; x += w2 + 2.2;
    }
    return `<div style="display:inline-flex;flex-direction:column;align-items:center;"><svg width="${x+4}" height="30" viewBox="0 0 ${x+4} 30">${bars}</svg><span style="font-family:monospace;font-size:10px;font-weight:bold;letter-spacing:1px;" dir="ltr">${clean}</span></div>`;
};

// 2. حفظ النتائج وتغيير الحالة إلى (مكتمل)
window.saveCurrentResultsToStorage = function() {
    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    if (!allVisits.length) return null;
    const modals = Array.from(document.querySelectorAll('.fixed, [id*="modal"]')).filter(el => !el.classList.contains('hidden') && el.offsetParent !== null);
    const txt = modals.map(m => m.innerText).join(' ');
    const bc = txt.match(/LP\d+/);
    let v = (bc ? allVisits.find(x => x.barcode === bc[0]) : null) || allVisits.find(x => x.name && txt.includes(x.name)) || allVisits[0];

    if (!v.results) v.results = {};
    const box = modals[modals.length - 1] || document;
    box.querySelectorAll('input, select, textarea').forEach(inp => {
        if (['hidden','checkbox','search'].includes(inp.type)) return;
        const code = (inp.id || inp.name || '').replace('res-val-', '').trim();
        const val = (inp.value || '').trim();
        if (code && val !== '') v.results[code] = val;
    });
    v.status = 'Completed';
    localStorage.setItem('labplus_visits', JSON.stringify(allVisits));
    if (typeof visits !== 'undefined' && Array.isArray(visits)) {
        const i = visits.findIndex(x => Number(x.id) === Number(v.id));
        if (i !== -1) visits[i] = v;
    }
    if (typeof renderVisits === 'function') renderVisits();
    else if (typeof updateDashboard === 'function') updateDashboard();
    return v;
};

// 3. توحيد أزرار الحفظ والطباعة والباركود
window.triggerCustomPrintForCurrent = function(visitId = null) {
    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    const docMap = JSON.parse(localStorage.getItem('labplus_visit_doctors') || '{}');
    let v = visitId ? allVisits.find(x => Number(x.id) === Number(visitId)) : saveCurrentResultsToStorage();
    if (!v && allVisits.length) v = allVisits[0];
    if (v) {
        v.doctor = v.doctor || v.refDoctor || docMap[v.barcode] || docMap[v.name] || document.getElementById('reg-ref-doctor-select')?.value || '';
        if (typeof printCustomLabReport === 'function') printCustomLabReport(v);
    }
};

document.addEventListener('click', function(e) {
    const btn = e.target.closest('button');
    if (!btn) return;
    const txt = (btn.textContent || '').trim();
    const isSave = txt.includes('حفظ النتائج') || txt.includes('حفظ النتيجة') || txt.includes('حفظ وطباعة') || txt.includes('حفظ و طباعة');
    const isPrint = txt.includes('طباعة') && !txt.includes('وصل') && !txt.includes('باركود') && !isSave;

    if (isSave || isPrint) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const saved = saveCurrentResultsToStorage();
        if (txt.includes('طباعة') && saved) triggerCustomPrintForCurrent(saved.id);
        else {
            btn.closest('.fixed, [id*="modal"]')?.classList.add('hidden');
            alert('✅ تم حفظ النتائج وتغيير حالة المريض إلى (مكتمل) بنجاح!');
        }
    }
}, true);

window.printVisit = window.printReport = id => triggerCustomPrintForCurrent(id);
window.printCustomReport = v => triggerCustomPrintForCurrent(typeof v === 'object' && v ? v.id : v);

// 4. نافذة توليد وطباعة باركود العينات
window.openBarcodeModal = function() {
    document.getElementById('barcode-custom-modal')?.remove();
    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    document.body.insertAdjacentHTML('beforeend', `<div id="barcode-custom-modal" style="position:fixed;inset:0;background:rgba(15,23,42,0.65);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;"><div style="background:#fff;border-radius:18px;width:100%;max-width:440px;overflow:hidden;"><div style="background:#1e293b;color:#fff;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;"><h3 style="margin:0;font-size:16px;">🏷️ توليد وطباعة باركود العينات</h3><button onclick="document.getElementById('barcode-custom-modal').remove()" style="background:#ef4444;color:#000;width:36px;height:30px;border-radius:8px;font-weight:900;">&times;</button></div><div style="padding:16px;" class="space-y-3"><select id="bc-visit-select" onchange="renderSelectedBarcodePreview()" style="width:100%;">${allVisits.map(v => `<option value="${v.id}">${v.name} — (${v.barcode||'LP'+String(v.id).slice(-5)})</option>`).join('')}</select><div id="bc-preview-card" style="border:2px dashed #94a3b8;border-radius:12px;padding:14px;text-align:center;background:#fff;"><p id="bc-pat-title" style="font-weight:800;margin:0 0 8px;"></p><div id="bc-visual-wrap"></div><p id="bc-tests-sub" style="font-size:11px;color:#475569;margin:8px 0 0;font-weight:bold;"></p></div><button type="button" onclick="const w=window.open('','_blank');w.document.write('<html dir=rtl><body style=text-align:center;font-family:Tahoma>'+document.getElementById('bc-preview-card').innerHTML+'<script>window.print()<\\/script></body></html>');w.document.close();" style="width:100%;background:#0f766e;color:#fff;padding:11px;border-radius:10px;font-weight:bold;">🖨️ طباعة ملصق الباركود</button></div></div></div>`);
    renderSelectedBarcodePreview();
};
window.renderSelectedBarcodePreview = function() {
    const vid = Number(document.getElementById('bc-visit-select')?.value);
    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    const v = allVisits.find(x => Number(x.id) === vid) || allVisits[0];
    if (!v) return;
    const code = v.barcode || ('LP' + String(v.id).slice(-6));
    document.getElementById('bc-pat-title').textContent = `${v.name} (${String(v.age||'-').replace(/سنة/g,'').trim()} سنة / ${v.gender||'-'})`;
    document.getElementById('bc-tests-sub').textContent = (v.tests || []).map(t => t.code || t.name).join(' - ');
    document.getElementById('bc-visual-wrap').innerHTML = generateBarcodeSVGString(code);
};
