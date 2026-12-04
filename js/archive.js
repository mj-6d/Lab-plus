window.openPatientsRegistryModal = function() {
    const sb = document.getElementById('sidebar');
    if (sb && !sb.classList.contains('translate-x-full')) sb.classList.add('translate-x-full');
    document.getElementById('mobile-overlay')?.classList.add('hidden');

    let modal = document.getElementById('registry-modal');
    if (modal) modal.remove();

    const html = `
    <div id="registry-modal" style="position:fixed;inset:0;background:rgba(15,23,42,0.65);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;overflow-y:auto;">
        <div style="background:#ffffff;border-radius:18px;width:100%;max-width:560px;box-shadow:0 20px 40px rgba(0,0,0,0.25);overflow:hidden;margin:auto;">
            <div style="background:linear-gradient(135deg,#0f766e,#134e4a);color:#ffffff;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;">
                <h3 style="font-size:17px;font-weight:800;margin:0;">🗂️ سجل المرضى والتقارير | Lab+</h3>
                <button onclick="document.getElementById('registry-modal').remove()" style="background:#ef4444;color:#000;width:40px;height:32px;border-radius:8px;font-size:22px;font-weight:900;border:1.5px solid #991b1b;cursor:pointer;">&times;</button>
            </div>
            <div style="padding:16px;max-height:82vh;overflow-y:auto;font-size:12px;" class="space-y-3">
                <input id="reg-search-input" type="text" oninput="renderPatientsRegistryList()" placeholder="🔍 ابحث عن اسم المريض أو الهاتف..." style="width:100%;border:1px solid #cbd5e1;border-radius:10px;padding:9px 12px;background:#f8fafc;font-weight:bold;font-size:13px;">
                <div id="reg-patients-list" style="space-y:8px;max-height:60vh;overflow-y:auto;"></div>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
    renderPatientsRegistryList();
};

window.renderPatientsRegistryList = function() {
    const q = (document.getElementById('reg-search-input')?.value || '').trim().toLowerCase();
    const box = document.getElementById('reg-patients-list');
    if (!box) return;

    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    // تجميع الزيارات حسب اسم المريض
    const grouped = {};
    allVisits.forEach(v => {
        const pName = (v.name || 'بدون اسم').trim();
        if (!grouped[pName]) grouped[pName] = { name: pName, phone: v.phone || '', age: v.age || '-', gender: v.gender || '-', reports: [] };
        grouped[pName].reports.push(v);
    });

    const patients = Object.values(grouped).filter(p =>
        p.name.toLowerCase().includes(q) || p.phone.includes(q)
    );

    if (patients.length === 0) {
        box.innerHTML = '<p style="text-align:center;color:#94a3b8;padding:24px;">لا يوجد مرضى مسجلون مطابقون للبحث.</p>';
        return;
    }

    box.innerHTML = patients.map((p, idx) => {
        const safeName = p.name.replace(/'/g, "\\'");
        return `
        <div style="border:1px solid #e2e8f0;border-radius:12px;margin-bottom:8px;overflow:hidden;background:#ffffff;">
            <div onclick="togglePatientActionMenu(${idx})" style="padding:11px 14px;background:#f8fafc;cursor:pointer;display:flex;justify-content:space-between;align-items:center;">
                <div>
                    <strong style="font-size:14px;color:#0f172a;">👤 ${p.name}</strong>
                    <span style="display:block;font-size:11px;color:#64748b;margin-top:2px;">العمر: ${p.age} | الجنس: ${p.gender} | عدد التقارير: <strong style="color:#0f766e;">${p.reports.length}</strong></span>
                </div>
                <span style="color:#0f766e;font-weight:bold;font-size:12px;">خيارات ▼</span>
            </div>
            <div id="pat-menu-${idx}" style="display:none;padding:10px;background:#ffffff;border-top:1px solid #e2e8f0;flex-direction:column;gap:6px;">
                <button type="button" onclick="showPatientReportsSubModal('${safeName}')" style="width:100%;text-align:right;background:#f0fdfa;color:#0f766e;border:1px solid #99f6e4;padding:8px 12px;border-radius:8px;font-weight:bold;cursor:pointer;">📄 إظهار التقارير (${p.reports.length})</button>
                <button type="button" onclick="openSelectReportsToDelete('${safeName}')" style="width:100%;text-align:right;background:#fffbeb;color:#b45309;border:1px solid #fde68a;padding:8px 12px;border-radius:8px;font-weight:bold;cursor:pointer;">🗑️ حذف تقرير</button>
                <button type="button" onclick="deleteAllPatientReports('${safeName}')" style="width:100%;text-align:right;background:#fef2f2;color:#dc2626;border:1px solid #fecaca;padding:8px 12px;border-radius:8px;font-weight:bold;cursor:pointer;">⚠️ حذف جميع التقارير</button>
                <button type="button" onclick="deletePatientNameCompletely('${safeName}')" style="width:100%;text-align:right;background:#991b1b;color:#ffffff;border:none;padding:8px 12px;border-radius:8px;font-weight:bold;cursor:pointer;">❌ حذف الاسم</button>
            </div>
        </div>`;
    }).join('');
};

window.togglePatientActionMenu = function(idx) {
    const el = document.getElementById('pat-menu-' + idx);
    if (!el) return;
    const isOpen = el.style.display === 'flex';
    document.querySelectorAll('[id^="pat-menu-"]').forEach(m => m.style.display = 'none');
    el.style.display = isOpen ? 'none' : 'flex';
};
// 1. إظهار التقارير مرتبة من الأحدث إلى الأقدم مع المعاينة والطباعة
window.showPatientReportsSubModal = function(patientName) {
    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    const reports = allVisits.filter(v => (v.name || '').trim() === patientName)
                             .sort((a, b) => (b.id || 0) - (a.id || 0));

    let sub = document.getElementById('pat-sub-modal');
    if (sub) sub.remove();

    const html = `
    <div id="pat-sub-modal" style="position:fixed;inset:0;background:rgba(15,23,42,0.75);z-index:100000;display:flex;align-items:center;justify-content:center;padding:12px;">
        <div style="background:#ffffff;border-radius:16px;width:100%;max-width:500px;overflow:hidden;box-shadow:0 20px 40px rgba(0,0,0,0.3);">
            <div style="background:#0f766e;color:#ffffff;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;">
                <h4 style="margin:0;font-weight:800;font-size:15px;">📄 تقارير المريض: ${patientName}</h4>
                <button onclick="document.getElementById('pat-sub-modal').remove()" style="background:#ef4444;color:#000;width:36px;height:28px;border-radius:7px;font-size:20px;font-weight:900;border:1px solid #991b1b;cursor:pointer;">&times;</button>
            </div>
            <div style="padding:14px;max-height:70vh;overflow-y:auto;font-size:12px;">
                ${reports.map((r, i) => `
                    <div style="border:1px solid #cbd5e1;border-radius:10px;padding:10px;margin-bottom:8px;background:#f8fafc;display:flex;justify-content:space-between;align-items:center;gap:8px;">
                        <div>
                            <strong style="color:#0f172a;display:block;">تقرير #${reports.length - i} — التاريخ: ${r.date || '-'}</strong>
                            <span style="font-size:11px;color:#0f766e;">التحاليل: ${(r.tests || []).map(t => t.name).join('، ') || 'لا يوجد'}</span>
                        </div>
                        <button type="button" onclick="const v=(JSON.parse(localStorage.getItem('labplus_visits')||'[]')).find(x=>x.id===${r.id});if(v && typeof printCustomLabReport==='function')printCustomLabReport(v);" style="background:#4f46e5;color:#fff;border:none;padding:7px 12px;border-radius:8px;font-weight:bold;cursor:pointer;white-space:nowrap;">👁️ معاينة / طباعة</button>
                    </div>
                `).join('')}
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
};

// 2. تحديد تقرير أو أكثر للحذف مع تأكيد الحذف
window.openSelectReportsToDelete = function(patientName) {
    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    const reports = allVisits.filter(v => (v.name || '').trim() === patientName)
                             .sort((a, b) => (b.id || 0) - (a.id || 0));

    let sub = document.getElementById('pat-sub-modal');
    if (sub) sub.remove();

    const safeName = patientName.replace(/'/g, "\\'");
    const html = `
    <div id="pat-sub-modal" style="position:fixed;inset:0;background:rgba(15,23,42,0.75);z-index:100000;display:flex;align-items:center;justify-content:center;padding:12px;">
        <div style="background:#ffffff;border-radius:16px;width:100%;max-width:500px;overflow:hidden;box-shadow:0 20px 40px rgba(0,0,0,0.3);">
            <div style="background:#b45309;color:#ffffff;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;">
                <h4 style="margin:0;font-weight:800;font-size:15px;">🗑️ حدد التقارير المراد حذفها</h4>
                <button onclick="document.getElementById('pat-sub-modal').remove()" style="background:#ef4444;color:#000;width:36px;height:28px;border-radius:7px;font-size:20px;font-weight:900;border:1px solid #991b1b;cursor:pointer;">&times;</button>
            </div>
            <div style="padding:14px;max-height:70vh;overflow-y:auto;font-size:12px;">
                ${reports.map(r => `
                    <label style="display:flex;align-items:center;gap:10px;border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin-bottom:6px;background:#fffbeb;cursor:pointer;">
                        <input type="checkbox" class="del-rep-chk" value="${r.id}" style="width:18px;height:18px;">
                        <div>
                            <strong style="color:#0f172a;display:block;">التاريخ: ${r.date || '-'} (${r.barcode || ''})</strong>
                            <span style="font-size:11px;color:#475569;">${(r.tests || []).map(t => t.name).join('، ')}</span>
                        </div>
                    </label>
                `).join('')}
                <button type="button" onclick="confirmDeleteSelectedReports('${safeName}')" style="width:100%;background:#dc2626;color:#fff;border:none;padding:10px;border-radius:10px;font-weight:bold;margin-top:8px;cursor:pointer;">🗑️ حذف التقارير المحددة</button>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
};

window.confirmDeleteSelectedReports = function(patientName) {
    const ids = Array.from(document.querySelectorAll('.del-rep-chk:checked')).map(cb => Number(cb.value));
    if (ids.length === 0) { alert('يرجى تحديد تقرير واحد على الأقل.'); return; }
    if (!confirm('⚠️ هل أنت متأكد من حذف هذا العنصر؟')) return;

    let allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    allVisits = allVisits.filter(v => !ids.includes(Number(v.id)));
    localStorage.setItem('labplus_visits', JSON.stringify(allVisits));
    document.getElementById('pat-sub-modal')?.remove();
    renderPatientsRegistryList();
    alert('✅ تم حذف التقارير المحددة بنجاح.');
};

// 3. حذف جميع تقارير المريض مع تأكيد الحذف
window.deleteAllPatientReports = function(patientName) {
    if (!confirm('⚠️ هل أنت متأكد من حذف هذا العنصر؟ (سيتم حذف جميع تقارير المريض: ' + patientName + ')')) return;
    let allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    allVisits = allVisits.filter(v => (v.name || '').trim() !== patientName);
    localStorage.setItem('labplus_visits', JSON.stringify(allVisits));
    renderPatientsRegistryList();
    alert('✅ تم حذف جميع تقارير المريض بنجاح.');
};

// 4. حذف اسم المريض بالكامل مع نافذة تأكيد الحذف
window.deletePatientNameCompletely = function(patientName) {
    if (!confirm('⚠️ هل أنت متأكد من حذف هذا العنصر؟ (سيتم حذف اسم المريض "' + patientName + '" وجميع سجلاته نهائياً)')) return;
    let allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    allVisits = allVisits.filter(v => (v.name || '').trim() !== patientName);
    localStorage.setItem('labplus_visits', JSON.stringify(allVisits));
    renderPatientsRegistryList();
    alert('✅ تم حذف اسم المريض من السجل بنجاح.');
};

// 5. إضافة خيار "سجل المرضى" تلقائياً إلى القائمة الجانبية
setInterval(() => {
    const nav = document.querySelector('#sidebar nav, aside nav');
    if (nav && !document.getElementById('nav-patients-registry')) {
        const link = `<a id="nav-patients-registry" href="#" onclick="openPatientsRegistryModal(); return false;" class="flex items-center gap-3 px-4 py-3 text-slate-700 hover:bg-teal-50 hover:text-teal-700 rounded-xl font-bold transition-all"><span>🗂️</span><span>سجل المرضى</span></a>`;
        nav.insertAdjacentHTML('afterbegin', link);
    }
}, 500);
