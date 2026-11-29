(function () {
    const MAXIMO_ALTO = 260; 

    function actualizar(textarea) {
        const max = Number(textarea.getAttribute('maxlength')) || 0;
        const largo = textarea.value.length;
        const contador = document.getElementById(textarea.id + '-contador');

        if (contador && max) {
            contador.textContent = largo.toLocaleString('es-AR') + ' / ' + max.toLocaleString('es-AR');
            const cerca = largo >= max * 0.95;
            contador.classList.toggle('text-danger', cerca);
            contador.classList.toggle('text-muted', !cerca);
        }

        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight + 2, MAXIMO_ALTO) + 'px';
    }

    document.addEventListener('input', function (e) {
        if (e.target.matches('textarea[data-contador]')) actualizar(e.target);
    });

    document.addEventListener('shown.bs.modal', function (e) {
        e.target.querySelectorAll('textarea[data-contador]').forEach(actualizar);
    });

    document.querySelectorAll('textarea[data-contador]').forEach(actualizar);
})();