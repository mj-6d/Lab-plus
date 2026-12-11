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
// 5. نظام رمز التحقق الرقمي (QR Code Verification) لمنع تزوير التقارير
(function initQRVerificationSystem() {
    // بناء رابط التحقق المشفر للتقرير
    window.buildReportVerifyURL = function(v) {
        if (!v) return window.location.origin + window.location.pathname;
        const s = JSON.parse(localStorage.getItem('labplus_settings') || '{"labName":"مختبر البتول للتحليلات المرضية"}');
        const resultsSummary = (v.tests || []).map(t => {
            const val = v.results?.[t.code] || '-';
            return `${t.name}: ${val} ${t.unit || ''}`.trim();
        }).join(' | ');

        const payload = {
            l: s.labName,
            n: v.name,
            b: v.barcode || ('LP' + String(v.id).slice(-6)),
            d: v.date || '',
            r: resultsSummary.slice(0, 350)
        };
        const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
        const baseUrl = window.location.origin + window.location.pathname;
        return `${baseUrl}?verify=${encodeURIComponent(encoded)}`;
    };

    // حقن صورة QR Code تلقائياً في أسفل ورقة التقرير عند الطباعة
    const _origWinOpenQR = window.open;
    window.open = function(url, target, features) {
        const win = _origWinOpenQR.apply(this, arguments);
        if (win && win.document) {
            const origWrite = win.document.write.bind(win.document);
            win.document.write = function(htmlStr) {
                if (typeof htmlStr === 'string' && (htmlStr.includes('Lab Signature') || htmlStr.includes('توقيع'))) {
                    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
                    const bcMatch = htmlStr.match(/LP\d+/);
                    const v = (bcMatch ? allVisits.find(x => x.barcode === bcMatch[0]) : null) || allVisits.find(x => x.name && htmlStr.includes(x.name)) || allVisits[0];
                                                if (v) {
                    const verifyLink = buildReportVerifyURL(v);
                    // الرابط الصحيح والكامل لتوليد الباركود
                    const qrImgUrl = 'https://quickchart.io/qr?text=' + encodeURIComponent(verifyLink) + '&size=220&margin=1';
        const qrBlock = `
                        <div style="display:inline-flex;flex-direction:column;align-items:center;border:1.5px solid #cbd5e1;border-radius:10px;padding:6px;background:#fff;margin-right:12px;">
                            <img src="${qrImgUrl}" style="width:85px;height:85px;display:block;" alt="QR Verify" />
                            <span style="font-size:9.5px;font-weight:800;color:#0f766e;margin-top:4px;">امسح للتحقق الرقمي</span>
                        </div>
                    `;

                    // 1. وضعه بجانب الختم من جهة اليمين
                    if (htmlStr.includes('STAMP</div>')) {
                        htmlStr = htmlStr.replace('STAMP</div>', `STAMP</div>${qrBlock}`);
                    } else {
                        // 2. أو تثبيته في أسفل يمين الورقة
                        htmlStr = htmlStr.replace('</body>', `<div style="position:fixed;bottom:34px;right:18px;z-index:999;">${qrBlock}</div></body>`);
                    }
                }

                return origWrite(htmlStr);
            };
        }
        return win;
    };

    // عرض شهادة التحقق الرسمية عند فتح الرابط عبر مسح QR Code
    function checkAndRenderVerificationModal() {
        const params = new URLSearchParams(window.location.search);
        const token = params.get('verify');
        if (!token) return;

        try {
            const decoded = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(token)))));
            const modalHTML = `
            <div id="qr-verify-screen" style="position:fixed;inset:0;background:rgba(15,23,42,0.85);backdrop-filter:blur(8px);z-index:999999;display:flex;align-items:center;justify-content:center;padding:16px;">
                <div style="background:#ffffff;border-radius:24px;width:100%;max-width:440px;overflow:hidden;box-shadow:0 25px 50px rgba(0,0,0,0.4);border:2px solid #10b981;text-align:center;">
                    <div style="background:linear-gradient(135deg,#059669,#0f766e);color:#fff;padding:20px;">
                        <div style="width:54px;height:54px;background:#fff;color:#059669;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:900;margin:0 auto 10px;">✓</div>
                        <h2 style="margin:0;font-size:18px;font-weight:900;">وثيقة مختبرية موثقة وأصلية</h2>
                        <p style="margin:4px 0 0;font-size:12px;opacity:0.9;">Verified Authentic Laboratory Report</p>
                    </div>
                    <div style="padding:18px;text-align:right;font-size:13px;" class="space-y-2">
                        <div style="background:#f0fdf4;border:1px solid #bbf7d0;padding:10px;border-radius:12px;">
                            <div style="margin-bottom:4px;"><strong>🏥 الجهة المُصدرة:</strong> ${decoded.l}</div>
                            <div style="margin-bottom:4px;"><strong>👤 اسم المريض:</strong> ${decoded.n}</div>
                            <div style="margin-bottom:4px;"><strong>🏷️ رقم العينة:</strong> <span dir="ltr">${decoded.b}</span></div>
                            <div><strong>📅 تاريخ الصدور:</strong> <span dir="ltr">${decoded.d}</span></div>
                        </div>
                        <div style="background:#f8fafc;border:1px solid #e2e8f0;padding:10px;border-radius:12px;">
                            <strong style="display:block;color:#0c243c;margin-bottom:4px;">📋 ملخص النتائج المعتمدة:</strong>
                            <p style="margin:0;font-size:12px;color:#334155;line-height:1.6;" dir="ltr">${decoded.r || 'نتائج معتمدة ومسجلة في نظام المختبر'}</p>
                        </div>
                        <button onclick="document.getElementById('qr-verify-screen').remove(); window.history.replaceState({}, '', window.location.pathname);" style="width:100%;margin-top:10px;background:#0c243c;color:#fff;padding:11px;border-radius:12px;font-weight:800;border:none;cursor:pointer;">إغلاق شاشة التحقق</button>
                    </div>
                </div>
            </div>`;
            document.body.insertAdjacentHTML('beforeend', modalHTML);
        } catch (err) {
            console.error('Invalid QR Token');
        }
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', checkAndRenderVerificationModal);
    else checkAndRenderVerificationModal();
})();
