window.formatIraqPhoneForWA = function(rawPhone) {
    let p = (rawPhone || '').replace(/[^0-9]/g, '');
    if (p.startsWith('00964')) p = p.slice(2);
    else if (p.startsWith('07') && p.length === 11) p = '964' + p.slice(1);
    else if (p.startsWith('7') && p.length === 10) p = '964' + p;
    return p;
};

window.openWhatsAppShareModal = function(preselectedVisitId = null) {
    const sb = document.getElementById('sidebar');
    if (sb && !sb.classList.contains('translate-x-full')) sb.classList.add('translate-x-full');
    document.getElementById('mobile-overlay')?.classList.add('hidden');

    let modal = document.getElementById('wa-share-modal');
    if (modal) modal.remove();

    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    if (allVisits.length === 0) {
        alert('لا توجد زيارات مسجلة لإرسالها عبر واتساب.');
        return;
    }

    const selectedId = preselectedVisitId || allVisits[0].id;

    const html = `
    <div id="wa-share-modal" style="position:fixed;inset:0;background:rgba(15,23,42,0.65);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;overflow-y:auto;">
        <div style="background:#ffffff;border-radius:18px;width:100%;max-width:500px;box-shadow:0 20px 40px rgba(0,0,0,0.25);overflow:hidden;margin:auto;">
            <div style="background:linear-gradient(135deg,#15803d,#166534);color:#ffffff;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;">
                <h3 style="font-size:17px;font-weight:800;margin:0;">💬 إرسال النتائج عبر واتساب | Lab+</h3>
                <button onclick="document.getElementById('wa-share-modal').remove()" style="background:#ef4444;color:#000;width:40px;height:32px;border-radius:8px;font-size:22px;font-weight:900;border:1.5px solid #991b1b;cursor:pointer;">&times;</button>
            </div>
            <div style="padding:16px;max-height:82vh;overflow-y:auto;font-size:12px;" class="space-y-3">
                <div>
                    <label style="display:block;font-weight:bold;color:#334155;margin-bottom:4px;">اختر المريض / الزيارة:</label>
                    <select id="wa-visit-select" onchange="prepareWhatsAppMessage()" style="width:100%;border:1px solid #cbd5e1;border-radius:10px;padding:9px;background:#f8fafc;font-weight:bold;">
                        ${allVisits.map(v => `<option value="${v.id}" ${Number(v.id) === Number(selectedId) ? 'selected' : ''}>${v.name} — (${v.date || ''}) [${v.barcode || ''}]</option>`).join('')}
                    </select>
                </div>

                <div>
                    <label style="display:block;font-weight:bold;color:#334155;margin-bottom:4px;">رقم هاتف المريض (واتساب):</label>
                    <input id="wa-phone-input" type="tel" dir="ltr" placeholder="07800000000" style="width:100%;border:1px solid #cbd5e1;border-radius:10px;padding:8px 12px;text-align:center;font-weight:bold;font-size:14px;">
                </div>

                <div>
                    <label style="display:block;font-weight:bold;color:#334155;margin-bottom:4px;">معاينة نص التقرير الطبي (قابل للتعديل):</label>
                    <textarea id="wa-msg-box" rows="8" style="width:100%;border:1px solid #cbd5e1;border-radius:10px;padding:10px;background:#f0fdf4;font-family:Tahoma,sans-serif;font-size:12px;line-height:1.6;"></textarea>
                </div>

                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                    <button type="button" onclick="sendWhatsAppNow()" style="background:#16a34a;color:#ffffff;border:none;padding:11px;border-radius:10px;font-weight:bold;cursor:pointer;font-size:13px;">📲 إرسال نصي عبر واتساب</button>
                    <button type="button" onclick="openPdfForWhatsApp()" style="background:#0f766e;color:#ffffff;border:none;padding:11px;border-radius:10px;font-weight:bold;cursor:pointer;font-size:13px;">📄 فتح التقرير المصمم (PDF)</button>
                </div>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
    prepareWhatsAppMessage();
};
window.prepareWhatsAppMessage = function() {
    const vid = Number(document.getElementById('wa-visit-select')?.value);
    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    const v = allVisits.find(x => Number(x.id) === vid);
    if (!v) return;

    const phoneInput = document.getElementById('wa-phone-input');
    if (phoneInput) phoneInput.value = v.phone || '';

    const s = JSON.parse(localStorage.getItem('labplus_settings') || '{"labName":"مختبر البتول للتحليلات المرضية والهرمونات","address":"العراق - ذي قار - الغراف","phone":"07800000000"}');
    const panels = (typeof compoundPanels !== 'undefined') ? compoundPanels : {};

    let lines = [];
    lines.push(`🏥 *${s.labName}*`);
    lines.push(`👤 *المراجع:* ${v.name} (${v.age || '-'} سنة)`);
    lines.push(`📅 *التاريخ:* ${v.date || '-'} | *الرمز:* ${v.barcode || '-'}`);
    lines.push(`────────────────────`);
    lines.push(`🔬 *نتائج التحاليل الطبية:*`);

    (v.tests || []).forEach(t => {
        if (panels[t.code]) {
            lines.push(`\n📌 *${t.name}:*`);
            panels[t.code].forEach(sub => {
                const val = v.results?.[sub.code] || '';
                if (val) lines.push(`• ${sub.name}: *${val}* ${sub.unit} (${sub.range})`);
            });
        } else {
            const val = v.results?.[t.code] || 'قيد الإنجاز';
            const range = (typeof getEffectiveRange === 'function') ? getEffectiveRange(t, v.gender) : (t.range || '-');
            lines.push(`• *${t.name}:* ${val} ${t.unit} [الطبيعي: ${range}]`);
        }
    });

    lines.push(`────────────────────`);
    lines.push(`📍 ${s.address} | 📞 ${s.phone}`);

    const msgBox = document.getElementById('wa-msg-box');
    if (msgBox) msgBox.value = lines.join('\n');
};

window.sendWhatsAppNow = function() {
    const rawPhone = document.getElementById('wa-phone-input')?.value.trim();
    const formattedPhone = formatIraqPhoneForWA(rawPhone);
    const text = document.getElementById('wa-msg-box')?.value.trim();

    if (!formattedPhone || formattedPhone.length < 10) {
        alert('⚠️ يرجى إدخال رقم هاتف صحيح للمريض (مثال: 07800000000).');
        return;
    }
    const url = `https://wa.me{formattedPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
};

window.openPdfForWhatsApp = function() {
    const vid = Number(document.getElementById('wa-visit-select')?.value);
    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    const v = allVisits.find(x => Number(x.id) === vid);
    if (v && typeof printCustomLabReport === 'function') {
        printCustomLabReport(v);
    }
};

// ربط بطاقة "واتس آب" في الشاشة الرئيسية والقائمة الجانبية تلقائياً
setInterval(() => {
    document.querySelectorAll('button, a').forEach(el => {
        if (el.dataset.waBound) return;
        const txt = (el.textContent || '').trim();
        if (txt.includes('واتس') || txt.includes('WhatsApp')) {
            el.dataset.waBound = '1';
            el.setAttribute('onclick', 'openWhatsAppShareModal(); return false;');
        }
    });
}, 500);
