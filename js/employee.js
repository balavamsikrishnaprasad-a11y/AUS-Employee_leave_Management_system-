document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'employee') {
        window.location.href = 'index.html';
        return;
    }
    document.getElementById('user-display-name').innerText = user.name;
    loadProfile();
    loadHistory();
});

function showSection(section) {
    document.getElementById('profile-section').style.display = 'none';
    document.getElementById('history-section').style.display = 'none';
    
    document.getElementById(`${section}-section`).style.display = 'block';
    document.getElementById('section-title').innerText = section === 'profile' ? 'My Profile' : 'Leave History';

    document.querySelectorAll('.nav-links a').forEach(link => link.classList.remove('active'));
    event.target.classList.add('active');
}

async function loadProfile() {
    try {
        const profile = await apiCall('/employees/profile');
        document.getElementById('leave-balance').innerText = profile.leave_balance;
    } catch (err) {
        console.error(err);
    }
}

async function loadHistory() {
    try {
        const history = await apiCall('/leaves/my-leaves');
        const tbody = document.getElementById('history-table-body');
        tbody.innerHTML = history.map(leave => `
            <tr>
                <td>${new Date(leave.start_date).toLocaleDateString()} - ${new Date(leave.end_date).toLocaleDateString()}</td>
                <td>${leave.days}</td>
                <td>${leave.type}</td>
                <td>${leave.reason || '-'}</td>
                <td><span class="status status-${leave.status.toLowerCase()}">${leave.status}</span></td>
            </tr>
        `).join('');
    } catch (err) {
        console.error(err);
    }
}

document.getElementById('applyLeaveForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const start_date = document.getElementById('start-date').value;
    const end_date = document.getElementById('end-date').value;
    const type = document.getElementById('leave-type').value;
    const reason = document.getElementById('reason').value;

    const start = new Date(start_date);
    const end = new Date(end_date);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    if (days <= 0) {
        alert('End date must be after start date!');
        return;
    }

    try {
        await apiCall('/leaves/apply', 'POST', { start_date, end_date, days, type, reason });
        alert('Leave request submitted!');
        loadProfile();
        loadHistory();
        e.target.reset();
    } catch (err) {
        alert(err.message);
    }
});
