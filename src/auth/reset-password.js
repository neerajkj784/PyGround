(() => {
    const form = document.getElementById('resetForm');
    const button = document.getElementById('sendReset');
    const notice = document.getElementById('notice');
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (button.disabled || !form.reportValidity()) return;
        button.disabled = true;
        button.textContent = 'Sending…';
        notice.textContent = '';
        try {
            const {auth, authSdk} = await window.fieldworkAccount.connect();
            await authSdk.sendPasswordResetEmail(auth, form.elements.email.value.trim());
            notice.textContent = 'If an account uses this email, you’ll receive a password reset link. Check your inbox and spam folder.';
        } catch (error) {
            const messages = {
                'auth/invalid-email': 'Enter a valid email address.',
                'auth/too-many-requests': 'Too many attempts. Please try again later.',
                'auth/network-request-failed': 'Could not send the link. Check your connection and try again.',
                'auth/user-not-found': 'If an account uses this email, you’ll receive a password reset link. Check your inbox and spam folder.'
            };
            notice.textContent = messages[error.code] || 'Could not send the reset link. Please try again.';
        } finally {
            button.disabled = false;
            button.textContent = 'Send reset link';
        }
    });
})();
