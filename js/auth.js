document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    const message = document.getElementById('message');

    try {
        const data = await apiCall('/auth/login', 'POST', { email, password, role });
        localStorage.setItem('token', data.accessToken);
        localStorage.setItem('user', JSON.stringify(data));

        if (data.role === 'admin') {
            window.location.href = 'admin-dashboard.html';
        } else {
            window.location.href = 'employee-dashboard.html';
        }
    } catch (err) {
        message.innerText = err.message;
    }
});
