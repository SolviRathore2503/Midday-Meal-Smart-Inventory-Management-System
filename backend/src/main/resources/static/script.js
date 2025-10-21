// ========================================
// SMART INVENTORY MANAGEMENT SYSTEM (Frontend JS)
// Backend: Spring Boot (running on localhost:8080/api)
// ========================================

const API_BASE = 'http://localhost:8080/api'; // Backend base URL

// --------------------- LOGIN ---------------------
async function handleLogin(e) {
    e.preventDefault();
    console.log('Login submitted!');

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const errorEl = document.getElementById('loginError');

    try {
        console.log('Calling API:', `${API_BASE}/users/login`);
        const response = await fetch(`${API_BASE}/users/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        console.log('Response status:', response.status);

        if (response.ok) {
    const user = await response.json();
    localStorage.setItem('user', JSON.stringify(user));

    if (user.role === 'ADMIN') {
        window.location.href = 'dashboard.html';
    } else {
        window.location.href = 'staff.html';
    }
}
 else {
            errorEl.textContent = 'Invalid credentials! Try admin/admin123.';
            errorEl.style.display = 'block';
        }
    } catch (error) {
        errorEl.textContent = 'Login failed. Ensure backend is running on port 8080.';
        errorEl.style.display = 'block';
        console.error('Login error:', error);
    }
}

// --------------------- USER HANDLING ---------------------
function loadUser() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        window.location.href = 'login.html';
        return;
    }
    document.getElementById('usernameDisplay').textContent = user.username;
}

function handleLogout() {
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

// --------------------- INVENTORY MANAGEMENT ---------------------
async function loadInventory() {
    const tbody = document.querySelector('#inventoryTable tbody');
    tbody.innerHTML = '<tr><td colspan="7" class="loading">Loading...</td></tr>';

    try {
        const response = await fetch(`${API_BASE}/inventory`);
        const items = await response.json();
        tbody.innerHTML = '';

        items.forEach(item => {
            const row = tbody.insertRow();
            row.innerHTML = `
                <td>${item.id}</td>
                <td>${item.itemName}</td>
                <td>${item.quantity} ${item.quantity < item.lowThreshold ? '<span style="color:red;">(Low!)</span>' : ''}</td>
                <td>${item.unit}</td>
                <td>${item.expiryDate || 'N/A'} 
                    ${item.expiryDate && new Date(item.expiryDate) < new Date() ? '<span style="color:red;">(Expired!)</span>' : ''}
                </td>
                <td>${item.lowThreshold}</td>
                <td>
                    <button onclick="editItem(${item.id}, '${item.itemName.replace(/'/g, "\\'")}', ${item.quantity}, '${item.unit}', '${item.expiryDate}', ${item.lowThreshold})">
                        Edit
                    </button>
                </td>
            `;
        });
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="7">Error loading inventory.</td></tr>';
        console.error('Inventory load error:', error);
    }
}

function editItem(id, name, qty, unit, expiry, threshold) {
    document.getElementById('itemId').value = id;
    document.getElementById('itemName').value = name;
    document.getElementById('quantity').value = qty;
    document.getElementById('unit').value = unit;
    document.getElementById('expiryDate').value = expiry || '';
    document.getElementById('lowThreshold').value = threshold;
}

async function handleStockSubmit(e) {
    e.preventDefault();

    const id = document.getElementById('itemId').value;
    const item = {
        itemName: document.getElementById('itemName').value,
        quantity: parseInt(document.getElementById('quantity').value),
        unit: document.getElementById('unit').value,
        expiryDate: document.getElementById('expiryDate').value,
        lowThreshold: parseInt(document.getElementById('lowThreshold').value)
    };

    try {
        let response;
        const user = JSON.parse(localStorage.getItem('user'));
        const role = user?.role || 'ADMIN';
        if (id) {
            const expiryDateValue = document.getElementById('expiryDate').value;

              //const url = `${API_BASE}/inventory/${id}/quantity?quantity=${quantity}&lowThreshold=${lowThreshold}&role=${role}`;
            response = await fetch(`${API_BASE}/inventory/${id}/quantity`, {
             method: 'PUT',
             headers: { 'Content-Type': 'application/json' },
             body: JSON.stringify({
             quantity: item.quantity,
             lowThreshold: item.lowThreshold,
             expiryDate: expiryDateValue,
             role: role
    })
});

        } else {
            response = await fetch(`${API_BASE}/inventory?role=${role}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(item)
            });
        }

        if (response.ok) {
            alert('Stock updated successfully!');
            loadInventory();
            e.target.reset();
        } else {
            alert('Error updating stock.');
        }
    } catch (error) {
        alert('Error updating stock.');
        console.error(error);
    }
}

// --------------------- ALERTS ---------------------
async function loadAlerts() {
    try {
        const [lowRes, expRes] = await Promise.all([
            fetch(`${API_BASE}/inventory/low-stock`),
            fetch(`${API_BASE}/inventory/expired`)
        ]);

        const lowItems = await lowRes.json();
        const expItems = await expRes.json();

        const lowEl = document.getElementById('lowStockAlert');
        const expEl = document.getElementById('expiredAlert');

        if (lowItems.length > 0) {
            lowEl.innerHTML = `<strong>Low Stock Alert:</strong> ${lowItems.map(i => i.itemName).join(', ')}`;
            lowEl.className = 'alert low';
            lowEl.style.display = 'block';
        } else {
            lowEl.style.display = 'none';
        }

        if (expItems.length > 0) {
            expEl.innerHTML = `<strong>Expired Alert:</strong> ${expItems.map(i => i.itemName).join(', ')}`;
            expEl.className = 'alert expired';
            expEl.style.display = 'block';
        } else {
            expEl.style.display = 'none';
        }
    } catch (error) {
        console.error('Alerts load error:', error);
    }
}

// --------------------- USAGE LOGS ---------------------
async function loadUsageLogs(date = null) {
    const tbody = document.querySelector('#usageTable tbody');
    tbody.innerHTML = '<tr><td colspan="5" class="loading">Loading...</td></tr>';

    try {
        let url = `${API_BASE}/usage`;
        if (date) url += `/date/${date}`;

        const response = await fetch(url);
        const usages = await response.json();
        tbody.innerHTML = '';

        usages.forEach(usage => {
            const row = tbody.insertRow();
            row.innerHTML = `
                <td>${usage.id}</td>
                <td>${usage.item.itemName}</td>
                <td>${usage.quantityUsed}</td>
                <td>${usage.usageDate}</td>
                <td>${usage.staff ? usage.staff.username : 'N/A'}</td>
            `;
        });
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="5">Error loading usage logs.</td></tr>';
        console.error('Usage load error:', error);
    }
}

function filterUsageByDate() {
    const date = document.getElementById('usageDateFilter').value;
    if (date) {
        loadUsageLogs(date);
    } else {
        loadUsageLogs();
    }
}

// --------------------- USAGE SUBMIT ---------------------
async function loadItemOptions() {
    try {
        const response = await fetch(`${API_BASE}/inventory`);
        const items = await response.json();
        const select = document.getElementById('usageItemId');
        select.innerHTML = '<option value="">Select Item</option>';
        items.forEach(item => {
            select.innerHTML += `<option value="${item.id}">${item.itemName} (${item.quantity} ${item.unit} left)</option>`;
        });
    } catch (error) {
        console.error('Item options load error:', error);
    }
}

async function handleUsageSubmit(e) {
    e.preventDefault();
    const itemId = document.getElementById('usageItemId').value;
    const quantityUsed = parseInt(document.getElementById('quantityUsed').value);
    const staffId = document.getElementById('staffId').value;

    if (!itemId || !quantityUsed || !staffId) {
        alert('Please fill all fields.');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/usage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ itemId: parseInt(itemId), quantityUsed, staffId: parseInt(staffId) })
        });

        if (response.ok) {
            alert('Usage logged! Stock updated.');
            loadUsageLogs();
            loadInventory();
            e.target.reset();
        } else {
            alert('Failed to log usage (e.g., insufficient stock).');
        }
    } catch (error) {
        alert('Error logging usage.');
        console.error(error);
    }
}