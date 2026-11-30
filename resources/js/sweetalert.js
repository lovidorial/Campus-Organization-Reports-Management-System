import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';
import '../css/sweetalert.css';

const classes = {
    popup: 'orgtrack-swal-popup',
    title: 'orgtrack-swal-title',
    htmlContainer: 'orgtrack-swal-message',
    confirmButton: 'orgtrack-swal-confirm',
    cancelButton: 'orgtrack-swal-cancel',
};
const defaults = { buttonsStyling: false, customClass: classes };

export const showSuccess = (message, options = {}) => Swal.fire({ ...defaults, icon: 'success', title: options.title || 'Success', text: message, ...options });
export const showError = (message, options = {}) => Swal.fire({ ...defaults, icon: 'error', title: options.title || 'Something went wrong', text: message, ...options });
export const showWarning = (message, options = {}) => Swal.fire({ ...defaults, icon: 'warning', title: options.title || 'Please note', text: message, ...options });
export const showInfo = (message, options = {}) => Swal.fire({ ...defaults, icon: 'info', title: options.title || 'Information', text: message, ...options });

export const showConfirmation = async (options = {}) => {
    const requiredText = options.type || '';
    const variantClasses = {
        danger: 'orgtrack-swal-confirm--danger',
        success: 'orgtrack-swal-confirm--success',
        primary: 'orgtrack-swal-confirm--success',
        archive: 'orgtrack-swal-confirm--archive',
        warning: 'orgtrack-swal-confirm--warning',
    };
    const result = await Swal.fire({
        ...defaults,
        title: options.title || 'Are you sure?',
        text: options.message || '',
        icon: ['danger', 'archive', 'warning'].includes(options.variant) ? 'warning' : 'question',
        input: requiredText ? 'text' : undefined,
        inputAttributes: requiredText ? { autocomplete: 'off', autocapitalize: 'off' } : undefined,
        inputPlaceholder: requiredText ? `Type ${requiredText} to continue` : undefined,
        inputValidator: requiredText ? (value) => value === requiredText ? undefined : `Type ${requiredText} exactly to continue.` : undefined,
        showCancelButton: true,
        reverseButtons: true,
        focusCancel: options.variant === 'danger',
        confirmButtonText: options.label || 'Confirm',
        cancelButtonText: options.cancelLabel || 'Cancel',
        customClass: { ...classes, confirmButton: `orgtrack-swal-confirm ${variantClasses[options.variant] || ''}`.trim() },
    });
    return result.isConfirmed;
};

export const showLoading = (title = 'Please wait', message = 'Your request is being processed.') => Swal.fire({
    ...defaults, title, text: message, allowOutsideClick: false, allowEscapeKey: false,
    showConfirmButton: false, didOpen: () => Swal.showLoading(),
});
export const closeLoading = () => Swal.close();

const toast = Swal.mixin({ ...defaults, toast: true, position: 'top-end', showConfirmButton: false, timerProgressBar: true });
export const showToast = (message, options = {}) => toast.fire({
    icon: options.icon || 'success',
    title: message,
    timer: options.timer ?? Math.min(8000, Math.max(3000, 2500 + String(message).length * 35)),
    ...options,
});

export const installConfirmations = () => {
    document.addEventListener('submit', (event) => {
        const form = event.target;
        if (!(form instanceof HTMLFormElement) || !form.hasAttribute('data-confirm')) return;
        if (form.dataset.orgConfirmPending === 'true') {
            event.preventDefault();
            event.stopImmediatePropagation();
            return;
        }
        if (form.dataset.orgConfirmBypass === 'true') {
            delete form.dataset.orgConfirmBypass;
            return;
        }
        event.preventDefault();
        event.stopImmediatePropagation();
        form.dataset.orgConfirmPending = 'true';
        const submitter = event.submitter instanceof HTMLButtonElement ? event.submitter : null;

        showConfirmation({
            title: form.dataset.confirmTitle,
            message: form.dataset.confirmMessage,
            label: form.dataset.confirmLabel,
            cancelLabel: form.dataset.confirmCancelLabel,
            variant: form.dataset.confirmVariant,
            type: form.dataset.confirmType,
        }).then((confirmed) => {
            if (!confirmed || !form.isConnected) {
                delete form.dataset.orgConfirmPending;
                return;
            }
            const requiredText = form.dataset.confirmType || '';
            if (requiredText) {
                form.querySelector('input[name="confirm_name"][data-org-confirm-generated]')?.remove();
                const hidden = document.createElement('input');
                hidden.type = 'hidden';
                hidden.name = 'confirm_name';
                hidden.value = requiredText;
                hidden.dataset.orgConfirmGenerated = 'true';
                form.append(hidden);
            }
            form.dataset.orgConfirmBypass = 'true';
            delete form.dataset.orgConfirmPending;
            if (typeof form.requestSubmit === 'function') form.requestSubmit(submitter || undefined);
            else form.submit();
        }).catch(() => {
            delete form.dataset.orgConfirmPending;
            showError('The confirmation could not be completed. Please try again.');
        });
    }, true);
};

export const consumeFlashMessages = () => {
    const flash = document.querySelector('[data-orgtrack-flash]');
    if (!flash) return;
    const actionUrl = flash.dataset.actionUrl;
    const actionLabel = flash.dataset.actionLabel;
    const action = actionUrl && actionLabel ? document.createElement('a') : null;
    if (action) {
        action.href = actionUrl;
        action.textContent = actionLabel;
        action.className = 'orgtrack-swal-action';
    }
    const options = action ? { footer: action } : {};
    if (flash.dataset.error) return showError(flash.dataset.error);
    if (flash.dataset.warning) return showWarning(flash.dataset.warning);
    if (flash.dataset.success || flash.dataset.profileSuccess || flash.dataset.passwordSuccess) {
        return showToast(flash.dataset.success || flash.dataset.profileSuccess || flash.dataset.passwordSuccess, options);
    }
    if (flash.dataset.info) showToast(flash.dataset.info, { icon: 'info', ...options });
};

export { Swal };