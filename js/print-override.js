// السيطرة الكاملة على جميع أزرار الطباعة وربطها بالتصميم المخصص واسم الطبيب
(function masterPrintTakeover() {
    // 1. دالة ذكية لاستخراج المريض المفتوح حالياً وطباعته بالتصميم المخصص
    window.triggerCustomPrintForCurrent = function(visitId = null) {
        const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
        const docMap = JSON.parse(localStorage.getItem('labplus_visit_doctors') || '{}');
        let targetVisit = null;

        if (visitId) {
            targetVisit = allVisits.find(v => Number(v.id) === Number(visitId));
        }

        // إذا لم يُمرر المعرّف، ابحث عن المريض المعروض في النافذة المفتوحة حالياً
        if (!targetVisit) {
            const visibleModals = Array.from(document.querySelectorAll('.fixed, [id*="modal"]')).filter(el => !el.classList.contains('hidden') && el.offsetParent !== null);
            const modalText = visibleModals.map(m => m.innerText).join(' ');
            
            // البحث بالباركود أولاً ثم بالاسم
            const bcMatch = modalText.match(/LP\d+/);
            if (bcMatch) targetVisit = allVisits.find(v => v.barcode === bcMatch[0]);
            if (!targetVisit) targetVisit = allVisits.find(v => v.name && modalText.includes(v.name));
        }

        if (!targetVisit && allVisits.length > 0) targetVisit = allVisits[0];

        if (targetVisit) {
            // إرفاق اسم الطبيب من كافة المصادر المحتملة
            const currentSelectDoc = document.getElementById('reg-ref-doctor-select')?.value;
            targetVisit.doctor = targetVisit.doctor || targetVisit.refDoctor || docMap[targetVisit.barcode] || docMap[targetVisit.name] || currentSelectDoc || '';
            
            if (typeof printCustomLabReport === 'function') {
                printCustomLabReport(targetVisit);
            } else {
                alert('يرجى التأكد من تحميل ملف التصميم بنجاح.');
            }
        }
    };

    // 2. مراقبة مستمرة لاستبدال وظيفة أي زر طباعة يظهر في الشاشة
    // 2. إيقاف الطباعة القديمة فوراً وفتح التقرير المخصص مباشرة ضمن ضغطة المستخدم
    setInterval(() => {
        document.querySelectorAll('button').forEach(btn => {
            const txt = (btn.textContent || '').trim();
            if (txt.includes('طباعة') && !txt.includes('وصل') && !txt.includes('باركود') && !btn.dataset.masterPrintBound) {
                btn.dataset.masterPrintBound = '1';
                btn.addEventListener('click', function(e) {
                    // إذا كان زر حفظ وطباعة، نحفظ النتائج أولاً إن وجدت دالة الحفظ ثم نطبع المخصص مباشرة
                    if (txt.includes('حفظ') && typeof saveVisitResults === 'function') {
                        try { saveVisitResults(false); } catch (err) {}
                    }
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    triggerCustomPrintForCurrent();
                }, true);
            }
        });
    }, 300);

    // 3. استبدال دوال الطباعة العامة بالكامل
    window.printVisit = function(id) { triggerCustomPrintForCurrent(id); };
    window.printReport = function(id) { triggerCustomPrintForCurrent(id); };
    window.printCustomReport = function(v) {
        if (typeof v === 'object' && v !== null) triggerCustomPrintForCurrent(v.id);
        else triggerCustomPrintForCurrent(v);
    };
})();
