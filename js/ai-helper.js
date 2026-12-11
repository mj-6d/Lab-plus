window.openLabAIModal = function() {
    const sb = document.getElementById('sidebar') || document.querySelector('aside');
    if (sb) { sb.style.transform = 'translateX(100%)'; sb.dataset.isOpen = '0'; }
    const tBtn = document.getElementById('custom-menu-toggle');
    if (tBtn) tBtn.innerHTML = '☰ القائمة';

    document.getElementById('ai-helper-modal')?.remove();

    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    const testsList = JSON.parse(localStorage.getItem('labplus_tests') || '[]');
    const lowStock = testsList.filter(t => t.stock !== undefined && Number(t.stock) <= 10);

    const html = `
    <div id="ai-helper-modal" style="position:fixed;inset:0;background:rgba(15,23,42,0.65);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;overflow-y:auto;">
        <div style="background:#ffffff;border-radius:20px;width:100%;max-width:550px;box-shadow:0 20px 40px rgba(0,0,0,0.25);overflow:hidden;margin:auto;">
            <div style="background:linear-gradient(135deg,#0f766e,#1e3a8a);color:#ffffff;padding:15px 20px;display:flex;align-items:center;justify-content:space-between;">
                <h3 style="font-size:16px;font-weight:800;margin:0;">🧠 المساعد الذكي واستنساخ الفورمات | Lab+ AI</h3>
                <button onclick="document.getElementById('ai-helper-modal').remove()" style="background:#ef4444;color:#000;width:38px;height:30px;border-radius:8px;font-size:20px;font-weight:900;border:none;cursor:pointer;">&times;</button>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;background:#f1f5f9;padding:6px;gap:6px;border-bottom:1px solid #cbd5e1;">
                <button type="button" id="tab-ai-results" onclick="switchLabAITab('results')" style="background:#0f766e;color:#fff;padding:8px;border-radius:10px;font-weight:800;font-size:12px;border:none;cursor:pointer;">🔬 تفسير النتائج والمخزون</button>
                <button type="button" id="tab-ai-cloner" onclick="switchLabAITab('cloner')" style="background:#ffffff;color:#334155;padding:8px;border-radius:10px;font-weight:800;font-size:12px;border:1px solid #cbd5e1;cursor:pointer;">🖼️ إنشاء فورمة من صورة</button>
            </div>

            <div style="padding:16px;max-height:78vh;overflow-y:auto;font-size:12px;">
                <div id="ai-panel-results" class="space-y-3">
                    ${lowStock.length > 0 ? `<div style="background:#fef2f2;border:1px solid #fecaca;padding:10px;border-radius:12px;"><strong style="color:#b91c1c;display:block;margin-bottom:4px;">⚠️ تنبيه المخزون الذكي:</strong><span style="color:#7f1d1d;">${lowStock.map(x => `${x.name} (${x.stock})`).join(' — ')}</span></div>` : ''}
                    <div style="background:#f8fafc;border:1px solid #e2e8f0;padding:12px;border-radius:12px;">
                        <label style="display:block;font-weight:800;color:#1e293b;margin-bottom:6px;">اختر المريض لتفسير نتائجه مخبرياً:</label>
                        <select id="ai-visit-select" onchange="runSmartLabInterpretation()" style="width:100%;">
                            ${allVisits.length === 0 ? '<option value="">لا توجد زيارات مسجلة</option>' : allVisits.map(v => `<option value="${v.id}">${v.name} — (${v.date || ''})</option>`).join('')}
                        </select>
                    </div>
                    <div id="ai-analysis-output" class="space-y-2"></div>
                </div>

                <div id="ai-panel-cloner" style="display:none;" class="space-y-3">
                    <div style="background:#f0fdfa;border:1.5px dashed #0d9488;padding:14px;border-radius:14px;text-align:center;">
                        <p style="font-weight:800;color:#0f766e;font-size:13px;margin:0 0 6px;">📸 ارفع صورة أي فورمة تحاليل جاهزة</p>
                        <p style="color:#475569;font-size:11px;margin:0 0 10px;">سيتم تحليل الألوان، قص الشعار، واستخراج اسم المختبر منها.</p>
                        <input type="file" id="ai-form-image-input" accept="image/*" onchange="analyzeFormImageWithAI(event)" style="width:100%;background:#fff;padding:6px;border-radius:8px;">
                    </div>

                    <div id="ai-cloner-preview-box" style="display:none;background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;padding:12px;" class="space-y-2">
                        <div style="display:flex;align-items:center;gap:10px;">
                            <img id="ai-uploaded-thumb" style="width:65px;height:85px;object-fit:cover;border-radius:8px;border:1px solid #94a3b8;">
                            <div style="flex:1;" class="space-y-1">
                                <p id="ai-cloner-status" style="font-weight:800;color:#0f766e;margin:0;">⏳ جاري التحليل...</p>
                                <div style="display:flex;align-items:center;gap:8px;font-size:11px;">
                                    <span>اللون المستخرج:</span>
                                    <input type="color" id="ai-detected-color" value="#0c243c" style="width:36px;height:24px;border:none;cursor:pointer;">
                                </div>
                            </div>
                        </div>

                        <div style="background:#fff;border:1px solid #e2e8f0;padding:8px;border-radius:10px;" class="space-y-2">
                            <label style="display:flex;align-items:center;gap:6px;font-size:11px;font-weight:bold;cursor:pointer;">
                                <input type="checkbox" id="ai-apply-labname" checked> استبدال اسم المختبر بالنص المستخرج من الصورة
                            </label>
                            <input type="text" id="ai-detected-labname" style="width:100%;font-size:12px;" placeholder="اسم المختبر المستخرج...">

                            <label style="display:flex;align-items:center;gap:6px;font-size:11px;font-weight:bold;cursor:pointer;margin-top:4px;">
                                <input type="checkbox" id="ai-apply-logo" checked> اعتماد الشعار المقصوص من زاوية الصورة
                            </label>
                            <div style="display:flex;align-items:center;gap:8px;">
                                <img id="ai-cropped-logo-preview" style="width:45px;height:45px;object-fit:contain;border:1px dashed #94a3b8;border-radius:8px;background:#f8fafc;">
                                <select id="ai-logo-corner" onchange="reCropLogoCorner()" style="font-size:11px;flex:1;">
                                    <option value="left">قص الشعار من الزاوية اليسرى</option>
                                    <option value="right">قص الشعار من الزاوية اليمنى</option>
                                </select>
                            </div>
                        </div>

                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                            <div>
                                <label style="font-size:10px;font-weight:bold;">نمط الجدول:</label>
                                <select id="ai-detected-style" style="width:100%;">
                                    <option value="batoul">★ تصميم مزدوج (عربي/إنجليزي)</option>
                                    <option value="custom">★ تصميم مخصص بألوان الصورة</option>
                                    <option value="1">1. كلاسيكي ملون</option>
                                </select>
                            </div>
                            <div>
                                <label style="font-size:10px;font-weight:bold;">اتجاه الفحوصات:</label>
                                <select id="ai-detected-dir" style="width:100%;">
                                    <option value="ltr">يسار لليمين (English)</option>
                                    <option value="rtl">يمين لليسار (عربي)</option>
                                </select>
                            </div>
                        </div>

                        <input type="text" id="ai-detected-subtitle" style="width:100%;font-size:11px;" placeholder="العنوان الإنجليزي الفرعي (اختياري)">
                        <button type="button" onclick="applyClonedFormDesign()" style="width:100%;background:linear-gradient(135deg,#0f766e,#0284c7);color:#fff;padding:11px;border-radius:10px;font-weight:800;font-size:13px;border:none;cursor:pointer;">✨ اعتماد وتطبيق الفورمة والاسم والشعار</button>
                    </div>
                </div>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
    runSmartLabInterpretation();
};

window.switchLabAITab = function(tab) {
    const isRes = tab === 'results';
    document.getElementById('ai-panel-results').style.display = isRes ? 'block' : 'none';
    document.getElementById('ai-panel-cloner').style.display = isRes ? 'none' : 'block';
    document.getElementById('tab-ai-results').style.background = isRes ? '#0f766e' : '#ffffff';
    document.getElementById('tab-ai-results').style.color = isRes ? '#ffffff' : '#334155';
    document.getElementById('tab-ai-cloner').style.background = !isRes ? '#0f766e' : '#ffffff';
    document.getElementById('tab-ai-cloner').style.color = !isRes ? '#ffffff' : '#334155';
};

window._lastUploadedFormImg = null;
window.reCropLogoCorner = function() {
    const img = window._lastUploadedFormImg;
    if (!img) return;
    const corner = document.getElementById('ai-logo-corner')?.value || 'left';
    const c = document.createElement('canvas');
    const size = Math.min(img.width * 0.22, img.height * 0.16, 220);
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    const sx = corner === 'left' ? 10 : (img.width - size - 10);
    ctx.drawImage(img, Math.max(0, sx), 10, size, size, 0, 0, size, size);
    document.getElementById('ai-cropped-logo-preview').src = c.toDataURL('image/png');
};
window.analyzeFormImageWithAI = function(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const box = document.getElementById('ai-cloner-preview-box');
    const status = document.getElementById('ai-cloner-status');
    box.style.display = 'block';
    status.textContent = '⏳ جاري تحليل الألوان وقص الشعار...';

    const reader = new FileReader();
    reader.onload = function(e) {
        document.getElementById('ai-uploaded-thumb').src = e.target.result;
        const img = new Image();
        img.onload = function() {
            window._lastUploadedFormImg = img;
            reCropLogoCorner();

            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = 100; canvas.height = 100;
            ctx.drawImage(img, 0, 0, 100, 100);
            const data = ctx.getImageData(0, 0, 100, 25).data;
            let rSum = 0, gSum = 0, bSum = 0, count = 0;
            for (let i = 0; i < data.length; i += 4) {
                const r = data[i], g = data[i + 1], b = data[i + 2];
                if (!(r > 225 && g > 225 && b > 225)) { rSum += r; gSum += g; bSum += b; count++; }
            }
            if (count > 0) {
                document.getElementById('ai-detected-color').value = '#' + [rSum/count, gSum/count, bSum/count].map(x => Math.round(x).toString(16).padStart(2,'0')).join('');
            }

            if (typeof Tesseract !== 'undefined') {
                status.textContent = '⏳ جاري قراءة اسم المختبر (عربي / إنجليزي)...';
                Tesseract.recognize(e.target.result, 'ara+eng').then(({ data: { text } }) => {
                    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 3);
                    const arLine = lines.find(l => /[\u0600-\u06FF]/.test(l));
                    const enLine = lines.find(l => /^[A-Za-z\s&.-]+$/.test(l));
                    if (arLine) document.getElementById('ai-detected-labname').value = arLine.slice(0, 55);
                    if (enLine) document.getElementById('ai-detected-subtitle').value = enLine.slice(0, 60);
                    status.textContent = '✅ اكتمل التحليل! راجع الاسم والشعار أدناه:';
                }).catch(() => { status.textContent = '✅ تم استخراج الألوان وقص الشعار!'; });
            } else {
                status.textContent = '✅ تم استخراج الألوان وقص الشعار!';
            }
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
};

window.applyClonedFormDesign = function() {
    const d = (typeof getReportDesign === 'function') ? getReportDesign() : {};
    const s = JSON.parse(localStorage.getItem('labplus_settings') || '{"labName":"مختبر البتول للتحليلات المرضية والهرمونات","address":"العراق - ذي قار - الغراف","phone":"07800000000"}');

    d.themeColor = document.getElementById('ai-detected-color')?.value || '#0c243c';
    d.tableStyle = document.getElementById('ai-detected-style')?.value || 'custom';
    d.testNameDir = document.getElementById('ai-detected-dir')?.value || 'ltr';

    const sub = document.getElementById('ai-detected-subtitle')?.value.trim();
    if (sub) d.subTitleEn = sub;

    if (document.getElementById('ai-apply-logo')?.checked) {
        const cropped = document.getElementById('ai-cropped-logo-preview')?.src;
        if (cropped && cropped.startsWith('data:image')) d.logoImg = cropped;
    }

    if (document.getElementById('ai-apply-labname')?.checked) {
        const newName = document.getElementById('ai-detected-labname')?.value.trim();
        if (newName) {
            s.labName = newName;
            localStorage.setItem('labplus_settings', JSON.stringify(s));
        }
    }

    localStorage.setItem('labplus_report_design', JSON.stringify(d));
    alert('✅ تم اعتماد الفورمة والاسم والشعار الجديد بنجاح!');
    document.getElementById('ai-helper-modal')?.remove();

    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    if (allVisits.length > 0 && typeof printCustomLabReport === 'function') printCustomLabReport(allVisits[0]);
};

window.runSmartLabInterpretation = function() {
    const out = document.getElementById('ai-analysis-output');
    if (!out) return;
    const vid = Number(document.getElementById('ai-visit-select')?.value);
    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    const v = allVisits.find(x => Number(x.id) === vid);
    if (!v) { out.innerHTML = '<p style="text-align:center;color:#94a3b8;padding:16px;">لا توجد بيانات لعرضها.</p>'; return; }

    out.innerHTML = (v.tests || []).map(t => {
        const raw = v.results?.[t.code], num = parseFloat(raw);
        const rng = (typeof getEffectiveRange === 'function') ? getEffectiveRange(t, v.gender) : (t.range || '');
        const m = rng.match(/([\d.]+)\s*[-–]\s*([\d.]+)/);
        let badge = '<span style="background:#f1f5f9;color:#475569;padding:2px 8px;border-radius:99px;font-weight:bold;">بانتظار النتيجة</span>';
        if (raw && !isNaN(num) && m) {
            if (num > parseFloat(m[2])) badge = '<span style="background:#fee2e2;color:#dc2626;padding:2px 8px;border-radius:99px;font-weight:800;">مرتفع ↑</span>';
            else if (num < parseFloat(m[1])) badge = '<span style="background:#fef3c7;color:#d97706;padding:2px 8px;border-radius:99px;font-weight:800;">منخفض ↓</span>';
            else badge = '<span style="background:#dcfce7;color:#15803d;padding:2px 8px;border-radius:99px;font-weight:800;">طبيعي ✓</span>';
        }
        return `<div style="border:1px solid #e2e8f0;border-radius:12px;padding:10px;background:#fff;margin-bottom:6px;"><div style="display:flex;justify-content:space-between;align-items:center;"><strong>${t.name}</strong>${badge}</div><div style="font-size:11px;color:#475569;margin-top:3px;">النتيجة: <strong>${raw||'-'}</strong> ${t.unit||''} | الطبيعي: <strong>${rng||'-'}</strong></div></div>`;
    }).join('') || '<p style="text-align:center;color:#94a3b8;">لا توجد تحاليل مسجلة.</p>';
};

document.addEventListener('click', function(e) {
    const el = e.target.closest('button, a');
    if (!el) return;
    const txt = (el.textContent || '').trim();
    if (txt.includes('الذكاء الاصطناعي') || txt.includes('الأدوات الذكية') || txt.includes('الادوات الذكية') || txt.includes('AI Analysis')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        openLabAIModal();
    }
}, true);
// ميزة الإدخال الصوتي الذكي للنتائج (Voice-to-Result Entry)
(function initVoiceResultEntry() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null;
    let isListening = false;

    const voiceAliases = {
        'سكر': ['FBS', 'GLU', 'RBS'], 'الصائم': ['FBS'], 'التراكمي': ['HBA1C'],
        'هيموغلوبين': ['HB', 'HGB'], 'دم': ['HB', 'CBC'], 'غدة': ['TSH'], 'درقية': ['TSH'],
        'فيتامين': ['VITD', 'VITB12'], 'حديد': ['FERRITIN', 'IRON'], 'مخزون': ['FERRITIN'],
        'كوليسترول': ['CHOL'], 'دهون': ['TG', 'CHOL'], 'يوريا': ['UREA'], 'كرياتينين': ['CREAT']
    };

    window.toggleLabVoiceDictation = function(btn) {
        if (!SpeechRec) {
            alert('متصفحك الحالي لا يدعم الإدخال الصوتي؛ يُنصح باستخدام متصفح Google Chrome.');
            return;
        }
        if (isListening && recognition) {
            recognition.stop();
            return;
        }

        recognition = new SpeechRec();
        recognition.lang = 'ar-IQ';
        recognition.continuous = true;
        recognition.interimResults = false;

        recognition.onstart = () => {
            isListening = true;
            btn.innerHTML = '🔴 جاري الاستماع... انطق الفحص والنتيجة';
            btn.style.background = '#dc2626';
        };

        recognition.onend = () => {
            isListening = false;
            btn.innerHTML = '🎤 إملاء صوتي للنتائج';
            btn.style.background = 'linear-gradient(135deg,#0f766e,#0284c7)';
        };

        recognition.onresult = (event) => {
            const transcript = event.results[event.results.length - 1][0].transcript.trim().toLowerCase();
            const numMatch = transcript.match(/[\d]+(\.[\d]+)?/);
            if (!numMatch) return;
            const val = numMatch[0];

            const modal = btn.closest('.fixed, [id*="modal"]') || document;
            const inputs = Array.from(modal.querySelectorAll('input[id^="res-val-"]'));
            let matchedInput = null;

            // 1. المطابقة المباشرة برمز الفحص أو النص المجاور له في السطر
            for (const inp of inputs) {
                const code = inp.id.replace('res-val-', '').toLowerCase();
                const rowTxt = (inp.closest('tr, div')?.innerText || '').toLowerCase();
                if (transcript.includes(code) || (rowTxt && transcript.split(' ').some(w => w.length > 2 && rowTxt.includes(w)))) {
                    matchedInput = inp;
                    break;
                }
            }

            // 2. المطابقة عبر المرادفات الطبية العربية
            if (!matchedInput) {
                for (const [word, codes] of Object.entries(voiceAliases)) {
                    if (transcript.includes(word)) {
                        matchedInput = inputs.find(i => codes.includes(i.id.replace('res-val-', '').toUpperCase()));
                        if (matchedInput) break;
                    }
                }
            }

            if (matchedInput) {
                matchedInput.value = val;
                matchedInput.dispatchEvent(new Event('input', { bubbles: true }));
                matchedInput.style.background = '#dcfce7';
                matchedInput.style.borderColor = '#16a34a';
                setTimeout(() => { matchedInput.style.background = ''; }, 1500);
            }
        };

        recognition.start();
    };

    // حقن زر الإملاء الصوتي تلقائياً داخل نافذة إدخال النتائج عند فتحها
    new MutationObserver(() => {
        const resInputs = document.querySelectorAll('input[id^="res-val-"]');
        if (resInputs.length === 0) return;
        const container = resInputs[0].closest('.fixed, [id*="modal"]');
        if (!container || container.querySelector('#lab-voice-dictate-btn')) return;

        const targetHeader = container.querySelector('table')?.parentElement || resInputs[0].parentElement;
        if (targetHeader) {
            const vBtn = document.createElement('button');
            vBtn.id = 'lab-voice-dictate-btn';
            vBtn.type = 'button';
            vBtn.innerHTML = '🎤 إملاء صوتي للنتائج';
            vBtn.style.cssText = 'width:100%;margin-bottom:10px;background:linear-gradient(135deg,#0f766e,#0284c7);color:#fff;padding:10px;border-radius:12px;font-weight:800;font-size:13px;border:none;cursor:pointer;box-shadow:0 4px 10px rgba(15,118,110,0.25);';
            vBtn.onclick = () => toggleLabVoiceDictation(vBtn);
            targetHeader.insertAdjacentElement('beforebegin', vBtn);
        }
    }).observe(document.body, { childList: true, subtree: true });
})();
// ميزة المدقق الذكي للقيم الحرجة والمنطقية (Critical & Logic Delta Check)
(function initSmartCriticalValidator() {
    const rules = {
        'FBS':  { cLow: 50,  cHigh: 450, mMin: 15,  mMax: 1200, name: 'سكر الصائم' },
        'GLU':  { cLow: 50,  cHigh: 450, mMin: 15,  mMax: 1200, name: 'السكر' },
        'RBS':  { cLow: 50,  cHigh: 500, mMin: 15,  mMax: 1200, name: 'السكر العشوائي' },
        'HBA1C':{ cLow: 3.5, cHigh: 15,  mMin: 2.5, mMax: 25,   name: 'السكر التراكمي', decHint: true },
        'HB':   { cLow: 7.0, cHigh: 20.0,mMin: 2.0, mMax: 28,   name: 'الهيموغلوبين', decHint: true },
        'HGB':  { cLow: 7.0, cHigh: 20.0,mMin: 2.0, mMax: 28,   name: 'الهيموغلوبين', decHint: true },
        'PLT':  { cLow: 40,  cHigh: 900, mMin: 5,   mMax: 2000, name: 'الصفائح الدموية' },
        'WBC':  { cLow: 2.0, cHigh: 35.0,mMin: 0.2, mMax: 300,  name: 'كريات الدم البيضاء', decHint: true },
        'K':    { cLow: 2.8, cHigh: 6.2, mMin: 1.5, mMax: 10,   name: 'البوتاسيوم', decHint: true },
        'NA':   { cLow: 120, cHigh: 160, mMin: 90,  mMax: 200,  name: 'الصوديوم' },
        'CA':   { cLow: 6.5, cHigh: 13.0,mMin: 3.0, mMax: 20,   name: 'الكالسيوم', decHint: true },
        'CREAT':{ cLow: 0.2, cHigh: 5.0, mMin: 0.1, mMax: 30,   name: 'الكرياتينين', decHint: true },
        'UREA': { cLow: 5,   cHigh: 150, mMin: 2,   mMax: 500,  name: 'اليوريا' },
        'TSH':  { cLow: 0.05,cHigh: 25,  mMin: 0.001,mMax: 150, name: 'هرمون الغدة الدرقية', decHint: true }
    };

    document.addEventListener('input', function(e) {
        const inp = e.target;
        if (!inp || !inp.id || !inp.id.startsWith('res-val-')) return;

        const code = inp.id.replace('res-val-', '').toUpperCase();
        const val = parseFloat(inp.value);
        const container = inp.closest('td, div') || inp.parentElement;
        let alertBox = container.querySelector('.smart-val-alert');

        if (isNaN(val) || !rules[code]) {
            if (alertBox) alertBox.remove();
            inp.style.boxShadow = '';
            return;
        }

        const r = rules[code];
        let msg = '';
        let type = '';

        // 1. فحص المنطقية ونسيان الفارزة العشرية
        if (val < r.mMin || val > r.mMax) {
            type = 'logic';
            const suggested = (val > r.mMax && r.decHint) ? ` (هل تقصد ${(val / 10).toFixed(1)}؟)` : '';
            msg = `⚠️ قيمة غير منطقية لـ ${r.name}${suggested}`;
        }
        // 2. فحص القيم الحرجة سريرياً
        else if (val <= r.cLow || val >= r.cHigh) {
            type = 'critical';
            msg = `🚨 قيمة حرجة (${val})! يُرجى التأكد وإبلاغ الطبيب فوراً`;
        }

        if (msg) {
            if (!alertBox) {
                alertBox = document.createElement('div');
                alertBox.className = 'smart-val-alert';
                container.appendChild(alertBox);
            }
            const isCrit = type === 'critical';
            inp.style.borderColor = isCrit ? '#dc2626' : '#d97706';
            inp.style.boxShadow = isCrit ? '0 0 0 3px rgba(220,38,38,0.2)' : '0 0 0 3px rgba(217,119,6,0.2)';
            alertBox.style.cssText = `margin-top:4px;padding:4px 8px;border-radius:6px;font-size:10.5px;font-weight:800;background:${isCrit ? '#fef2f2' : '#fffbeb'};color:${isCrit ? '#b91c1c' : '#b45309'};border:1px solid ${isCrit ? '#fecaca' : '#fde68a'};`;
            alertBox.textContent = msg;
        } else {
            if (alertBox) alertBox.remove();
            inp.style.boxShadow = '';
        }
    }, true);
})();
// ميزة الرسم البياني لتطور حالة المريض (Patient History Trend Chart)
(function initPatientTrendChart() {
    window.buildPatientTrendHTML = function(visit) {
        if (!visit) return '';
        const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
        const cleanName = (visit.name || '').trim().toLowerCase();
        const cleanPhone = (visit.phone || '').replace(/\D/g, '');

        // جلب جميع زيارات نفس المريض مرتبة من الأقدم للأحدث
        const history = allVisits.filter(v =>
            (cleanName && (v.name || '').trim().toLowerCase() === cleanName) ||
            (cleanPhone.length >= 7 && (v.phone || '').replace(/\D/g, '').endsWith(cleanPhone.slice(-8)))
        ).sort((a, b) => Number(a.id) - Number(b.id));

        if (history.length < 2) {
            return `<div style="background:#f8fafc;border:1px dashed #cbd5e1;border-radius:12px;padding:10px;text-align:center;font-size:11px;color:#64748b;margin-top:8px;">
                📈 <strong>منحنى تطور الحالة:</strong> هذه أول زيارة مسجلة لهذا المريض؛ سيظهر الرسم البياني تلقائياً عند زيارته القادمة للمقارنة.
            </div>`;
        }

        // استخراج التحاليل التي تكررت مرتين على الأقل
        const testSeries = {};
        history.forEach(h => {
            (h.tests || []).forEach(t => {
                const code = (t.code || '').toUpperCase();
                const val = parseFloat(h.results?.[t.code]);
                if (code && !isNaN(val)) {
                    if (!testSeries[code]) testSeries[code] = { name: t.name, unit: t.unit || '', points: [] };
                    testSeries[code].points.push({ date: h.date || '', val });
                }
            });
        });

        const repeatable = Object.values(testSeries).filter(s => s.points.length >= 2);
        if (repeatable.length === 0) return '';

        const chartsHTML = repeatable.map(s => {
            const pts = s.points;
            const first = pts[0].val, last = pts[pts.length - 1].val;
            const diff = (last - first).toFixed(2);
            const trendBadge = last < first
                ? `<span style="background:#dcfce7;color:#15803d;padding:2px 8px;border-radius:99px;font-weight:800;">انخفاض (${diff}) ↓</span>`
                : (last > first
                    ? `<span style="background:#fee2e2;color:#dc2626;padding:2px 8px;border-radius:99px;font-weight:800;">ارتفاع (+${diff}) ↑</span>`
                    : `<span style="background:#e0f2fe;color:#0369a1;padding:2px 8px;border-radius:99px;font-weight:800;">مستقر (=)</span>`);

            const minV = Math.min(...pts.map(p => p.val)) * 0.85;
            const maxV = Math.max(...pts.map(p => p.val)) * 1.15 || 10;
            const w = 320, h = 95, padX = 28, padY = 18;
            const stepX = (w - padX * 2) / (pts.length - 1);

            const coords = pts.map((p, idx) => {
                const x = padX + idx * stepX;
                const y = h - padY - ((p.val - minV) / (maxV - minV || 1)) * (h - padY * 2);
                return { x, y, val: p.val, date: p.date };
            });

            const polyPoints = coords.map(c => `${c.x},${c.y}`).join(' ');
            const dotsSVG = coords.map(c => `
                <circle cx="${c.x}" cy="${c.y}" r="4.5" fill="#0f766e" stroke="#ffffff" stroke-width="1.5"/>
                <text x="${c.x}" y="${c.y - 7}" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">${c.val}</text>
                <text x="${c.x}" y="${h - 2}" text-anchor="middle" font-size="8.5" fill="#64748b">${c.date.slice(0, 10)}</text>
            `).join('');

            return `
            <div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:12px;padding:10px;margin-top:8px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                    <strong style="color:#0c243c;font-size:12.5px;">📈 مسار ${s.name} (${s.unit})</strong>
                    ${trendBadge}
                </div>
                <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:95px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;">
                    <polyline fill="none" stroke="#0d9488" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${polyPoints}"/>
                    ${dotsSVG}
                </svg>
            </div>`;
        }).join('');

        return `
        <div id="patient-trend-printable" style="margin-top:10px;border-top:2px solid #0f766e;padding-top:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="color:#0f766e;font-size:13px;">📊 التطور الزمني للمريض (${visit.name}) — ${history.length} زيارات</strong>
                <button type="button" onclick="printPatientTrendReport()" style="background:#0c243c;color:#fff;border:none;padding:5px 10px;border-radius:8px;font-size:11px;font-weight:bold;cursor:pointer;">🖨️ طباعة المنحنى</button>
            </div>
            ${chartsHTML}
        </div>`;
    };

    window.printPatientTrendReport = function() {
        const area = document.getElementById('patient-trend-printable');
        if (!area) return;
        const s = JSON.parse(localStorage.getItem('labplus_settings') || '{"labName":"مختبر البتول للتحليلات المرضية"}');
        const win = window.open('', '_blank');
        win.document.write(`<html lang="ar" dir="rtl"><head><title>منحنى تطور الحالة</title><style>body{font-family:Tahoma,sans-serif;padding:16px;-webkit-print-color-adjust:exact;}button{display:none!important;}</style></head><body><h2 style="text-align:center;color:#0c243c;margin-bottom:4px;">${s.labName}</h2><p style="text-align:center;color:#475569;font-size:12px;margin-top:0;">تقرير المتابعة الدورية ومنحنى تطور النتائج المخبرية</p>${area.innerHTML}<script>window.print();<\/script></body></html>`);
        win.document.close();
    };

    // دمج المنحنى تلقائياً داخل نافذة تفسير النتائج الذكية
    const _origInterpret = window.runSmartLabInterpretation;
    window.runSmartLabInterpretation = function() {
        if (typeof _origInterpret === 'function') _origInterpret();
        const out = document.getElementById('ai-analysis-output');
        const vid = Number(document.getElementById('ai-visit-select')?.value);
        const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
        const v = allVisits.find(x => Number(x.id) === vid);
        if (out && v) out.insertAdjacentHTML('beforeend', buildPatientTrendHTML(v));
    };
})();
