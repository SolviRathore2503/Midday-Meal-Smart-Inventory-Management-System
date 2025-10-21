const API_BASE = 'http://localhost:8080/api';

// Load logged-in user info
function loadUser() {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
        window.location.href = 'login.html';
        return null;
    }
    const user = JSON.parse(userStr);
    document.getElementById('usernameDisplay').textContent = `${user.username} (${user.role})`;
    return user;
}

// Logout
function handleLogout() {
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

// Load Inventory (read-only for staff)
async function loadInventory() {
    const tbody = document.querySelector('#inventoryTable tbody');
    tbody.innerHTML = '<tr><td colspan="6" class="loading">Loading...</td></tr>';

    try {
        const response = await fetch(`${API_BASE}/inventory`);
        const items = await response.json();
        tbody.innerHTML = '';

        items.forEach(item => {
            const lowAlert = item.quantity < item.lowThreshold ? '<span style="color:red;">(Low!)</span>' : '';
            const expAlert = item.expiryDate && new Date(item.expiryDate) < new Date() ? '<span style="color:red;">(Expired!)</span>' : '';
            const row = tbody.insertRow();
            row.innerHTML = `
                <td>${item.id}</td>
                <td>${item.itemName}</td>
                <td>${item.quantity} ${lowAlert}</td>
                <td>${item.unit}</td>
                <td>${item.expiryDate || 'N/A'} ${expAlert}</td>
                <td>${item.lowThreshold}</td>
            `;
        });

        if (items.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6">No inventory items found.</td></tr>';
        }
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="6">Error loading inventory.</td></tr>';
        console.error(err);
    }
}

// Load item options for usage dropdown
async function loadItemOptions() {
    const select = document.getElementById('usageItemId');
    select.innerHTML = '<option value="">Loading items...</option>';

    try {
        const response = await fetch(`${API_BASE}/inventory`);
        const items = await response.json();
        select.innerHTML = '<option value="">Select Item</option>';

        items.forEach(item => {
            select.innerHTML += `<option value="${item.id}">${item.itemName} (${item.quantity} ${item.unit} left)</option>`;
        });
    } catch (err) {
        select.innerHTML = '<option value="">Error loading items</option>';
        console.error(err);
    }
}
async function handleUsageSubmit(e) {
    e.preventDefault();
    const itemId = document.getElementById('usageItemId').value;
    const quantityUsed = parseInt(document.getElementById('quantityUsed').value);
    const user = loadUser();
    if (!user) return;

    if (!itemId || !quantityUsed || quantityUsed <= 0) {
        alert('Please select an item and enter a valid quantity.');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/usage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                itemId: parseInt(itemId),
                quantityUsed,
                staffId: user.id
            })
        });

        if (response.ok) {
            alert('Usage logged successfully!');
            loadInventory();
            loadUsageLogs();
            e.target.reset();
        } else {
            const data = await response.json();
            alert(data.error || 'Failed to log usage.');
        }
    } catch (err) {
        console.error(err);
        alert('Error logging usage.');
    }
}


// Load recent usage logs
async function loadUsageLogs(date = null) {
    const tbody = document.querySelector('#usageTable tbody');
    tbody.innerHTML = '<tr><td colspan="5" class="loading">Loading...</td></tr>';

    try {
        let url = `${API_BASE}/usage`;
        if (date) url += `/date/${date}`;
        const response = await fetch(url);
        const logs = await response.json();

        tbody.innerHTML = '';
        logs.forEach(log => {
            const row = tbody.insertRow();
            row.innerHTML = `
                <td>${log.id}</td>
                <td>${log.item?.itemName || 'N/A'}</td>
                <td>${log.quantityUsed}</td>
                <td>${log.usageDate}</td>
                <td>${log.staff?.username || 'N/A'}</td>
            `;
        });

        if (logs.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5">No usage logs found.</td></tr>';
        }
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="5">Error loading usage logs.</td></tr>';
        console.error(err);
    }
}

// Filter usage logs by date
function filterUsageByDate() {
    const date = document.getElementById('usageDateFilter').value;
    loadUsageLogs(date || null);
}

// Initialize staff dashboard
document.addEventListener('DOMContentLoaded', () => {
    loadUser();
    loadInventory();
    loadItemOptions();
    loadUsageLogs();

    document.getElementById('refreshBtn').addEventListener('click', loadInventory);
    document.getElementById('filterUsageBtn').addEventListener('click', filterUsageByDate);
    document.getElementById('usageForm').addEventListener('submit', handleUsageSubmit);
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
});
