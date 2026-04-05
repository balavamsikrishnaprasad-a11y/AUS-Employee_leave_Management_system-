(async () => {
    try {
        // 1. Login as admin
        const loginRes = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@example.com', password: 'admin123', role: 'admin' })
        });
        const loginData = await loginRes.json();
        if (!loginRes.ok) throw new Error('Login failed: ' + loginData.message);
        
        const token = loginData.accessToken;
        console.log('Login successful, token:', token.substring(0, 10) + '...');

        // 2. Fetch employees to get an ID
        const empRes = await fetch('http://localhost:5000/api/employees/all', {
            headers: { 'Authorization': 'Bearer ' + token }
        });
        const employees = await empRes.json();
        const emp = employees[0];
        console.log('Employee to update:', emp.id);

        // 3. Update employee
        const updateRes = await fetch(`http://localhost:5000/api/employees/${emp.id}`, {
            method: 'PUT',
            headers: {
                'Authorization': 'Bearer ' + token,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: 'Updated Name',
                email: emp.email,
                department: emp.department,
                leave_balance: emp.leave_balance
            })
        });
        
        const updateText = await updateRes.text();
        console.log('Update response status:', updateRes.status);
        console.log('Update response body:', updateText);
    } catch (e) {
        console.error(e);
    }
})();
