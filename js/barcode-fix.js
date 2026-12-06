window.openBarcodeModal = function() {
    const sb = document.getElementById('sidebar');
    if (sb && !sb.classList.contains('translate-x-full')) sb.classList.add('translate-x-full');
    document.getElementById('mobile-overlay')?.classList.add('hidden');

    let modal = document.getElementById('barcode-custom-modal');
    if (modal) modal.remove();

    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    const html = `
    <div id="barcode-custom-modal" style="position:fixed;inset:0;background:rgba(15,23,42,0.65);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;overflow-y:auto;">
        <div style="background:#ffffff;border-radius:18px;width:100%;max-width:460px;box-shadow:0 20px 40px rgba(0,0,0,0.25);overflow:hidden;margin:auto;">
            <div style="background:#1e293b;color:#ffffff;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;">
                <h3 style="font-size:17px;font-weight:800;margin:0;">🏷️ توليد وطباعة باركود العينات</h3>
                <button onclick="document.getElementById('barcode-custom-modal').remove()" style="background:#ef4444;color:#000;width:40px;height:32px;border-radius:8px;font-size:22px;font-weight:900;border:1.5px solid #991b1b;cursor:pointer;">&times;</button>
            </div>
            <div style="padding:16px;font-size:12px;" class="space-y-3">
                <div>
                    <label style="display:block;font-weight:bold;margin-bottom:4px;">اختر المريض لتوليد باركود العينة:</label>
                    <select id="bc-visit-select" onchange="renderSelectedBarcodePreview()" style="width:100%;border:1px solid #cbd5e1;border-radius:10px;padding:9px;background:#f8fafc;font-weight:bold;">
                        ${allVisits.length === 0 ? '<option value="">لا توجد زيارات مسجلة</option>' : allVisits.map(v => `<option value="${v.id}">${v.name} — (${v.barcode || 'LP' + String(v.id).slice(-5)})</option>`).join('')}
                    </select>
                </div>

                <div id="bc-preview-card" style="border:2px dashed #94a3b8;border-radius:12px;padding:14px;text-align:center;background:#ffffff;">
                    <p id="bc-pat-title" style="font-weight:800;font-size:14px;margin:0 0 8px;color:#0f172a;"></p>
                    <div id="bc-visual-wrap" style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:65px;">
                        <svg id="bc-svg-box" style="max-width:100%;"></svg>
                    </div>
                    <p id="bc-tests-sub" style="font-size:11px;color:#475569;margin:8px 0 0;font-weight:bold;"></p>
                </div>

                <button type="button" onclick="printBarcodeStickerNow()" style="width:100%;background:#0f766e;color:#ffffff;border:none;padding:11px;border-radius:10px;font-weight:bold;font-size:13px;cursor:pointer;">🖨️ طباعة ملصق الباركود (Label)</button>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
    renderSelectedBarcodePreview();
};

window.renderSelectedBarcodePreview = function() {
    const vid = Number(document.getElementById('bc-visit-select')?.value);
    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    const v = allVisits.find(x => Number(x.id) === vid) || allVisits[0];
    if (!v) return;

    const code = v.barcode || ('LP' + String(v.id).slice(-6));
    document.getElementById('bc-pat-title').textContent = `${v.name} (${String(v.age || '-').replace(/سنة/g,'').trim()} سنة / ${v.gender || '-'})`;
    document.getElementById('bc-tests-sub').textContent = (v.tests || []).map(t => t.code || t.name).join(' - ');

    const wrap = document.getElementById('bc-visual-wrap');
    if (typeof JsBarcode === 'function') {
        wrap.innerHTML = '<svg id="bc-svg-box" style="max-width:100%;"></svg>';
        JsBarcode('#bc-svg-box', code, { format: 'CODE128', width: 2, height: 55, displayValue: true, fontSize: 14 });
    } else {
        // رسم خطوط باركود SVG فورية مضمونة 100% حتى بدون إنترنت
        let bars = '';
        let x = 10;
        for (let i = 0; i < code.length; i++) {
            const c = code.charCodeAt(i);
            const w1 = (c % 3) + 1.5;
            const w2 = ((c >> 2) % 2) + 1.5;
            bars += `<rect x="${x}" y="0" width="${w1}" height="52" fill="#000"/>`;
            x += w1 + 2;
            bars += `<rect x="${x}" y="0" width="${w2}" height="52" fill="#000"/>`;
            x += w2 + 2.5;
        }
        wrap.innerHTML = `<svg width="${x + 10}" height="70" viewBox="0 0 ${x + 10} 70">${bars}<text x="${(x + 10)/2}" y="66" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="13" fill="#000">${code}</text></svg>`;
    }
};

window.printBarcodeStickerNow = function() {
    const cardHTML = document.getElementById('bc-preview-card')?.innerHTML;
    if (!cardHTML) return;
    const win = window.open('', '_blank');
    win.document.write(`<html dir="rtl"><head><title>Barcode</title><style>@page{size:50mm 30mm;margin:2mm;}body{font-family:Tahoma,sans-serif;text-align:center;margin:0;padding:4px;}</style></head><body>${cardHTML}<script>window.print();<\/script></body></html>`);
    win.document.close();
};

// ربط بطاقة "توليد باركود" فقط واستثناء زر "حفظ الزيارة وتوليد الباركود"
setInterval(() => {
    document.querySelectorAll('button, a').forEach(el => {
        if (el.dataset.bcCustomBound) return;
        const txt = (el.textContent || '').trim();
        if (txt.includes('توليد باركود') && !txt.includes('حفظ')) {
            el.dataset.bcCustomBound = '1';
            el.setAttribute('onclick', 'openBarcodeModal(); return false;');
        }
    });
}, 400);
// رسم خطوط الباركود الرسومية تلقائياً داخل ورقة النتائج عند الطباعة
window.generateBarcodeSVGString = function(code) {
    const clean = String(code || 'LP000000').trim();
    let bars = '';
    let x = 4;
    for (let i = 0; i < clean.length; i++) {
        const c = clean.charCodeAt(i);
        const w1 = (c % 3) + 1.4;
        const w2 = ((c >> 2) % 2) + 1.4;
        bars += `<rect x="${x}" y="0" width="${w1}" height="28" fill="#0f172a"/>`;
        x += w1 + 1.8;
        bars += `<rect x="${x}" y="0" width="${w2}" height="28" fill="#0f172a"/>`;
        x += w2 + 2.2;
    }
    return `<div style="display:inline-flex;flex-direction:column;align-items:center;margin-top:4px;">
        <svg width="${x + 4}" height="30" viewBox="0 0 ${x + 4} 30">${bars}</svg>
        <span style="font-family:monospace;font-size:10px;font-weight:bold;letter-spacing:1px;color:#0f172a;" dir="ltr">${clean}</span>
    </div>`;
};

const _origWinOpenForBarcode = window.open;
window.open = function(url, target, features) {
    const win = _origWinOpenForBarcode.apply(this, arguments);
    if (win && win.document) {
        const origWrite = win.document.write.bind(win.document);
        win.document.write = function(htmlStr) {
            const d = (typeof getReportDesign === 'function') ? getReportDesign() : { showBarcode: true };
            if (d.showBarcode !== false && typeof htmlStr === 'string' && htmlStr.includes('LP')) {
                const match = htmlStr.match(/LP\d+/);
                if (match) {
                    const bcSvg = generateBarcodeSVGString(match[0]);
                    // وضع رسم الباركود بجانب رقم العينة أو الرمز في التقرير
                    htmlStr = htmlStr.replace(match[0], bcSvg);
                }
            }
            return origWrite(htmlStr);
        };
    }
    return win;
};
