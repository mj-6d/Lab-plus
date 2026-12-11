    <script src="https://cloudflare.com"></script>
    <script src="https://unpkg.com"></script>
    <script>
        (function loadCleanLabPlusModules() {
            const v = Date.now();
            [
                'js/app.js',
                'js/fix.js',
                'js/js/stats.js',
                'js/archive.js',
                'js/whatsapp.js',
                'js/doctors.js',
                'js/ai-helper.js',
                'js/reports-engine.js',
                'js/ui-core.js'
            ].forEach(src => document.write('<script src="' + src + '?v=' + v + '"><\/script>'));
        })();
    </script>
</body>
</html>
