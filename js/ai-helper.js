window.openLabAIModal = function() {
    const sb = document.getElementById('sidebar');
    if (sb && !sb.classList.contains('translate-x-full')) sb.classList.add('translate-x-full');
    document.getElementById('mobile-overlay')?.classList.add('hidden');

    let modal = document.getElementById('ai-helper-modal');
    if (modal) modal.remove();

    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    const testsList = JSON.parse(localStorage.getItem('labplus_tests') || '[]');
    const lowStock = testsList.filter(t => t.stock !== undefined && Number(t.stock) <= 10);

    const html = `
    <div id="ai-helper-modal" style="position:fixed;inset:0;background:rgba(15,23,42,0.65);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;overflow-y:auto;">
        <div style="background:#ffffff;border-radius:18px;width:100%;max-width:540px;box-shadow:0 20px 40px rgba(0,0,0,0.25);overflow:hidden;margin:auto;">
            <div style="background:linear-gradient(135deg,#0f766e,#1e3a8a);color:#ffffff;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;">
                <h3 style="font-size:17px;font-weight:800;margin:0;">🧠 المساعد الذكي وتفسير النتائج | Lab+ AI</h3>
                <button onclick="document.getElementById('ai-helper-modal').remove()" style="background:#ef4444;color:#000;width:40px;height:32px;border-radius:8px;font-size:22px;font-weight:900;border:1.5px solid #991b1b;cursor:pointer;">&times;</button>
            </div>
            <div style="padding:16px;max-height:82vh;overflow-y:auto;font-size:12px;" class="space-y-3">
                ${lowStock.length > 0 ? `
                <div style="background:#fef2f2;border:1px solid #fecaca;padding:10px;border-radius:12px;">
                    <strong style="color:#b91c1c;display:block;margin-bottom:4px;">⚠️ تنبيه المخزون الذكي (مواد أوشكت على النفاد):</strong>
                    <span style="color:#7f1d1d;">${lowStock.map(x => `${x.name} (المتبقي: ${x.stock})`).join(' — ')}</span>
                </div>` : ''}

                <div style="background:#f8fafc;border:1px solid #e2e8f0;padding:12px;border-radius:12px;" class="space-y-2">
                    <label style="display:block;font-weight:800;color:#1e293b;">اختر زيارة المريض لقراءة وتحليل نتائجه مخبرياً:</label>
                    <select id="ai-visit-select" onchange="runSmartLabInterpretation()" style="width:100%;border:1px solid #cbd5e1;border-radius:10px;padding:9px;background:#ffffff;font-weight:bold;">
                        ${allVisits.length === 0 ? '<option value="">لا توجد زيارات مسجلة</option>' : allVisits.map(v => `<option value="${v.id}">${v.name} — (${v.date || ''})</option>`).join('')}
                    </select>
                </div>

                <div id="ai-analysis-output" class="space-y-2"></div>
                <p style="font-size:10px;color:#64748b;text-align:center;margin-top:8px;">* هذا التحليل استرشادي لمساعدة المحلل المخبري ولا يُغني عن التقييم السريري للطبيب المختص.</p>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
    runSmartLabInterpretation();
};
window.runSmartLabInterpretation = function() {
    const out = document.getElementById('ai-analysis-output');
    if (!out) return;

    const vid = Number(document.getElementById('ai-visit-select')?.value);
    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    const v = allVisits.find(x => Number(x.id) === vid);
    if (!v) {
        out.innerHTML = '<p style="text-align:center;color:#94a3b8;padding:16px;">لا توجد بيانات لعرضها.</p>';
        return;
    }

    const knowledgeTips = {
        'FBS': { high: 'ارتفاع سكر الصائم قد يشير إلى مقدمات السكري أو داء السكري؛ يُنصح بمطابقته مع فحص التراكمي (HbA1c).', low: 'انخفاض مستوى السكر في الدم (Hypoglycemia) يستدعي الانتباه الفوري.' },
        'HBA1C': { high: 'ارتفاع السكر التراكمي يعكس ارتفاع معدل السكر خلال آخر 3 أشهر.', low: 'مستوى التراكمي ضمن النطاق المنخفض/الطبيعي.' },
        'TSH': { high: 'ارتفاع هرمون TSH قد يشير إلى قصور في نشاط الغدة الدرقية؛ يُنصح بمراجعة Free T4.', low: 'انخفاض هرمون TSH قد يشير إلى فرط نشاط الغدة الدرقية؛ يُنصح بمراجعة Free T3 و Free T4.' },
        'VITD': { high: 'مستوى فيتامين D3 مرتفع؛ يُنصح بمراجعة جرعات المكملات.', low: 'نقص فيتامين D3 شائع وقد يرتبط بالإرهاق وآلام العظام؛ يُنصح باستشارة الطبيب لتحديد الجرعة التعويضية.' },
        'FERRITIN': { high: 'ارتفاع مخزون الحديد (Ferritin) قد يرتبط بزيادة الحديد أو وجود التهاب نشط في الجسم.', low: 'انخفاض مخزون الحديد يشير إلى استنزاف مخزون الحديد بالجسم حتى قبل هبوط الهيموغلوبين.' },
        'HB': { high: 'ارتفاع الهيموغلوبين قد يرتبط بالجفاف أو زيادة كريات الدم الحمراء.', low: 'انخفاض الهيموغلوبين يشير إلى فقر الدم (Anemia)؛ يُنصح بفحص مخزون الحديد وفيتامين B12.' }
    };

    let itemsHTML = '';
    (v.tests || []).forEach(t => {
        const rawVal = v.results?.[t.code];
        const numVal = parseFloat(rawVal);
        const rangeStr = (typeof getEffectiveRange === 'function') ? getEffectiveRange(t, v.gender) : (t.range || '');
        const match = rangeStr.match(/([\d.]+)\s*[-–]\s*([\d.]+)/);

        let statusBadge = '<span style="background:#f1f5f9;color:#475569;padding:2px 8px;border-radius:99px;font-weight:bold;">بانتظار النتيجة</span>';
        let noteText = '';
        const codeKey = (t.code || '').toUpperCase();

        if (rawVal && !isNaN(numVal) && match) {
            const min = parseFloat(match[1]);
            const max = parseFloat(match[2]);
            if (numVal > max) {
                statusBadge = '<span style="background:#fee2e2;color:#dc2626;padding:2px 8px;border-radius:99px;font-weight:800;">مرتفع High ↑</span>';
                noteText = knowledgeTips[codeKey]?.high || 'القيمة أعلى من المعدل الطبيعي المرجعي لهذا الفحص.';
            } else if (numVal < min) {
                statusBadge = '<span style="background:#fef3c7;color:#d97706;padding:2px 8px;border-radius:99px;font-weight:800;">منخفض Low ↓</span>';
                noteText = knowledgeTips[codeKey]?.low || 'القيمة أقل من المعدل الطبيعي المرجعي لهذا الفحص.';
            } else {
                statusBadge = '<span style="background:#dcfce7;color:#15803d;padding:2px 8px;border-radius:99px;font-weight:800;">طبيعي Normal ✓</span>';
                noteText = 'النتيجة ضمن المعدل الطبيعي المرجعي.';
            }
        } else if (rawVal) {
            statusBadge = `<span style="background:#e0f2fe;color:#0369a1;padding:2px 8px;border-radius:99px;font-weight:bold;">النتيجة: ${rawVal}</span>`;
        }

        itemsHTML += `
        <div style="border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;background:#ffffff;margin-bottom:6px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                <strong style="color:#0f172a;font-size:13px;">${t.name}</strong>
                ${statusBadge}
            </div>
            <div style="font-size:11px;color:#475569;">النتيجة المسجلة: <strong>${rawVal || 'لم تُدخل بعد'}</strong> ${t.unit || ''} | المعدل الطبيعي: <strong>${rangeStr || '-'}</strong></div>
            ${noteText ? `<p style="margin:5px 0 0;font-size:11px;color:#0f766e;background:#f0fdfa;padding:6px 8px;border-radius:6px;">💡 ${noteText}</p>` : ''}
        </div>`;
    });

    out.innerHTML = itemsHTML || '<p style="text-align:center;color:#94a3b8;">لا توجد تحاليل مسجلة في هذه الزيارة.</p>';
};

setInterval(() => {
    document.querySelectorAll('button, a').forEach(el => {
        if (el.dataset.aiBound) return;
        const txt = (el.textContent || '').trim();
        if (txt.includes('الذكاء الاصطناعي') || txt.includes('AI Analysis')) {
            el.dataset.aiBound = '1';
            el.setAttribute('onclick', 'openLabAIModal(); return false;');
        }
    });
}, 500);
