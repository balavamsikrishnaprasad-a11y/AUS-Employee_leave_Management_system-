document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
        window.location.href = 'index.html';
        return;
    }
    document.getElementById('admin-name').innerText = user.name;
    loadStats();
    loadEmployees();
    loadLeaves();
});

function showSection(section) {
    document.getElementById('dashboard-section').style.display = 'none';
    document.getElementById('employees-section').style.display = 'none';
    document.getElementById('leaves-section').style.display = 'none';
    
    document.getElementById(`${section}-section`).style.display = 'block';
    document.getElementById('section-title').innerText = section.charAt(0).toUpperCase() + section.slice(1);

    // Update active link
    document.querySelectorAll('.nav-links a').forEach(link => link.classList.remove('active'));
    event.target.classList.add('active');
}

async function loadStats() {
    try {
        const stats = await apiCall('/employees/stats');
        document.getElementById('total-employees').innerText = stats.totalEmployees;
        document.getElementById('pending-leaves').innerText = stats.pendingLeaves;
        document.getElementById('approved-leaves').innerText = stats.approvedLeaves;
    } catch (err) {
        console.error(err);
    }
}

async function loadEmployees() {
    try {
        const employees = await apiCall('/employees/all');
        const tbody = document.getElementById('employees-table-body');
        tbody.innerHTML = employees.map(emp => `
            <tr>
                <td>${emp.name}</td>
                <td>${emp.email}</td>
                <td>${emp.department}</td>
                <td>${emp.leave_balance}</td>
                <td>
                    <button class="btn" style="background: var(--success-color); padding: 0.25rem 0.5rem; width: auto; margin-right: 0.5rem;" onclick="openEditModal(${emp.id}, '${(emp.name || '').replace(/'/g, "\\'")}', '${emp.email}', '${emp.department}', ${emp.leave_balance})">Edit</button>
                    <button class="btn" style="background: var(--danger-color); padding: 0.25rem 0.5rem; width: auto;" onclick="deleteEmployee(${emp.id})">Delete</button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        console.error(err);
    }
}

async function loadLeaves() {
    try {
        const leaves = await apiCall('/leaves/all');
        const tbody = document.getElementById('leaves-table-body');
        tbody.innerHTML = leaves.map(leave => {
            const reason = leave.reason ? leave.reason.substring(0, 50) + (leave.reason.length > 50 ? '...' : '') : 'N/A';
            return `
            <tr>
                <td>${leave.employee_name}</td>
                <td>${new Date(leave.start_date).toLocaleDateString()} - ${new Date(leave.end_date).toLocaleDateString()}</td>
                <td>${leave.days}</td>
                <td>${leave.type}</td>
                <td>${reason}</td>
                <td><span class="status status-${leave.status.toLowerCase()}">${leave.status}</span></td>
                <td>
                    <button class="btn" style="background: var(--primary-color); padding: 0.25rem 0.5rem; width: auto; margin-right: 0.25rem;" onclick="showLeaveDetails(${leave.id})">Details</button>
                    ${leave.status === 'Pending' ? `
                        <button class="btn" style="background: var(--success-color); padding: 0.25rem 0.5rem; width: auto; margin-right: 0.25rem;" onclick="updateStatus(${leave.id}, 'Approved')">Approve</button>
                        <button class="btn" style="background: var(--danger-color); padding: 0.25rem 0.5rem; width: auto;" onclick="updateStatus(${leave.id}, 'Rejected')">Reject</button>
                    ` : ''}
                </td>
            </tr>
        `;
        }).join('');
    } catch (err) {
        console.error(err);
    }
}

async function updateStatus(id, status) {
    if (!confirm(`Are you sure you want to ${status.toLowerCase()} this request?`)) return;
    try {
        await apiCall(`/leaves/${id}/status`, 'PUT', { status });
        loadLeaves();
        loadStats();
        loadEmployees();
    } catch (err) {
        alert(err.message);
    }
}

async function showLeaveDetails(leaveId) {
    try {
        const leaves = await apiCall('/leaves/all');
        const leave = leaves.find(l => l.id === leaveId);
        
        if (!leave) {
            alert('Leave request not found');
            return;
        }

        document.getElementById('detail-employee').innerText = leave.employee_name;
        document.getElementById('detail-start').innerText = new Date(leave.start_date).toLocaleDateString();
        document.getElementById('detail-end').innerText = new Date(leave.end_date).toLocaleDateString();
        document.getElementById('detail-days').innerText = leave.days;
        document.getElementById('detail-type').innerText = leave.type;
        document.getElementById('detail-status').innerText = leave.status;
        document.getElementById('detail-reason').innerText = leave.reason || 'No reason provided';
        
        // Add action buttons if pending
        const actionsDiv = document.getElementById('detail-actions');
        if (leave.status === 'Pending') {
            actionsDiv.innerHTML = `
                <button class="btn" style="background: var(--success-color); flex: 1;" onclick="updateStatusAndClose(${leave.id}, 'Approved')">Approve</button>
                <button class="btn" style="background: var(--danger-color); flex: 1;" onclick="updateStatusAndClose(${leave.id}, 'Rejected')">Reject</button>
            `;
        } else {
            actionsDiv.innerHTML = `<p style="color: #666;">This request has already been ${leave.status.toLowerCase()}.</p>`;
        }
        
        openModal('leaveDetailsModal');
    } catch (err) {
        console.error(err);
        alert('Error loading leave details');
    }
}

async function updateStatusAndClose(id, status) {
    if (!confirm(`Are you sure you want to ${status.toLowerCase()} this request?`)) return;
    try {
        await apiCall(`/leaves/${id}/status`, 'PUT', { status });
        closeModal('leaveDetailsModal');
        loadLeaves();
        loadStats();
        loadEmployees();
    } catch (err) {
        alert(err.message);
    }
}

async function deleteEmployee(id) {
    if (!confirm('Are you sure you want to delete this employee?')) return;
    try {
        await apiCall(`/employees/${id}`, 'DELETE');
        loadEmployees();
        loadStats();
    } catch (err) {
        alert(err.message);
    }
}

document.getElementById('addEmployeeForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('emp-name').value;
    const email = document.getElementById('emp-email').value;
    const department = document.getElementById('emp-dept').value;
    const password = document.getElementById('emp-pass').value;

    try {
        await apiCall('/auth/register-employee', 'POST', { name, email, department, password });
        alert('Employee added successfully!');
        closeModal('employeeModal');
        loadEmployees();
        loadStats();
    } catch (err) {
        alert(err.message);
    }
});

function openModal(id) { document.getElementById(id).style.display = 'flex'; }
function closeModal(id) { document.getElementById(id).style.display = 'none'; }

function openEditModal(id, name, email, department, leave_balance) {
    document.getElementById('edit-emp-id').value = id;
    document.getElementById('edit-emp-name').value = name;
    document.getElementById('edit-emp-email').value = email;
    document.getElementById('edit-emp-dept').value = department;
    document.getElementById('edit-emp-leave').value = leave_balance;
    document.getElementById('edit-emp-pass').value = '';
    openModal('editEmployeeModal');
}

document.getElementById('editEmployeeForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-emp-id').value;
    const name = document.getElementById('edit-emp-name').value;
    const email = document.getElementById('edit-emp-email').value;
    const department = document.getElementById('edit-emp-dept').value;
    const leave_balance = document.getElementById('edit-emp-leave').value;
    const password = document.getElementById('edit-emp-pass').value;

    const payload = { name, email, department, leave_balance };
    if (password) payload.password = password;

    try {
        await apiCall(`/employees/${id}`, 'PUT', payload);
        alert('Employee updated successfully!');
        closeModal('editEmployeeModal');
        loadEmployees();
    } catch (err) {
        alert(err.message);
    }
});
