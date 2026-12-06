// السيطرة الكاملة على حفظ النتائج وتغيير الحالة إلى مكتمل + الطباعة بالتصميم المخصص
(function masterPrintAndSaveTakeover() {
    window.saveCurrentResultsToStorage = function() {
        const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
        const visibleModals = Array.from(document.querySelectorAll('.fixed, [id*="modal"]')).filter(el => !el.classList.contains('hidden') && el.offsetParent !== null);
        const modalText = visibleModals.map(m => m.innerText).join(' ');

        const bcMatch = modalText.match(/LP\d+/);
        let targetVisit = bcMatch ? allVisits.find(v => v.barcode === bcMatch[0]) : null;
        if (!targetVisit) targetVisit = allVisits.find(v => v.name && modalText.includes(v.name));
        if (!targetVisit) return null;

        // جمع جميع القيم المكتوبة في خانات النتائج داخل النافذة المفتوحة
        if (!targetVisit.results) targetVisit.results = {};
        let hasAnyResult = false;

        document.querySelectorAll('input[id^="res-val-"], select[id^="res-val-"], textarea[id^="res-val-"]').forEach(inp => {
            const code = inp.id.replace('res-val-', '');
            const val = (inp.value || '').trim();
            if (val !== '') {
                targetVisit.results[code] = val;
                hasAnyResult = true;
            }
        });

        // تغيير الحالة إلى مكتمل تلقائياً
        if (hasAnyResult) {
            targetVisit.status = 'Completed';
        }

        // حفظ التحديث في التخزين المحلي وفي متغير البرنامج الحي
        localStorage.setItem('labplus_visits', JSON.stringify(allVisits));
        if (typeof visits !== 'undefined' && Array.isArray(visits)) {
            const idx = visits.findIndex(x => Number(x.id) === Number(targetVisit.id));
            if (idx !== -1) visits[idx] = targetVisit;
        }

        // تحديث واجهة الجدول الرئيسي فوراً
        if (typeof renderVisits === 'function') renderVisits();
        else if (typeof updateDashboard === 'function') updateDashboard();

        return targetVisit;
    };

    window.triggerCustomPrintForCurrent = function(visitId = null) {
        const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
        const docMap = JSON.parse(localStorage.getItem('labplus_visit_doctors') || '{}');
        let targetVisit = visitId ? allVisits.find(v => Number(v.id) === Number(visitId)) : saveCurrentResultsToStorage();

        if (!targetVisit && allVisits.length > 0) targetVisit = allVisits[0];
        if (targetVisit) {
            const currentSelectDoc = document.getElementById('reg-ref-doctor-select')?.value;
            targetVisit.doctor = targetVisit.doctor || targetVisit.refDoctor || docMap[targetVisit.barcode] || docMap[targetVisit.name] || currentSelectDoc || '';
            if (typeof printCustomLabReport === 'function') printCustomLabReport(targetVisit);
        }
    };

    setInterval(() => {
        document.querySelectorAll('button').forEach(btn => {
            const txt = (btn.textContent || '').trim();
            const isResultSaveBtn = txt.includes('حفظ النتائج') || txt.includes('حفظ النتيجة') || txt.includes('حفظ وطباعة');
            const isPrintOnlyBtn = txt.includes('طباعة') && !txt.includes('وصل') && !txt.includes('باركود') && !isResultSaveBtn;

            if ((isResultSaveBtn || isPrintOnlyBtn) && !btn.dataset.masterPrintBound) {
                btn.dataset.masterPrintBound = '1';
                btn.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopImmediatePropagation();

                    const savedVisit = saveCurrentResultsToStorage();

                    if (txt.includes('طباعة') && savedVisit) {
                        triggerCustomPrintForCurrent(savedVisit.id);
                    } else if (isResultSaveBtn) {
                        // إغلاق نافذة النتائج بعد الحفظ
                        const modal = btn.closest('.fixed, [id*="modal"]');
                        if (modal) modal.classList.add('hidden');
                        alert('✅ تم حفظ النتائج وتحديث حالة المريض إلى (مكتمل) بنجاح!');
                    }
                }, true);
            }
        });
    }, 300);

    window.printVisit = function(id) { triggerCustomPrintForCurrent(id); };
    window.printReport = function(id) { triggerCustomPrintForCurrent(id); };
    window.printCustomReport = function(v) {
        if (typeof v === 'object' && v !== null) triggerCustomPrintForCurrent(v.id);
        else triggerCustomPrintForCurrent(v);
    };
})();
