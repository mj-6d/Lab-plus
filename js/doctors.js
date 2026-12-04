window.getLabDoctors = function() {
    return JSON.parse(localStorage.getItem('labplus_doctors') || '[]');
};

window.saveLabDoctors = function(list) {
    localStorage.setItem('labplus_doctors', JSON.stringify(list));
};

window.openDoctorsAccountsModal = function() {
    const sb = document.getElementById('sidebar');
    if (sb && !sb.classList.contains('translate-x-full')) sb.classList.add('translate-x-full');
    document.getElementById('mobile-overlay')?.classList.add('hidden');

    let modal = document.getElementById('doctors-modal');
    if (modal) modal.remove();

    const html = `
    <div id="doctors-modal" style="position:fixed;inset:0;background:rgba(15,23,42,0.65);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;overflow-y:auto;">
        <div style="background:#ffffff;border-radius:18px;width:100%;max-width:560px;box-shadow:0 20px 40px rgba(0,0,0,0.25);overflow:hidden;margin:auto;">
            <div style="background:linear-gradient(135deg,#0284c7,#0369a1);color:#ffffff;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;">
                <h3 style="font-size:17px;font-weight:800;margin:0;">🩺 حسابات الأطباء ونسب الإحالة | Lab+</h3>
                <button onclick="document.getElementById('doctors-modal').remove()" style="background:#ef4444;color:#000;width:40px;height:32px;border-radius:8px;font-size:22px;font-weight:900;border:1.5px solid #991b1b;cursor:pointer;">&times;</button>
            </div>
            <div style="padding:16px;max-height:82vh;overflow-y:auto;font-size:12px;" class="space-y-3">
                <div style="background:#f0f9ff;border:1px solid #bae6fd;padding:12px;border-radius:12px;" class="space-y-2">
                    <p style="font-weight:800;color:#0369a1;margin:0;">+ إضافة طبيب محيل جديد:</p>
                    <div style="display:grid;grid-template-columns:2fr 1fr 1fr;gap:6px;">
                        <input id="doc-name-in" type="text" placeholder="اسم الطبيب (مثل: د. سيف)" style="border:1px solid #cbd5e1;border-radius:8px;padding:7px 9px;background:#fff;font-weight:bold;">
                        <input id="doc-spec-in" type="text" placeholder="التخصص" style="border:1px solid #cbd5e1;border-radius:8px;padding:7px 9px;background:#fff;">
                        <input id="doc-pct-in" type="number" min="0" max="100" value="10" placeholder="النسبة %" style="border:1px solid #cbd5e1;border-radius:8px;padding:7px 9px;background:#fff;text-align:center;font-weight:bold;">
                    </div>
                    <button type="button" onclick="addNewDoctorRecord()" style="width:100%;background:#0284c7;color:#fff;border:none;padding:8px;border-radius:8px;font-weight:bold;cursor:pointer;">💾 حفظ الطبيب وتفعيل حسابه</button>
                </div>

                <div id="doctors-list-box" style="space-y:8px;"></div>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
    renderDoctorsAccountsList();
};

window.addNewDoctorRecord = function() {
    const name = document.getElementById('doc-name-in')?.value.trim();
    const spec = document.getElementById('doc-spec-in')?.value.trim() || 'عام';
    const pct = Number(document.getElementById('doc-pct-in')?.value || 0);
    if (!name) { alert('يرجى إدخال اسم الطبيب.'); return; }

    const list = getLabDoctors();
    list.unshift({ id: Date.now(), name, spec, pct, paidTotal: 0 });
    saveLabDoctors(list);
    document.getElementById('doc-name-in').value = '';
    document.getElementById('doc-spec-in').value = '';
    renderDoctorsAccountsList();
};
window.renderDoctorsAccountsList = function() {
    const box = document.getElementById('doctors-list-box');
    if (!box) return;

    const doctors = getLabDoctors();
    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');

    if (doctors.length === 0) {
        box.innerHTML = '<p style="text-align:center;color:#94a3b8;padding:20px;">لا يوجد أطباء مضافون بعد. أضف اسم الطبيب أعلاه لحساب مستحقاته تلقائياً.</p>';
        return;
    }

    box.innerHTML = doctors.map((doc, idx) => {
        // مطابقة الزيارات المحالة من هذا الطبيب
        const cleanDoc = doc.name.replace(/^د\.?\s*/, '').trim();
        const refVisits = allVisits.filter(v => {
            const vDoc = (v.doctor || v.refDoctor || '').replace(/^د\.?\s*/, '').trim();
            return vDoc && (vDoc.includes(cleanDoc) || cleanDoc.includes(vDoc));
        });

        const totalWork = refVisits.reduce((s, v) => s + (Number(v.finalTotal) || 0), 0);
        const totalEarned = Math.round(totalWork * (Number(doc.pct) / 100));
        const balanceDue = Math.max(0, totalEarned - (Number(doc.paidTotal) || 0));

        return `
        <div style="border:1px solid #e2e8f0;border-radius:12px;padding:12px;margin-bottom:8px;background:#ffffff;box-shadow:0 2px 5px rgba(0,0,0,0.03);">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <div>
                    <strong style="font-size:14px;color:#0f172a;">🩺 ${doc.name}</strong>
                    <span style="font-size:11px;color:#64748b;margin-right:6px;">(${doc.spec} — نسبة الإحالة: <strong style="color:#0284c7;">${doc.pct}%</strong>)</span>
                </div>
                <button type="button" onclick="deleteDoctorRecord(${idx})" style="color:#dc2626;background:none;border:none;font-weight:bold;cursor:pointer;">حذف</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:#f8fafc;padding:8px;border-radius:8px;text-align:center;margin-bottom:8px;">
                <div><span style="display:block;font-size:10px;color:#64748b;">المراجعين</span><strong>${refVisits.length}</strong></div>
                <div><span style="display:block;font-size:10px;color:#64748b;">إجمالي التحاليل</span><strong>${totalWork.toLocaleString()}</strong></div>
                <div><span style="display:block;font-size:10px;color:#64748b;">المستحق للطبيب</span><strong style="color:#0f766e;">${balanceDue.toLocaleString()} د.ع</strong></div>
            </div>
            <div style="display:flex;gap:6px;">
                <button type="button" onclick="printDoctorStatement(${idx})" style="flex:1;background:#334155;color:#fff;border:none;padding:7px;border-radius:8px;font-weight:bold;cursor:pointer;">🖨️ طباعة كشف حساب</button>
                <button type="button" onclick="settleDoctorBalance(${idx}, ${totalEarned})" style="flex:1;background:#0d9488;color:#fff;border:none;padding:7px;border-radius:8px;font-weight:bold;cursor:pointer;">✅ تسديد وتصفية (${balanceDue.toLocaleString()})</button>
            </div>
        </div>`;
    }).join('');
};

window.settleDoctorBalance = function(idx, totalEarned) {
    if (!confirm('هل تم تسليم المستحقات المالية للطبيب وتريد تصفير الرصيد المستحق حالياً؟')) return;
    const list = getLabDoctors();
    if (!list[idx]) return;
    list[idx].paidTotal = totalEarned;
    saveLabDoctors(list);
    renderDoctorsAccountsList();
    alert('✅ تم تسجيل التسديد وتصفير الرصيد المستحق بنجاح.');
};

window.deleteDoctorRecord = function(idx) {
    if (!confirm('⚠️ هل أنت متأكد من حذف هذا الطبيب من القائمة؟')) return;
    const list = getLabDoctors();
    list.splice(idx, 1);
    saveLabDoctors(list);
    renderDoctorsAccountsList();
};

window.printDoctorStatement = function(idx) {
    const doc = getLabDoctors()[idx];
    if (!doc) return;
    const s = JSON.parse(localStorage.getItem('labplus_settings') || '{"labName":"مختبر البتول للتحليلات المرضية والهرمونات","address":"العراق - ذي قار - الغراف","phone":"07800000000"}');
    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    const cleanDoc = doc.name.replace(/^د\.?\s*/, '').trim();
    const refVisits = allVisits.filter(v => {
        const vDoc = (v.doctor || v.refDoctor || '').replace(/^د\.?\s*/, '').trim();
        return vDoc && (vDoc.includes(cleanDoc) || cleanDoc.includes(vDoc));
    });

    const totalWork = refVisits.reduce((s, v) => s + (Number(v.finalTotal) || 0), 0);
    const totalEarned = Math.round(totalWork * (Number(doc.pct) / 100));
    const balanceDue = Math.max(0, totalEarned - (Number(doc.paidTotal) || 0));

    const win = window.open('', '_blank');
    win.document.write(`
        <html lang="ar" dir="rtl"><head><title>كشف حساب - ${doc.name}</title></head>
        <body style="font-family:Tahoma,sans-serif;padding:20px;color:#1e293b;">
            <div style="border-bottom:2px solid #0284c7;padding-bottom:10px;margin-bottom:16px;display:flex;justify-content:space-between;">
                <div><h2 style="margin:0;color:#0284c7;">${s.labName}</h2><p style="margin:2px 0;font-size:12px;">كشف حساب إحالات الطبيب: <strong>${doc.name}</strong> (${doc.pct}%)</p></div>
                <div style="font-size:12px;">التاريخ: ${new Date().toISOString().split('T')[0]}</div>
            </div>
            <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:16px;">
                <thead><tr style="background:#0284c7;color:#fff;"><th style="padding:8px;text-align:right;">اسم المريض</th><th style="padding:8px;">التاريخ</th><th style="padding:8px;">قيمة التحاليل</th><th style="padding:8px;">نسبة الطبيب</th></tr></thead>
                <tbody>
                    ${refVisits.map(v => `<tr style="border-bottom:1px solid #cbd5e1;"><td style="padding:7px;">${v.name}</td><td style="padding:7px;text-align:center;">${v.date}</td><td style="padding:7px;text-align:center;">${(Number(v.finalTotal)||0).toLocaleString()}</td><td style="padding:7px;text-align:center;font-weight:bold;">${Math.round((Number(v.finalTotal)||0)*(doc.pct/100)).toLocaleString()}</td></tr>`).join('')}
                </tbody>
            </table>
            <div style="background:#f8fafc;padding:12px;border-radius:8px;border:1px solid #cbd5e1;font-size:13px;">
                <p>إجمالي قيمة التحاليل: <strong>${totalWork.toLocaleString()} د.ع</strong> | إجمالي النسبة: <strong>${totalEarned.toLocaleString()} د.ع</strong></p>
                <p style="color:#0f766e;font-size:15px;margin:0;">المبلغ المتبقي المستحق للدفع: <strong>${balanceDue.toLocaleString()} د.ع</strong></p>
            </div>
            <script>window.print();<\/script>
        </body></html>
    `);
    win.document.close();
};

// ربط بطاقة "حسابات الأطباء" في الشاشة الرئيسية والقائمة الجانبية تلقائياً
setInterval(() => {
    document.querySelectorAll('button, a').forEach(el => {
        if (el.dataset.docBound) return;
        const txt = (el.textContent || '').trim();
        if (txt.includes('الأطباء') || txt.includes('Doctors')) {
            el.dataset.docBound = '1';
            el.setAttribute('onclick', 'openDoctorsAccountsModal(); return false;');
        }
    });
}, 500);
// حقن قائمة اختيار "الطبيب المحيل" تلقائياً داخل نافذة التسجيل المباشر وربطها بالحفظ
setInterval(() => {
    const regModal = document.getElementById('reg-modal');
    if (regModal && !document.getElementById('reg-ref-doctor-box')) {
        const doctors = getLabDoctors();
        const phoneInput = regModal.querySelector('input[type="tel"], input[placeholder*="هاتف"], input[placeholder*="الهاتف"]');
        const targetContainer = phoneInput ? phoneInput.parentElement : regModal.querySelector('.p-5, .p-6');

        if (targetContainer) {
            const docSelectHTML = `
            <div id="reg-ref-doctor-box" style="margin-top:6px;grid-column:span 2;">
                <label style="display:block;font-size:11px;font-weight:bold;color:#0369a1;margin-bottom:3px;">🩺 الطبيب المحيل (لحساب النسبة تلقائياً):</label>
                <select id="reg-ref-doctor-select" style="width:100%;border:1px solid #7dd3fc;border-radius:8px;padding:7px 10px;background:#f0f9ff;font-weight:bold;font-size:12px;">
                    <option value="">-- مراجع مباشر (بدون طبيب محيل) --</option>
                    ${doctors.map(d => `<option value="${d.name}">${d.name} (${d.spec} - ${d.pct}%)</option>`).join('')}
                </select>
            </div>`;
            targetContainer.insertAdjacentHTML('beforeend', docSelectHTML);
        }
    }
}, 400);

// حفظ اسم الطبيب المختار تلقائياً مع بيانات آخر زيارة مسجلة
const origSaveVisitForDoc = window.saveNewVisit || window.registerNewPatient;
document.addEventListener('click', function(e) {
    const btn = e.target.closest('button');
    if (!btn) return;
    const txt = (btn.textContent || '').trim();
    if (txt.includes('حفظ') && document.getElementById('reg-ref-doctor-select')) {
        const chosenDoc = document.getElementById('reg-ref-doctor-select').value;
        if (chosenDoc) {
            setTimeout(() => {
                const visits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
                if (visits.length > 0 && !visits[0].doctor) {
                    visits[0].doctor = chosenDoc;
                    localStorage.setItem('labplus_visits', JSON.stringify(visits));
                }
            }, 250);
        }
    }
}, true);
