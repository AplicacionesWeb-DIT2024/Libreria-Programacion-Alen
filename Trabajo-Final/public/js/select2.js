$(document).ready(function () {
    $('.select2').each(function () {
        const $select = $(this);
        const enModal = $select.closest('.modal').length > 0;

        $select.select2({
            placeholder: $select.data('placeholder') || 'Seleccione una opción',
            allowClear: true,
            width: '100%',
            dropdownParent: enModal ? $select.parent() : $('body'),
        });
    });
});