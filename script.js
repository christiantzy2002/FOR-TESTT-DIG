document.addEventListener('DOMContentLoaded', () => {
    // ==================== COMMON: System Switch ====================
    const systemBtns = document.querySelectorAll('.system-btn');
    const systemTitle = document.getElementById('systemTitle');
    const vrContainer = document.getElementById('vrContainer');
    const trContainer = document.getElementById('trContainer');
    const boContainer = document.getElementById('boContainer');
    let currentSystem = localStorage.getItem('currentSystem') || 'vr';
    function setSystem(sys) {
        systemBtns.forEach(b => b.classList.remove('active'));
        document.querySelector(`.system-btn[data-sys="${sys}"]`).classList.add('active');
        vrContainer.style.display = sys === 'vr' ? 'block' : 'none';
        trContainer.style.display = sys === 'tr' ? 'block' : 'none';
        boContainer.style.display = sys === 'bo' ? 'block' : 'none';
        systemTitle.textContent = sys === 'vr' ? 'Vuelto and Redel Monitoring' :
                                  sys === 'tr' ? 'Truck Return Logbook' :
                                  'BO Monitoring';
    }
    setSystem(currentSystem);
    systemBtns.forEach(btn => btn.addEventListener('click', () => {
        currentSystem = btn.dataset.sys;
        setSystem(currentSystem);
        localStorage.setItem('currentSystem', currentSystem);
    }));
    // ==================== COMMON: Modal Close ====================
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', () => {
            closeBtn.closest('.modal').style.display = 'none';
        });
    });
    window.addEventListener('click', e => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
    // ==================== VR SYSTEM ====================
    let vr_logs = JSON.parse(localStorage.getItem('vr_logs') || '[]');
    let vr_truckerData = JSON.parse(localStorage.getItem('vr_truckerData') || '[]');
    let vr_storesData = JSON.parse(localStorage.getItem('vr_storesData') || '[]');
    const vr_setCurrentDate = () => {
        const now = new Date().toLocaleString('en-US', { timeZone: 'Asia/Manila' });
        const date = new Date(now);
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        document.getElementById('vr_dateReceived').value = `${yyyy}-${mm}-${dd}`;
    };
    vr_setCurrentDate();
    // Tab switching
    const vr_tabMap = {
        add: { btn: 'vr_addTab', section: 'vr_addModal' },
        view: { btn: 'vr_viewTab', section: 'vr_viewModal' },
        trucker: { btn: 'vr_truckerTab', section: 'vr_truckerSection' },
        stores: { btn: 'vr_storesTab', section: 'vr_storesSection' }
    };
    function vr_switchTab(tab) {
        Object.values(vr_tabMap).forEach(item => {
            document.getElementById(item.btn).classList.remove('active');
            document.getElementById(item.section).style.display = 'none';
        });
        document.getElementById(vr_tabMap[tab].btn).classList.add('active');
        document.getElementById(vr_tabMap[tab].section).style.display = 'block';
        if (tab === 'add') vr_setCurrentDate();
        if (tab === 'view') vr_renderLogs();
        if (tab === 'trucker') vr_renderTruckerData();
        if (tab === 'stores') vr_renderStoresData();
        localStorage.setItem('vr_currentTab', tab);
    }
    Object.keys(vr_tabMap).forEach(tab => {
        document.getElementById(vr_tabMap[tab].btn).addEventListener('click', () => vr_switchTab(tab));
    });
    const vr_savedTab = localStorage.getItem('vr_currentTab') || 'add';
    if (currentSystem === 'vr') vr_switchTab(vr_savedTab);
    // "Others" visibility
    const vr_truckerSelect = document.getElementById('vr_truckerSelect');
    vr_truckerSelect.addEventListener('change', () => {
        document.getElementById('vr_truckerOther').style.display = vr_truckerSelect.value === 'Others' ? 'block' : 'none';
    });
    const vr_BoCheckBySelect = document.getElementById('vr_BoCheckBySelect');
    vr_BoCheckBySelect.addEventListener('change', () => {
        document.getElementById('vr_BoOther').style.display = vr_BoCheckBySelect.value === 'Others' ? 'block' : 'none';
    });
    // Auto uppercase & lookup
    const vr_plateNo = document.getElementById('vr_plateNo');
    vr_plateNo.addEventListener('input', e => {
        e.target.value = e.target.value.toUpperCase();
        const plate = e.target.value.trim();
        const found = vr_truckerData.find(d => d.plateNo.toUpperCase() === plate);
        const otherDiv = document.getElementById('vr_truckerOther');
        const otherInput = document.getElementById('vr_truckerInput');
        if (found && plate) {
            if (['DREAM','LLEYTON','PCL','FAST','ROADWISE','ROYAL CARGO','AIRSPEED','TRANSPORTIFY'].includes(found.trucker)) {
                vr_truckerSelect.value = found.trucker;
                otherDiv.style.display = 'none';
            } else {
                vr_truckerSelect.value = 'Others';
                otherDiv.style.display = 'block';
                otherInput.value = found.trucker;
            }
        } else {
            vr_truckerSelect.value = '';
            otherDiv.style.display = 'none';
            otherInput.value = '';
        }
    });
    document.getElementById('vr_storeCode').addEventListener('input', () => {
        const code = document.getElementById('vr_storeCode').value.trim();
        const found = vr_storesData.find(s => s.storeCode == code);
        document.getElementById('vr_storeName').value = found ? found.storeName : '';
    });
    // Multiple SKU rows
    const vr_itemsContainer = document.getElementById('vr_itemsContainer');
    function vr_addSkuRow(sku = '', qty = '') {
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `
            <div class="form-group"><label>SKU:</label><input type="text" list="vr_skuList" value="${sku}" required></div>
            <div class="form-group"><label>Qty:</label><input type="number" value="${qty}" min="0" required></div>
            <button type="button" class="remove-item">Remove</button>
        `;
        row.querySelector('input[type="text"]').addEventListener('input', e => e.target.value = e.target.value.toUpperCase());
        row.querySelector('.remove-item').addEventListener('click', () => {
            if (vr_itemsContainer.children.length > 1) row.remove();
        });
        vr_itemsContainer.appendChild(row);
    }
    document.getElementById('vr_addItem').addEventListener('click', () => vr_addSkuRow());
    vr_addSkuRow(); // initial row
    // Add entry
    document.getElementById('vr_logForm').addEventListener('submit', e => {
        e.preventDefault();
        const common = {
            dateReceived: document.getElementById('vr_dateReceived').value,
            trucker: vr_truckerSelect.value === 'Others' ? document.getElementById('vr_truckerInput').value.trim() : vr_truckerSelect.value,
            plateNo: vr_plateNo.value.toUpperCase().trim(),
            invoice: document.getElementById('vr_invoice').value.trim(),
            storeCode: document.getElementById('vr_storeCode').value.trim(),
            storeName: document.getElementById('vr_storeName').value.trim(),
            boCheckBy: vr_BoCheckBySelect.value === 'Others' ? document.getElementById('vr_BoInput').value.trim() : vr_BoCheckBySelect.value || '',
            remarks: document.getElementById('vr_remarks').value.trim()
        };
        if (!common.dateReceived || !common.trucker || !common.plateNo || !common.invoice || !common.storeCode || !common.storeName) {
            return;
        }
        const items = [];
        let valid = true;
        document.querySelectorAll('#vr_itemsContainer .item-row').forEach(row => {
            const sku = row.querySelector('input[type="text"]').value.toUpperCase().trim();
            const qty = row.querySelector('input[type="number"]').value;
            if (!sku || qty === '' || Number(qty) < 0) valid = false;
            items.push({sku, qty: Number(qty)});
        });
        if (!valid || items.length === 0) {
            return;
        }
        const baseId = Date.now();
        const newEntries = items.map((item, i) => ({id: baseId + i, ...common, ...item}));
        vr_logs.push(...newEntries);
        localStorage.setItem('vr_logs', JSON.stringify(vr_logs));
        // Update trucker & stores
        if (common.plateNo && common.trucker) {
            const idx = vr_truckerData.findIndex(t => t.plateNo.toUpperCase() === common.plateNo);
            if (idx === -1) vr_truckerData.push({plateNo: common.plateNo, trucker: common.trucker});
            else vr_truckerData[idx].trucker = common.trucker;
            localStorage.setItem('vr_truckerData', JSON.stringify(vr_truckerData));
        }
        if (common.storeCode && common.storeName) {
            const idx = vr_storesData.findIndex(s => s.storeCode == common.storeCode);
            if (idx === -1) vr_storesData.push({storeCode: common.storeCode, storeName: common.storeName});
            else vr_storesData[idx].storeName = common.storeName;
            localStorage.setItem('vr_storesData', JSON.stringify(vr_storesData));
        }
        e.target.reset();
        vr_itemsContainer.innerHTML = '';
        vr_addSkuRow();
        document.getElementById('vr_truckerOther').style.display = 'none';
        document.getElementById('vr_BoOther').style.display = 'none';
        vr_setCurrentDate();
        vr_switchTab('view');
    });
    // Render logs
    function vr_renderLogs(editMode = false) {
        const sorted = [...vr_logs].sort((a, b) => new Date(b.dateReceived) - new Date(a.dateReceived) || b.id - a.id);
        const groups = [];
        let current = [];
        sorted.forEach(log => {
            if (current.length === 0 || ['dateReceived','trucker','plateNo','invoice','storeCode','storeName','boCheckBy','remarks'].every(k => current[0][k] === log[k])) {
                current.push(log);
            } else {
                groups.push(current);
                current = [log];
            }
        });
        if (current.length > 0) groups.push(current);
        const tbody = document.querySelector('#vr_logTable tbody');
        tbody.innerHTML = '';
        if (editMode) {
            vr_logs.forEach((log, index) => {
                const dParts = log.dateReceived.split('-');
                const d = dParts.length === 3 ? `${dParts[1]}/${dParts[2]}/${dParts[0]}` : '';
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><input type="text" value="${d}"></td>
                    <td><input type="text" value="${log.trucker}"></td>
                    <td><input type="text" value="${log.plateNo}"></td>
                    <td><input type="text" value="${log.invoice}"></td>
                    <td><input type="text" value="${log.storeCode}"></td>
                    <td><input type="text" value="${log.storeName}"></td>
                    <td><input type="text" value="${log.sku}"></td>
                    <td><input type="number" value="${log.qty}"></td>
                    <td><input type="text" value="${log.boCheckBy}"></td>
                    <td><input type="text" value="${log.remarks}"></td>
                `;
                tr.dataset.index = index;
                tbody.appendChild(tr);
            });
        } else {
            groups.forEach(group => {
                const len = group.length;
                const first = group[0];
                const dateParts = first.dateReceived.split('-');
                const formattedDate = dateParts.length === 3 ? `${dateParts[1]}/${dateParts[2]}/${dateParts[0]}` : '';
                const mainRow = document.createElement('tr');
                mainRow.innerHTML = `
                    <td rowspan="${len}">${formattedDate}</td>
                    <td rowspan="${len}">${first.trucker}</td>
                    <td rowspan="${len}">${first.plateNo}</td>
                    <td rowspan="${len}">${first.invoice}</td>
                    <td rowspan="${len}">${first.storeCode}</td>
                    <td rowspan="${len}">${first.storeName}</td>
                    <td>${group[0].sku}</td>
                    <td>${group[0].qty}</td>
                    <td rowspan="${len}">${first.boCheckBy}</td>
                    <td rowspan="${len}">${first.remarks}</td>
                `;
                tbody.appendChild(mainRow);
                for (let i = 1; i < len; i++) {
                    const subRow = document.createElement('tr');
                    subRow.innerHTML = `<td>${group[i].sku}</td><td>${group[i].qty}</td>`;
                    tbody.appendChild(subRow);
                }
            });
        }
    }
    // Search
    document.getElementById('vr_searchInput').addEventListener('input', e => {
        const term = e.target.value.toLowerCase();
        const rows = document.querySelectorAll('#vr_logTable tbody tr');
        rows.forEach(row => {
            const text = Array.from(row.cells).map(c => c.textContent.toLowerCase()).join(' ');
            const isMain = row.cells.length === 10;
            row.style.display = text.includes(term) ? '' : 'none';
            if (isMain) {
                let next = row.nextElementSibling;
                while (next && next.cells.length === 2) {
                    next.style.display = row.style.display;
                    next = next.nextElementSibling;
                }
            }
        });
    });
    // Export to Excel
    document.getElementById('vr_exportExcel').addEventListener('click', () => {
        if (vr_logs.length === 0) {
            return;
        }
        const wb = XLSX.utils.book_new();
        const data = [["Date Received","Trucker","Plate No.","Invoice #","Store Code","Store Name","SKU","Qty","Received By","Remarks"]];
        const sorted = [...vr_logs].sort((a, b) => new Date(b.dateReceived) - new Date(a.dateReceived) || b.id - a.id);
        const groups = [];
        let current = [];
        sorted.forEach(log => {
            if (current.length === 0 || ['dateReceived','trucker','plateNo','invoice','storeCode','storeName','boCheckBy','remarks'].every(k => current[0][k] === log[k])) {
                current.push(log);
            } else {
                groups.push(current);
                current = [log];
            }
        });
        if (current.length > 0) groups.push(current);
        groups.forEach(g => {
            const f = g[0];
            const dParts = f.dateReceived.split('-');
            const d = dParts.length === 3 ? `${dParts[1]}/${dParts[2]}/${dParts[0]}` : '';
            data.push([d, f.trucker, f.plateNo, f.invoice, f.storeCode, f.storeName, g[0].sku, g[0].qty, f.boCheckBy, f.remarks]);
            for (let i = 1; i < g.length; i++) {
                data.push(['','','','','','',g[i].sku,g[i].qty,'','']);
            }
        });
        const ws = XLSX.utils.aoa_to_sheet(data);
        XLSX.utils.book_append_sheet(wb, ws, "Logs");
        const now = new Date();
        XLSX.writeFile(wb, `VR_${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}.xlsx`);
    });
    // Clear all logs
    document.getElementById('vr_clearAllData').addEventListener('click', () => {
        if (vr_logs.length === 0) {
            return;
        }
        document.getElementById('vr_clearAllModal').style.display = 'flex';
    });
    document.getElementById('vr_confirmClearAll').addEventListener('click', () => {
        vr_logs = [];
        localStorage.setItem('vr_logs', JSON.stringify(vr_logs));
        vr_renderLogs();
        document.getElementById('vr_clearAllModal').style.display = 'none';
    });
    document.getElementById('vr_cancelClearAll').addEventListener('click', () => {
        document.getElementById('vr_clearAllModal').style.display = 'none';
    });
    // Toggle edit logs
    document.getElementById('vr_toggleEditLogs').addEventListener('click', e => {
        const button = e.target;
        const table = document.getElementById('vr_logTable');
        const isEdit = table.classList.contains('edit-mode');
        if (isEdit) {
            const rows = table.querySelectorAll('tbody tr');
            const newLogs = [];
            rows.forEach(row => {
                const inputs = row.querySelectorAll('input');
                let dateStr = inputs[0].value.trim();
                let dateReceived = '';
                if (dateStr) {
                    const parts = dateStr.split('/');
                    if (parts.length === 3) {
                        dateReceived = `${parts[2]}-${parts[0].padStart(2,'0')}-${parts[1].padStart(2,'0')}`;
                    }
                }
                const log = {
                    id: Date.now(),
                    dateReceived,
                    trucker: inputs[1].value.trim(),
                    plateNo: inputs[2].value.toUpperCase().trim(),
                    invoice: inputs[3].value.trim(),
                    storeCode: inputs[4].value.trim(),
                    storeName: inputs[5].value.trim(),
                    sku: inputs[6].value.toUpperCase().trim(),
                    qty: Number(inputs[7].value) || 0,
                    boCheckBy: inputs[8].value.trim(),
                    remarks: inputs[9].value.trim()
                };
                if (log.dateReceived && log.trucker && log.plateNo && log.invoice && log.storeCode && log.storeName && log.sku && log.qty > 0) {
                    newLogs.push(log);
                }
            });
            vr_logs = newLogs;
            localStorage.setItem('vr_logs', JSON.stringify(vr_logs));
            button.textContent = 'Edit';
            table.classList.remove('edit-mode');
            vr_renderLogs();
        } else {
            button.textContent = 'Save';
            table.classList.add('edit-mode');
            vr_renderLogs(true);
        }
    });
    // Trucker Data
    function vr_renderTruckerData(editMode = false) {
        const table = document.getElementById('vr_truckerTable');
        const thead = table.querySelector('thead tr');
        if (thead.children.length === 2) {
            const th = document.createElement('th');
            th.textContent = 'Actions';
            thead.appendChild(th);
        }
        const tbody = table.querySelector('tbody');
        tbody.innerHTML = '';
        if (editMode) {
            vr_truckerData.forEach((item, index) => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><input type="text" value="${item.plateNo}"></td>
                    <td><input type="text" value="${item.trucker}"></td>
                `;
                tr.dataset.index = index;
                tbody.appendChild(tr);
            });
        } else {
            vr_truckerData.forEach((item, index) => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${item.plateNo}</td>
                    <td>${item.trucker}</td>
                    <td>
                        <button class="action-btn edit" data-index="${index}">Edit</button>
                        <button class="action-btn remove" data-index="${index}">Remove</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
            tbody.querySelectorAll('.edit').forEach(btn => {
                btn.addEventListener('click', () => {
                    const index = btn.dataset.index;
                    const item = vr_truckerData[index];
                    document.getElementById('vr_editTruckerPlate').value = item.plateNo;
                    const select = document.getElementById('vr_editTruckerTruckerSelect');
                    const otherDiv = document.getElementById('vr_editTruckerTruckerOther');
                    const otherInput = document.getElementById('vr_editTruckerTruckerInput');
                    select.addEventListener('change', () => {
                        otherDiv.style.display = select.value === 'Others' ? 'block' : 'none';
                    });
                    if (['DREAM','LLEYTON','PCL','FAST','ROADWISE','ROYAL CARGO','AIRSPEED','TRANSPORTIFY'].includes(item.trucker)) {
                        select.value = item.trucker;
                        otherDiv.style.display = 'none';
                    } else {
                        select.value = 'Others';
                        otherDiv.style.display = 'block';
                        otherInput.value = item.trucker;
                    }
                    document.getElementById('vr_editTruckerForm').dataset.index = index;
                    document.getElementById('vr_editTruckerModal').style.display = 'flex';
                });
            });
            tbody.querySelectorAll('.remove').forEach(btn => {
                btn.addEventListener('click', () => {
                    const index = btn.dataset.index;
                    document.getElementById('vr_removeTruckerModal').style.display = 'flex';
                    document.getElementById('vr_confirmRemoveTrucker').onclick = () => {
                        vr_truckerData.splice(index, 1);
                        localStorage.setItem('vr_truckerData', JSON.stringify(vr_truckerData));
                        vr_renderTruckerData();
                        document.getElementById('vr_removeTruckerModal').style.display = 'none';
                    };
                    document.getElementById('vr_cancelRemoveTrucker').onclick = () => {
                        document.getElementById('vr_removeTruckerModal').style.display = 'none';
                    };
                });
            });
        }
    }
    document.getElementById('vr_addTruckerData').addEventListener('click', () => {
        const select = document.getElementById('vr_addTruckerTruckerSelect');
        select.addEventListener('change', () => {
            document.getElementById('vr_addTruckerTruckerOther').style.display = select.value === 'Others' ? 'block' : 'none';
        });
        document.getElementById('vr_addTruckerModal').style.display = 'flex';
    });
    document.getElementById('vr_addTruckerForm').addEventListener('submit', e => {
        e.preventDefault();
        const plate = document.getElementById('vr_addTruckerPlate').value.toUpperCase().trim();
        const selectValue = document.getElementById('vr_addTruckerTruckerSelect').value;
        const trucker = selectValue === 'Others' ? document.getElementById('vr_addTruckerTruckerInput').value.trim() : selectValue;
        if (plate && trucker) {
            vr_truckerData.push({plateNo: plate, trucker});
            localStorage.setItem('vr_truckerData', JSON.stringify(vr_truckerData));
            vr_renderTruckerData();
            e.target.reset();
            document.getElementById('vr_addTruckerTruckerOther').style.display = 'none';
            document.getElementById('vr_addTruckerModal').style.display = 'none';
        } 
    });
    document.getElementById('vr_editTruckerForm').addEventListener('submit', e => {
        e.preventDefault();
        const index = e.target.dataset.index;
        if (index === undefined) return;
        const plate = document.getElementById('vr_editTruckerPlate').value.toUpperCase().trim();
        const selectValue = document.getElementById('vr_editTruckerTruckerSelect').value;
        const trucker = selectValue === 'Others' ? document.getElementById('vr_editTruckerTruckerInput').value.trim() : selectValue;
        if (plate && trucker) {
            vr_truckerData[index] = {plateNo: plate, trucker};
            localStorage.setItem('vr_truckerData', JSON.stringify(vr_truckerData));
            vr_renderTruckerData();
            document.getElementById('vr_editTruckerTruckerOther').style.display = 'none';
            document.getElementById('vr_editTruckerModal').style.display = 'none';
        } 
    });
    document.getElementById('vr_clearTruckerData').addEventListener('click', () => {
        if (vr_truckerData.length === 0) {
            return;
        }
        document.getElementById('vr_clearTruckerModal').style.display = 'flex';
    });
    document.getElementById('vr_confirmClearTrucker').addEventListener('click', () => {
        vr_truckerData = [];
        localStorage.setItem('vr_truckerData', JSON.stringify(vr_truckerData));
        vr_renderTruckerData();
        document.getElementById('vr_clearTruckerModal').style.display = 'none';
    });
    document.getElementById('vr_cancelClearTrucker').addEventListener('click', () => {
        document.getElementById('vr_clearTruckerModal').style.display = 'none';
    });
    // Toggle edit truckers
    document.getElementById('vr_toggleEditTruckers').addEventListener('click', e => {
        const button = e.target;
        const table = document.getElementById('vr_truckerTable');
        const isEdit = table.classList.contains('edit-mode');
        if (isEdit) {
            const rows = table.querySelectorAll('tbody tr');
            const newData = [];
            rows.forEach(row => {
                const inputs = row.querySelectorAll('input');
                const plateNo = inputs[0].value.toUpperCase().trim();
                const trucker = inputs[1].value.trim();
                if (plateNo && trucker) {
                    newData.push({plateNo, trucker});
                }
            });
            vr_truckerData = newData;
            localStorage.setItem('vr_truckerData', JSON.stringify(vr_truckerData));
            button.textContent = 'Edit';
            table.classList.remove('edit-mode');
            vr_renderTruckerData();
        } else {
            button.textContent = 'Save';
            table.classList.add('edit-mode');
            vr_renderTruckerData(true);
        }
    });
    // Add multiple truckers
    document.getElementById('vr_addMultipleTruckerData').addEventListener('click', () => {
        const tbody = document.getElementById('vr_multipleTruckerTable').querySelector('tbody');
        tbody.innerHTML = '';
        vr_addMultipleTruckerRow();
        document.getElementById('vr_addMultipleTruckerModal').style.display = 'flex';
    });
    function vr_addMultipleTruckerRow(plate = '', trucker = '') {
        const tbody = document.getElementById('vr_multipleTruckerTable').querySelector('tbody');
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><input type="text" value="${plate}"></td>
            <td><input type="text" value="${trucker}"></td>
        `;
        tbody.appendChild(tr);
    }
    document.getElementById('vr_addMultipleRow').addEventListener('click', () => vr_addMultipleTruckerRow());
    document.getElementById('vr_pasteMultipleData').addEventListener('click', async () => {
        try {
            const text = await navigator.clipboard.readText();
            const lines = text.trim().split('\n');
            const tbody = document.getElementById('vr_multipleTruckerTable').querySelector('tbody');
            tbody.innerHTML = '';
            lines.forEach(line => {
                const [plate, trucker] = line.split('\t').map(s => s.trim());
                if (plate && trucker) vr_addMultipleTruckerRow(plate, trucker);
            });
            if (tbody.children.length === 0) vr_addMultipleTruckerRow();
        } catch (err) {
        }
    });
    document.getElementById('vr_saveMultipleTruckers').addEventListener('click', () => {
        const rows = document.getElementById('vr_multipleTruckerTable').querySelectorAll('tbody tr');
        let added = false;
        rows.forEach(row => {
            const inputs = row.querySelectorAll('input');
            const plate = inputs[0].value.toUpperCase().trim();
            const trucker = inputs[1].value.trim();
            if (plate && trucker) {
                const idx = vr_truckerData.findIndex(t => t.plateNo.toUpperCase() === plate);
                if (idx === -1) vr_truckerData.push({plateNo: plate, trucker});
                else vr_truckerData[idx].trucker = trucker;
                added = true;
            }
        });
        if (added) {
            localStorage.setItem('vr_truckerData', JSON.stringify(vr_truckerData));
            vr_renderTruckerData();
        }
        document.getElementById('vr_addMultipleTruckerModal').style.display = 'none';
    });
    // Stores Data
    function vr_renderStoresData(editMode = false) {
        const table = document.getElementById('vr_storesTable');
        const thead = table.querySelector('thead tr');
        if (thead.children.length === 2) {
            const th = document.createElement('th');
            th.textContent = 'Actions';
            thead.appendChild(th);
        }
        const tbody = table.querySelector('tbody');
        tbody.innerHTML = '';
        if (editMode) {
            vr_storesData.forEach((item, index) => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><input type="number" value="${item.storeCode}"></td>
                    <td><input type="text" value="${item.storeName}"></td>
                `;
                tr.dataset.index = index;
                tbody.appendChild(tr);
            });
        } else {
            vr_storesData.forEach((item, index) => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${item.storeCode}</td>
                    <td>${item.storeName}</td>
                    <td>
                        <button class="action-btn edit" data-index="${index}">Edit</button>
                        <button class="action-btn remove" data-index="${index}">Remove</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
            tbody.querySelectorAll('.edit').forEach(btn => {
                btn.addEventListener('click', () => {
                    const index = btn.dataset.index;
                    const item = vr_storesData[index];
                    document.getElementById('vr_editStoreCode').value = item.storeCode;
                    document.getElementById('vr_editStoreName').value = item.storeName;
                    document.getElementById('vr_editStoreForm').dataset.index = index;
                    document.getElementById('vr_editStoreModal').style.display = 'flex';
                });
            });
            tbody.querySelectorAll('.remove').forEach(btn => {
                btn.addEventListener('click', () => {
                    const index = btn.dataset.index;
                    document.getElementById('vr_removeStoreModal').style.display = 'flex';
                    document.getElementById('vr_confirmRemoveStore').onclick = () => {
                        vr_storesData.splice(index, 1);
                        localStorage.setItem('vr_storesData', JSON.stringify(vr_storesData));
                        vr_renderStoresData();
                        document.getElementById('vr_removeStoreModal').style.display = 'none';
                    };
                    document.getElementById('vr_cancelRemoveStore').onclick = () => {
                        document.getElementById('vr_removeStoreModal').style.display = 'none';
                    };
                });
            });
        }
    }
    document.getElementById('vr_addStoreData').addEventListener('click', () => {
        document.getElementById('vr_addStoreModal').style.display = 'flex';
    });
    document.getElementById('vr_addStoreForm').addEventListener('submit', e => {
        e.preventDefault();
        const code = document.getElementById('vr_addStoreCode').value.trim();
        const name = document.getElementById('vr_addStoreName').value.trim();
        if (code && name) {
            vr_storesData.push({storeCode: code, storeName: name});
            localStorage.setItem('vr_storesData', JSON.stringify(vr_storesData));
            vr_renderStoresData();
            e.target.reset();
            document.getElementById('vr_addStoreModal').style.display = 'none';
        } 
    });
    document.getElementById('vr_editStoreForm').addEventListener('submit', e => {
        e.preventDefault();
        const index = e.target.dataset.index;
        if (index === undefined) return;
        const code = document.getElementById('vr_editStoreCode').value.trim();
        const name = document.getElementById('vr_editStoreName').value.trim();
        if (code && name) {
            vr_storesData[index] = {storeCode: code, storeName: name};
            localStorage.setItem('vr_storesData', JSON.stringify(vr_storesData));
            vr_renderStoresData();
            document.getElementById('vr_editStoreModal').style.display = 'none';
        } 
    });
    document.getElementById('vr_clearStoreData').addEventListener('click', () => {
        if (vr_storesData.length === 0) {
            return;
        }
        document.getElementById('vr_clearStoreModal').style.display = 'flex';
    });
    document.getElementById('vr_confirmClearStore').addEventListener('click', () => {
        vr_storesData = [];
        localStorage.setItem('vr_storesData', JSON.stringify(vr_storesData));
        vr_renderStoresData();
        document.getElementById('vr_clearStoreModal').style.display = 'none';
    });
    document.getElementById('vr_cancelClearStore').addEventListener('click', () => {
        document.getElementById('vr_clearStoreModal').style.display = 'none';
    });
    // Toggle edit stores
    document.getElementById('vr_toggleEditStores').addEventListener('click', e => {
        const button = e.target;
        const table = document.getElementById('vr_storesTable');
        const isEdit = table.classList.contains('edit-mode');
        if (isEdit) {
            const rows = table.querySelectorAll('tbody tr');
            const newData = [];
            rows.forEach(row => {
                const inputs = row.querySelectorAll('input');
                const storeCode = inputs[0].value.trim();
                const storeName = inputs[1].value.trim();
                if (storeCode && storeName) {
                    newData.push({storeCode, storeName});
                }
            });
            vr_storesData = newData;
            localStorage.setItem('vr_storesData', JSON.stringify(vr_storesData));
            button.textContent = 'Edit';
            table.classList.remove('edit-mode');
            vr_renderStoresData();
        } else {
            button.textContent = 'Save';
            table.classList.add('edit-mode');
            vr_renderStoresData(true);
        }
    });
    // Add multiple stores
    document.getElementById('vr_addMultipleStoreData').addEventListener('click', () => {
        const tbody = document.getElementById('vr_multipleStoreTable').querySelector('tbody');
        tbody.innerHTML = '';
        vr_addMultipleStoreRow();
        document.getElementById('vr_addMultipleStoreModal').style.display = 'flex';
    });
    function vr_addMultipleStoreRow(code = '', name = '') {
        const tbody = document.getElementById('vr_multipleStoreTable').querySelector('tbody');
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><input type="number" value="${code}"></td>
            <td><input type="text" value="${name}"></td>
        `;
        tbody.appendChild(tr);
    }
    document.getElementById('vr_addMultipleStoreRow').addEventListener('click', () => vr_addMultipleStoreRow());
    document.getElementById('vr_pasteMultipleStoreData').addEventListener('click', async () => {
        try {
            const text = await navigator.clipboard.readText();
            const lines = text.trim().split('\n');
            const tbody = document.getElementById('vr_multipleStoreTable').querySelector('tbody');
            tbody.innerHTML = '';
            lines.forEach(line => {
                const [code, name] = line.split('\t').map(s => s.trim());
                if (code && name) vr_addMultipleStoreRow(code, name);
            });
            if (tbody.children.length === 0) vr_addMultipleStoreRow();
        } catch (err) {
        }
    });
    document.getElementById('vr_saveMultipleStores').addEventListener('click', () => {
        const rows = document.getElementById('vr_multipleStoreTable').querySelectorAll('tbody tr');
        let added = false;
        rows.forEach(row => {
            const inputs = row.querySelectorAll('input');
            const storeCode = inputs[0].value.trim();
            const storeName = inputs[1].value.trim();
            if (storeCode && storeName) {
                const idx = vr_storesData.findIndex(s => s.storeCode == storeCode);
                if (idx === -1) vr_storesData.push({storeCode, storeName});
                else vr_storesData[idx].storeName = storeName;
                added = true;
            }
        });
        if (added) {
            localStorage.setItem('vr_storesData', JSON.stringify(vr_storesData));
            vr_renderStoresData();
        }
        document.getElementById('vr_addMultipleStoreModal').style.display = 'none';
    });
    // ==================== TR SYSTEM ====================
    let tr_logs = JSON.parse(localStorage.getItem('tr_logs') || '[]');
    let tr_truckerData = JSON.parse(localStorage.getItem('tr_truckerData') || '[]');
    const tr_setCurrentDateTime = () => {
        const now = new Date().toLocaleString('en-US', { timeZone: 'Asia/Manila' });
        const date = new Date(now);
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        document.getElementById('tr_dateReceived').value = `${yyyy}-${mm}-${dd}`;
        let hour = date.getHours();
        const ampm = hour >= 12 ? 'PM' : 'AM';
        hour = hour % 12 || 12;
        document.getElementById('tr_hour').value = String(hour).padStart(2, '0');
        document.getElementById('tr_minute').value = String(date.getMinutes()).padStart(2, '0');
        document.getElementById('tr_ampm').value = ampm;
    };
    tr_setCurrentDateTime();
    document.getElementById('tr_setCurrentTime').addEventListener('click', tr_setCurrentDateTime);
    // Tab switching
    const tr_tabMap = {
        add: { btn: 'tr_addTab', section: 'tr_addModal' },
        view: { btn: 'tr_viewTab', section: 'tr_viewModal' },
        trucker: { btn: 'tr_truckerTab', section: 'tr_truckerSection' }
    };
    function tr_switchTab(tab) {
        Object.values(tr_tabMap).forEach(item => {
            document.getElementById(item.btn).classList.remove('active');
            document.getElementById(item.section).style.display = 'none';
        });
        document.getElementById(tr_tabMap[tab].btn).classList.add('active');
        document.getElementById(tr_tabMap[tab].section).style.display = 'block';
        if (tab === 'add') tr_setCurrentDateTime();
        if (tab === 'view') tr_renderLogs();
        if (tab === 'trucker') tr_renderTruckerData();
        localStorage.setItem('tr_currentTab', tab);
    }
    Object.keys(tr_tabMap).forEach(tab => {
        document.getElementById(tr_tabMap[tab].btn).addEventListener('click', () => tr_switchTab(tab));
    });
    const tr_savedTab = localStorage.getItem('tr_currentTab') || 'add';
    if (currentSystem === 'tr') tr_switchTab(tr_savedTab);
    // "Others" visibility
    const tr_truckerSelect = document.getElementById('tr_truckerSelect');
    tr_truckerSelect.addEventListener('change', () => {
        document.getElementById('tr_truckerOther').style.display = tr_truckerSelect.value === 'Others' ? 'block' : 'none';
    });
    const tr_BoCheckBySelect = document.getElementById('tr_BoCheckBySelect');
    tr_BoCheckBySelect.addEventListener('change', () => {
        document.getElementById('tr_BoOther').style.display = tr_BoCheckBySelect.value === 'Others' ? 'block' : 'none';
    });
    // Auto uppercase & lookup
    const tr_plateNo = document.getElementById('tr_plateNo');
    tr_plateNo.addEventListener('input', e => {
        e.target.value = e.target.value.toUpperCase();
        const plate = e.target.value.trim();
        const found = tr_truckerData.find(d => d.plateNo.toUpperCase() === plate);
        const otherDiv = document.getElementById('tr_truckerOther');
        const otherInput = document.getElementById('tr_truckerInput');
        if (found && plate) {
            if (['DREAM','LLEYTON','PCL','FAST','ROADWISE','ROYAL CARGO','AIRSPEED','TRANSPORTIFY'].includes(found.trucker)) {
                tr_truckerSelect.value = found.trucker;
                otherDiv.style.display = 'none';
            } else {
                tr_truckerSelect.value = 'Others';
                otherDiv.style.display = 'block';
                otherInput.value = found.trucker;
            }
        } else {
            tr_truckerSelect.value = '';
            otherDiv.style.display = 'none';
            otherInput.value = '';
        }
    });
    const tr_cluster = document.getElementById('tr_cluster');
    tr_cluster.addEventListener('input', e => {
        e.target.value = e.target.value.toUpperCase();
    });
    // Add entry
    document.getElementById('tr_logForm').addEventListener('submit', e => {
        e.preventDefault();
        const hour = document.getElementById('tr_hour').value.padStart(2, '0');
        const minute = document.getElementById('tr_minute').value.padStart(2, '0');
        const ampm = document.getElementById('tr_ampm').value;
        const arrivalTime = `${hour}:${minute} ${ampm}`;
        const entry = {
            dateReceived: document.getElementById('tr_dateReceived').value,
            arrivalTime,
            trucker: tr_truckerSelect.value === 'Others' ? document.getElementById('tr_truckerInput').value.trim() : tr_truckerSelect.value,
            plateNo: tr_plateNo.value.toUpperCase().trim(),
            cluster: tr_cluster.value.toUpperCase().trim(),
            crates: Number(document.getElementById('tr_crates').value),
            bo: Number(document.getElementById('tr_bo').value),
            mcs: document.getElementById('tr_mcs').value,
            boCheckBy: tr_BoCheckBySelect.value === 'Others' ? document.getElementById('tr_BoInput').value.trim() : tr_BoCheckBySelect.value || '',
            remarks: document.getElementById('tr_remarks').value.trim(),
            id: Date.now()
        };
        if (!entry.dateReceived || !entry.arrivalTime || !entry.trucker || !entry.plateNo || !entry.cluster || entry.crates < 0 || entry.bo < 0 || !entry.mcs) {
            return;
        }
        tr_logs.push(entry);
        localStorage.setItem('tr_logs', JSON.stringify(tr_logs));
        // Update trucker
        if (entry.plateNo && entry.trucker) {
            const idx = tr_truckerData.findIndex(t => t.plateNo.toUpperCase() === entry.plateNo);
            if (idx === -1) tr_truckerData.push({plateNo: entry.plateNo, trucker: entry.trucker});
            else tr_truckerData[idx].trucker = entry.trucker;
            localStorage.setItem('tr_truckerData', JSON.stringify(tr_truckerData));
        }
        e.target.reset();
        document.getElementById('tr_truckerOther').style.display = 'none';
        document.getElementById('tr_BoOther').style.display = 'none';
        tr_setCurrentDateTime();
        tr_switchTab('view');
    });
    // Render logs
    function tr_renderLogs(editMode = false) {
        const sorted = [...tr_logs].sort((a, b) => new Date(b.dateReceived) - new Date(a.dateReceived) || b.id - a.id);
        const tbody = document.querySelector('#tr_logTable tbody');
        tbody.innerHTML = '';
        if (editMode) {
            tr_logs.forEach((log, index) => {
                const dParts = log.dateReceived.split('-');
                const d = dParts.length === 3 ? `${dParts[1]}/${dParts[2]}/${dParts[0]}` : '';
                const timeParts = log.arrivalTime.split(' ');
                const hm = timeParts[0].split(':');
                const hour = hm[0];
                const minute = hm[1];
                const ampm = timeParts[1];
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><input type="text" value="${d}"></td>
                    <td>
                        <div class="time-group">
                            <input type="text" value="${hour}" maxlength="2" pattern="(0[1-9]|1[0-2])">
                            :
                            <input type="text" value="${minute}" maxlength="2" pattern="[0-5][0-9]">
                            <select>
                                <option value="AM" ${ampm === 'AM' ? 'selected' : ''}>AM</option>
                                <option value="PM" ${ampm === 'PM' ? 'selected' : ''}>PM</option>
                            </select>
                        </div>
                    </td>
                    <td><input type="text" value="${log.trucker}"></td>
                    <td><input type="text" value="${log.plateNo}"></td>
                    <td><input type="text" value="${log.cluster}"></td>
                    <td><input type="number" value="${log.crates}"></td>
                    <td><input type="number" value="${log.bo}"></td>
                    <td><input type="text" value="${log.mcs}"></td>
                    <td><input type="text" value="${log.boCheckBy}"></td>
                    <td><input type="text" value="${log.remarks}"></td>
                `;
                tr.dataset.index = index;
                tbody.appendChild(tr);
            });
        } else {
            sorted.forEach(log => {
                const dateParts = log.dateReceived.split('-');
                const formattedDate = dateParts.length === 3 ? `${dateParts[1]}/${dateParts[2]}/${dateParts[0]}` : '';
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${formattedDate}</td>
                    <td>${log.arrivalTime}</td>
                    <td>${log.trucker}</td>
                    <td>${log.plateNo}</td>
                    <td>${log.cluster}</td>
                    <td>${log.crates}</td>
                    <td>${log.bo}</td>
                    <td>${log.mcs}</td>
                    <td>${log.boCheckBy}</td>
                    <td>${log.remarks}</td>
                    <td>
                        <button class="action-btn edit" data-id="${log.id}">Edit</button>
                        <button class="action-btn remove" data-id="${log.id}">Remove</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
            tbody.querySelectorAll('.edit').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = Number(btn.dataset.id);
                    const log = tr_logs.find(l => l.id === id);
                    if (!log) return;
                    document.getElementById('tr_editDateReceived').value = log.dateReceived;
                    const timeParts = log.arrivalTime.split(' ');
                    const hm = timeParts[0].split(':');
                    document.getElementById('tr_editHour').value = hm[0];
                    document.getElementById('tr_editMinute').value = hm[1];
                    document.getElementById('tr_editAmpm').value = timeParts[1];
                    const select = document.getElementById('tr_editTruckerSelect');
                    const otherDiv = document.getElementById('tr_editTruckerOther');
                    const otherInput = document.getElementById('tr_editTruckerInput');
                    select.addEventListener('change', () => {
                        otherDiv.style.display = select.value === 'Others' ? 'block' : 'none';
                    });
                    if (['DREAM','LLEYTON','PCL','FAST','ROADWISE','ROYAL CARGO','AIRSPEED','TRANSPORTIFY'].includes(log.trucker)) {
                        select.value = log.trucker;
                        otherDiv.style.display = 'none';
                    } else {
                        select.value = 'Others';
                        otherDiv.style.display = 'block';
                        otherInput.value = log.trucker;
                    }
                    document.getElementById('tr_editPlateNo').value = log.plateNo;
                    document.getElementById('tr_editCluster').value = log.cluster;
                    document.getElementById('tr_editCrates').value = log.crates;
                    document.getElementById('tr_editBo').value = log.bo;
                    document.getElementById('tr_editMcs').value = log.mcs;
                    const boSelect = document.getElementById('tr_editBoCheckBySelect');
                    const boOtherDiv = document.getElementById('tr_editBoOther');
                    const boOtherInput = document.getElementById('tr_editBoInput');
                    boSelect.addEventListener('change', () => {
                        boOtherDiv.style.display = boSelect.value === 'Others' ? 'block' : 'none';
                    });
                    if (['C.Datingaling','C.Factor','L.Espinoza','T.Luterte','J.Arinto','J.Tubeo'].includes(log.boCheckBy)) {
                        boSelect.value = log.boCheckBy;
                        boOtherDiv.style.display = 'none';
                    } else {
                        boSelect.value = 'Others';
                        boOtherDiv.style.display = 'block';
                        boOtherInput.value = log.boCheckBy;
                    }
                    document.getElementById('tr_editRemarks').value = log.remarks;
                    document.getElementById('tr_editForm').dataset.id = id;
                    document.getElementById('tr_editModal').style.display = 'flex';
                });
            });
            tbody.querySelectorAll('.remove').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = Number(btn.dataset.id);
                    document.getElementById('tr_removeModal').style.display = 'flex';
                    document.getElementById('tr_confirmRemove').onclick = () => {
                        tr_logs = tr_logs.filter(l => l.id !== id);
                        localStorage.setItem('tr_logs', JSON.stringify(tr_logs));
                        tr_renderLogs();
                        document.getElementById('tr_removeModal').style.display = 'none';
                    };
                    document.getElementById('tr_cancelRemove').onclick = () => {
                        document.getElementById('tr_removeModal').style.display = 'none';
                    };
                });
            });
        }
    }
    // Search
    document.getElementById('tr_searchInput').addEventListener('input', e => {
        const term = e.target.value.toLowerCase();
        document.querySelectorAll('#tr_logTable tbody tr').forEach(row => {
            const text = Array.from(row.cells).map(c => c.textContent.toLowerCase()).join(' ');
            row.style.display = text.includes(term) ? '' : 'none';
        });
    });
    // Export to Excel
    document.getElementById('tr_exportExcel').addEventListener('click', () => {
        if (tr_logs.length === 0) {
            return;
        }
        const wb = XLSX.utils.book_new();
        const data = [["Date Received","Arrival Time","Trucker","Plate No.","Cluster","Crates","BO","MCS Compliance","BO Checked By","Remarks"]];
        const sorted = [...tr_logs].sort((a, b) => new Date(b.dateReceived) - new Date(a.dateReceived) || b.id - a.id);
        sorted.forEach(log => {
            const dParts = log.dateReceived.split('-');
            const d = dParts.length === 3 ? `${dParts[1]}/${dParts[2]}/${dParts[0]}` : '';
            data.push([d, log.arrivalTime, log.trucker, log.plateNo, log.cluster, log.crates, log.bo, log.mcs, log.boCheckBy, log.remarks]);
        });
        const ws = XLSX.utils.aoa_to_sheet(data);
        XLSX.utils.book_append_sheet(wb, ws, "Logs");
        const now = new Date();
        XLSX.writeFile(wb, `TR_${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}.xlsx`);
    });
    // Clear all logs
    document.getElementById('tr_clearAllData').addEventListener('click', () => {
        if (tr_logs.length === 0) {
            return;
        }
        document.getElementById('tr_clearAllModal').style.display = 'flex';
    });
    document.getElementById('tr_confirmClearAll').addEventListener('click', () => {
        tr_logs = [];
        localStorage.setItem('tr_logs', JSON.stringify(tr_logs));
        tr_renderLogs();
        document.getElementById('tr_clearAllModal').style.display = 'none';
    });
    document.getElementById('tr_cancelClearAll').addEventListener('click', () => {
        document.getElementById('tr_clearAllModal').style.display = 'none';
    });
    // Toggle edit logs for tr
    document.getElementById('tr_toggleEditLogs').addEventListener('click', e => {
        const button = e.target;
        const table = document.getElementById('tr_logTable');
        const isEdit = table.classList.contains('edit-mode');
        if (isEdit) {
            const rows = table.querySelectorAll('tbody tr');
            const newLogs = [];
            rows.forEach(row => {
                const inputs = row.querySelectorAll('input');
                const selects = row.querySelectorAll('select');
                let dateStr = inputs[0].value.trim();
                let dateReceived = '';
                if (dateStr) {
                    const parts = dateStr.split('/');
                    if (parts.length === 3) {
                        dateReceived = `${parts[2]}-${parts[0].padStart(2,'0')}-${parts[1].padStart(2,'0')}`;
                    }
                }
                const hour = inputs[1].value.padStart(2, '0');
                const minute = inputs[2].value.padStart(2, '0');
                const ampm = selects[0].value;
                const arrivalTime = `${hour}:${minute} ${ampm}`;
                const log = {
                    id: Date.now(),
                    dateReceived,
                    arrivalTime,
                    trucker: inputs[3].value.trim(),
                    plateNo: inputs[4].value.toUpperCase().trim(),
                    cluster: inputs[5].value.toUpperCase().trim(),
                    crates: Number(inputs[6].value) || 0,
                    bo: Number(inputs[7].value) || 0,
                    mcs: inputs[8].value.trim(),
                    boCheckBy: inputs[9].value.trim(),
                    remarks: inputs[10].value.trim()
                };
                if (log.dateReceived && log.arrivalTime && log.trucker && log.plateNo && log.cluster && log.crates >= 0 && log.bo >= 0 && log.mcs) {
                    newLogs.push(log);
                }
            });
            tr_logs = newLogs;
            localStorage.setItem('tr_logs', JSON.stringify(tr_logs));
            button.textContent = 'Edit';
            table.classList.remove('edit-mode');
            tr_renderLogs();
        } else {
            button.textContent = 'Save';
            table.classList.add('edit-mode');
            tr_renderLogs(true);
        }
    });
    // Edit entry for tr
    document.getElementById('tr_editForm').addEventListener('submit', e => {
        e.preventDefault();
        const id = Number(e.target.dataset.id);
        if (isNaN(id)) return;
        const entry = {
            dateReceived: document.getElementById('tr_editDateReceived').value,
            arrivalTime: `${document.getElementById('tr_editHour').value.padStart(2, '0')}:${document.getElementById('tr_editMinute').value.padStart(2, '0')} ${document.getElementById('tr_editAmpm').value}`,
            trucker: document.getElementById('tr_editTruckerSelect').value === 'Others' ? document.getElementById('tr_editTruckerInput').value.trim() : document.getElementById('tr_editTruckerSelect').value,
            plateNo: document.getElementById('tr_editPlateNo').value.toUpperCase().trim(),
            cluster: document.getElementById('tr_editCluster').value.toUpperCase().trim(),
            crates: Number(document.getElementById('tr_editCrates').value),
            bo: Number(document.getElementById('tr_editBo').value),
            mcs: document.getElementById('tr_editMcs').value,
            boCheckBy: document.getElementById('tr_editBoCheckBySelect').value === 'Others' ? document.getElementById('tr_editBoInput').value.trim() : document.getElementById('tr_editBoCheckBySelect').value || '',
            remarks: document.getElementById('tr_editRemarks').value.trim(),
            id
        };
        if (!entry.dateReceived || !entry.arrivalTime || !entry.trucker || !entry.plateNo || !entry.cluster || entry.crates < 0 || entry.bo < 0 || !entry.mcs) {
            return;
        }
        const idx = tr_logs.findIndex(l => l.id === id);
        if (idx !== -1) tr_logs[idx] = entry;
        localStorage.setItem('tr_logs', JSON.stringify(tr_logs));
        if (entry.plateNo && entry.trucker) {
            const tIdx = tr_truckerData.findIndex(t => t.plateNo.toUpperCase() === entry.plateNo);
            if (tIdx === -1) tr_truckerData.push({plateNo: entry.plateNo, trucker: entry.trucker});
            else tr_truckerData[tIdx].trucker = entry.trucker;
            localStorage.setItem('tr_truckerData', JSON.stringify(tr_truckerData));
        }
        document.getElementById('tr_editTruckerOther').style.display = 'none';
        document.getElementById('tr_editBoOther').style.display = 'none';
        document.getElementById('tr_editModal').style.display = 'none';
        tr_renderLogs();
    });
    // Trucker Data for tr
    function tr_renderTruckerData() {
        const tbody = document.querySelector('#tr_truckerTable tbody');
        tbody.innerHTML = '';
        tr_truckerData.forEach((item, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${item.plateNo}</td>
                <td>${item.trucker}</td>
                <td>
                    <button class="action-btn edit" data-index="${index}">Edit</button>
                    <button class="action-btn remove" data-index="${index}">Remove</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
        tbody.querySelectorAll('.edit').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = btn.dataset.index;
                const item = tr_truckerData[index];
                document.getElementById('tr_editTruckerPlate').value = item.plateNo;
                const select = document.getElementById('tr_editTruckerTruckerSelect');
                const otherDiv = document.getElementById('tr_editTruckerTruckerOther');
                const otherInput = document.getElementById('tr_editTruckerTruckerInput');
                select.addEventListener('change', () => {
                    otherDiv.style.display = select.value === 'Others' ? 'block' : 'none';
                });
                if (['DREAM','LLEYTON','PCL','FAST','ROADWISE','ROYAL CARGO','AIRSPEED','TRANSPORTIFY'].includes(item.trucker)) {
                    select.value = item.trucker;
                    otherDiv.style.display = 'none';
                } else {
                    select.value = 'Others';
                    otherDiv.style.display = 'block';
                    otherInput.value = item.trucker;
                }
                document.getElementById('tr_editTruckerForm').dataset.index = index;
                document.getElementById('tr_editTruckerModal').style.display = 'flex';
            });
        });
        tbody.querySelectorAll('.remove').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = btn.dataset.index;
                document.getElementById('tr_removeTruckerModal').style.display = 'flex';
                document.getElementById('tr_confirmRemoveTrucker').onclick = () => {
                    tr_truckerData.splice(index, 1);
                    localStorage.setItem('tr_truckerData', JSON.stringify(tr_truckerData));
                    tr_renderTruckerData();
                    document.getElementById('tr_removeTruckerModal').style.display = 'none';
                };
                document.getElementById('tr_cancelRemoveTrucker').onclick = () => {
                    document.getElementById('tr_removeTruckerModal').style.display = 'none';
                };
            });
        });
    }
    document.getElementById('tr_addTruckerData').addEventListener('click', () => {
        const select = document.getElementById('tr_addTruckerTruckerSelect');
        select.addEventListener('change', () => {
            document.getElementById('tr_addTruckerTruckerOther').style.display = select.value === 'Others' ? 'block' : 'none';
        });
        document.getElementById('tr_addTruckerModal').style.display = 'flex';
    });
    document.getElementById('tr_addTruckerForm').addEventListener('submit', e => {
        e.preventDefault();
        const plate = document.getElementById('tr_addTruckerPlate').value.toUpperCase().trim();
        const selectValue = document.getElementById('tr_addTruckerTruckerSelect').value;
        const trucker = selectValue === 'Others' ? document.getElementById('tr_addTruckerTruckerInput').value.trim() : selectValue;
        if (plate && trucker) {
            tr_truckerData.push({plateNo: plate, trucker});
            localStorage.setItem('tr_truckerData', JSON.stringify(tr_truckerData));
            tr_renderTruckerData();
            e.target.reset();
            document.getElementById('tr_addTruckerTruckerOther').style.display = 'none';
            document.getElementById('tr_addTruckerModal').style.display = 'none';
        } 
    });
    document.getElementById('tr_editTruckerForm').addEventListener('submit', e => {
        e.preventDefault();
        const index = e.target.dataset.index;
        if (index === undefined) return;
        const plate = document.getElementById('tr_editTruckerPlate').value.toUpperCase().trim();
        const selectValue = document.getElementById('tr_editTruckerTruckerSelect').value;
        const trucker = selectValue === 'Others' ? document.getElementById('tr_editTruckerTruckerInput').value.trim() : selectValue;
        if (plate && trucker) {
            tr_truckerData[index] = {plateNo: plate, trucker};
            localStorage.setItem('tr_truckerData', JSON.stringify(tr_truckerData));
            tr_renderTruckerData();
            document.getElementById('tr_editTruckerTruckerOther').style.display = 'none';
            document.getElementById('tr_editTruckerModal').style.display = 'none';
        } 
    });
    document.getElementById('tr_clearTruckerData').addEventListener('click', () => {
        if (tr_truckerData.length === 0) {
            return;
        }
        document.getElementById('tr_clearTruckerModal').style.display = 'flex';
    });
    document.getElementById('tr_confirmClearTrucker').addEventListener('click', () => {
        tr_truckerData = [];
        localStorage.setItem('tr_truckerData', JSON.stringify(tr_truckerData));
        tr_renderTruckerData();
        document.getElementById('tr_clearTruckerModal').style.display = 'none';
    });
    document.getElementById('tr_cancelClearTrucker').addEventListener('click', () => {
        document.getElementById('tr_clearTruckerModal').style.display = 'none';
    });
    // Add multiple truckers for tr
    document.getElementById('tr_addMultipleTruckerData').addEventListener('click', () => {
        const tbody = document.getElementById('tr_multipleTruckerTable').querySelector('tbody');
        tbody.innerHTML = '';
        tr_addMultipleTruckerRow();
        document.getElementById('tr_addMultipleTruckerModal').style.display = 'flex';
    });
    function tr_addMultipleTruckerRow(plate = '', trucker = '') {
        const tbody = document.getElementById('tr_multipleTruckerTable').querySelector('tbody');
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><input type="text" value="${plate}"></td>
            <td><input type="text" value="${trucker}"></td>
        `;
        tbody.appendChild(tr);
    }
    document.getElementById('tr_addMultipleRow').addEventListener('click', () => tr_addMultipleTruckerRow());
    document.getElementById('tr_pasteMultipleData').addEventListener('click', async () => {
        try {
            const text = await navigator.clipboard.readText();
            const lines = text.trim().split('\n');
            const tbody = document.getElementById('tr_multipleTruckerTable').querySelector('tbody');
            tbody.innerHTML = '';
            lines.forEach(line => {
                const [plate, trucker] = line.split('\t').map(s => s.trim());
                if (plate && trucker) tr_addMultipleTruckerRow(plate, trucker);
            });
            if (tbody.children.length === 0) tr_addMultipleTruckerRow();
        } catch (err) {
        }
    });
    document.getElementById('tr_saveMultipleTruckers').addEventListener('click', () => {
        const rows = document.getElementById('tr_multipleTruckerTable').querySelectorAll('tbody tr');
        let added = false;
        rows.forEach(row => {
            const inputs = row.querySelectorAll('input');
            const plate = inputs[0].value.toUpperCase().trim();
            const trucker = inputs[1].value.trim();
            if (plate && trucker) {
                const idx = tr_truckerData.findIndex(t => t.plateNo.toUpperCase() === plate);
                if (idx === -1) tr_truckerData.push({plateNo: plate, trucker});
                else tr_truckerData[idx].trucker = trucker;
                added = true;
            }
        });
        if (added) {
            localStorage.setItem('tr_truckerData', JSON.stringify(tr_truckerData));
            tr_renderTruckerData();
        }
        document.getElementById('tr_addMultipleTruckerModal').style.display = 'none';
    });
    // ==================== BO SYSTEM ====================
    let bo_logs = JSON.parse(localStorage.getItem('bo_logs') || '[]');
    let bo_storesData = JSON.parse(localStorage.getItem('bo_storesData') || '[]');
    const bo_setCurrentRtv = () => {
        const now = new Date().toLocaleString('en-US', { timeZone: 'Asia/Manila' });
        const date = new Date(now);
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        document.getElementById('bo_rtvDate').value = `${yyyy}-${mm}-${dd}`;
    };
    bo_setCurrentRtv();
    // Tab switching
    const bo_tabMap = {
        add: { btn: 'bo_addTab', section: 'bo_addModal' },
        view: { btn: 'bo_viewTab', section: 'bo_viewModal' },
        stores: { btn: 'bo_storesTab', section: 'bo_storesSection' }
    };
    function bo_switchTab(tab) {
        Object.values(bo_tabMap).forEach(item => {
            document.getElementById(item.btn).classList.remove('active');
            document.getElementById(item.section).style.display = 'none';
        });
        document.getElementById(bo_tabMap[tab].btn).classList.add('active');
        document.getElementById(bo_tabMap[tab].section).style.display = 'block';
        if (tab === 'add') bo_setCurrentRtv();
        if (tab === 'view') bo_renderLogs();
        if (tab === 'stores') bo_renderStoresData();
        localStorage.setItem('bo_currentTab', tab);
    }
    Object.keys(bo_tabMap).forEach(tab => {
        document.getElementById(bo_tabMap[tab].btn).addEventListener('click', () => bo_switchTab(tab));
    });
    const bo_savedTab = localStorage.getItem('bo_currentTab') || 'add';
    if (currentSystem === 'bo') bo_switchTab(bo_savedTab);
    // "Others" visibility
    const bo_BoCheckBySelect = document.getElementById('bo_BoCheckBySelect');
    bo_BoCheckBySelect.addEventListener('change', () => {
        document.getElementById('bo_BoOther').style.display = bo_BoCheckBySelect.value === 'Others' ? 'block' : 'none';
    });
    // Lookup
    document.getElementById('bo_storeCode').addEventListener('input', () => {
        const code = document.getElementById('bo_storeCode').value.trim();
        const found = bo_storesData.find(s => s.storeCode == code);
        document.getElementById('bo_storeName').value = found ? found.storeName : '';
    });
    // Multiple SKU rows
    const bo_itemsContainer = document.getElementById('bo_itemsContainer');
    function bo_addSkuRow(sku = '', qty = '', expDate = '') {
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `
            <div class="form-group"><label>SKU:</label><input type="text" list="vr_skuList" value="${sku}" required></div>
            <div class="form-group"><label>Qty:</label><input type="number" value="${qty}" min="0" required></div>
            <div class="form-group"><label>Exp Date:</label><input type="date" value="${expDate}" required></div>
            <button type="button" class="remove-item">Remove</button>
        `;
        row.querySelector('input[type="text"]').addEventListener('input', e => e.target.value = e.target.value.toUpperCase());
        row.querySelector('.remove-item').addEventListener('click', () => {
            if (bo_itemsContainer.children.length > 1) row.remove();
        });
        bo_itemsContainer.appendChild(row);
    }
    document.getElementById('bo_addItem').addEventListener('click', () => bo_addSkuRow());
    bo_addSkuRow();
    // Add entry
    document.getElementById('bo_logForm').addEventListener('submit', e => {
        e.preventDefault();
        const common = {
            rtvDate: document.getElementById('bo_rtvDate').value,
            returnDate: document.getElementById('bo_returnDate').value,
            storeCode: document.getElementById('bo_storeCode').value.trim(),
            storeName: document.getElementById('bo_storeName').value.trim(),
            boCheckBy: bo_BoCheckBySelect.value === 'Others' ? document.getElementById('bo_BoInput').value.trim() : bo_BoCheckBySelect.value || '',
            remarks: document.getElementById('bo_remarks').value.trim()
        };
        if (!common.rtvDate || !common.returnDate || !common.storeCode || !common.storeName) {
            return;
        }
        const items = [];
        let valid = true;
        document.querySelectorAll('#bo_itemsContainer .item-row').forEach(row => {
            const sku = row.querySelector('input[type="text"]').value.toUpperCase().trim();
            const qty = row.querySelector('input[type="number"]').value;
            const expDate = row.querySelector('input[type="date"]').value;
            if (!sku || qty === '' || Number(qty) < 0 || !expDate) valid = false;
            items.push({sku, qty: Number(qty), expDate});
        });
        if (!valid || items.length === 0) {
            return;
        }
        const baseId = Date.now();
        const newEntries = items.map((item, i) => ({id: baseId + i, ...common, ...item}));
        bo_logs.push(...newEntries);
        localStorage.setItem('bo_logs', JSON.stringify(bo_logs));
        // Update stores
        if (common.storeCode && common.storeName) {
            const idx = bo_storesData.findIndex(s => s.storeCode == common.storeCode);
            if (idx === -1) bo_storesData.push({storeCode: common.storeCode, storeName: common.storeName});
            else bo_storesData[idx].storeName = common.storeName;
            localStorage.setItem('bo_storesData', JSON.stringify(bo_storesData));
        }
        e.target.reset();
        bo_itemsContainer.innerHTML = '';
        bo_addSkuRow();
        document.getElementById('bo_BoOther').style.display = 'none';
        bo_setCurrentRtv();
        bo_switchTab('view');
    });
    // Render logs
    function bo_renderLogs(editMode = false) {
        const sorted = [...bo_logs].sort((a, b) => new Date(b.rtvDate) - new Date(a.rtvDate) || b.id - a.id);
        const groups = [];
        let current = [];
        sorted.forEach(log => {
            if (current.length === 0 || ['rtvDate','returnDate','storeCode','storeName','boCheckBy','remarks'].every(k => current[0][k] === log[k])) {
                current.push(log);
            } else {
                groups.push(current);
                current = [log];
            }
        });
        if (current.length > 0) groups.push(current);
        const tbody = document.querySelector('#bo_logTable tbody');
        tbody.innerHTML = '';
        if (editMode) {
            bo_logs.forEach((log, index) => {
                const rtvParts = log.rtvDate.split('-');
                const retParts = log.returnDate.split('-');
                const expParts = log.expDate.split('-');
                const rtv = rtvParts.length === 3 ? `${rtvParts[1]}/${rtvParts[2]}/${rtvParts[0]}` : '';
                const ret = retParts.length === 3 ? `${retParts[1]}/${retParts[2]}/${retParts[0]}` : '';
                const exp = expParts.length === 3 ? `${expParts[1]}/${expParts[2]}/${expParts[0]}` : '';
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><input type="text" value="${rtv}"></td>
                    <td><input type="text" value="${ret}"></td>
                    <td><input type="text" value="${log.storeCode}"></td>
                    <td><input type="text" value="${log.storeName}"></td>
                    <td><input type="text" value="${log.sku}"></td>
                    <td><input type="number" value="${log.qty}"></td>
                    <td><input type="text" value="${exp}"></td>
                    <td><input type="text" value="${log.boCheckBy}"></td>
                    <td><input type="text" value="${log.remarks}"></td>
                `;
                tr.dataset.index = index;
                tbody.appendChild(tr);
            });
        } else {
            groups.forEach(group => {
                const len = group.length;
                const first = group[0];
                const rtvParts = first.rtvDate.split('-');
                const retParts = first.returnDate.split('-');
                const formattedRtv = rtvParts.length === 3 ? `${rtvParts[1]}/${rtvParts[2]}/${rtvParts[0]}` : '';
                const formattedRet = retParts.length === 3 ? `${retParts[1]}/${retParts[2]}/${retParts[0]}` : '';
                const exp = group[0].expDate ? group[0].expDate.split('-').reverse().join('/') : '';
                const mainRow = document.createElement('tr');
                mainRow.innerHTML = `
                    <td rowspan="${len}">${formattedRtv}</td>
                    <td rowspan="${len}">${formattedRet}</td>
                    <td rowspan="${len}">${first.storeCode}</td>
                    <td rowspan="${len}">${first.storeName}</td>
                    <td>${group[0].sku}</td>
                    <td>${group[0].qty}</td>
                    <td>${exp}</td>
                    <td rowspan="${len}">${first.boCheckBy}</td>
                    <td rowspan="${len}">${first.remarks}</td>
                `;
                tbody.appendChild(mainRow);
                for (let i = 1; i < len; i++) {
                    const subRow = document.createElement('tr');
                    const subExp = group[i].expDate ? group[i].expDate.split('-').reverse().join('/') : '';
                    subRow.innerHTML = `<td>${group[i].sku}</td><td>${group[i].qty}</td><td>${subExp}</td>`;
                    tbody.appendChild(subRow);
                }
            });
        }
    }
    // Search
    document.getElementById('bo_searchInput').addEventListener('input', e => {
        const term = e.target.value.toLowerCase();
        const rows = document.querySelectorAll('#bo_logTable tbody tr');
        rows.forEach(row => {
            const text = Array.from(row.cells).map(c => c.textContent.toLowerCase()).join(' ');
            const isMain = row.cells.length === 9;
            row.style.display = text.includes(term) ? '' : 'none';
            if (isMain) {
                let next = row.nextElementSibling;
                while (next && next.cells.length === 3) {
                    next.style.display = row.style.display;
                    next = next.nextElementSibling;
                }
            }
        });
    });
    // Export to Excel
    document.getElementById('bo_exportExcel').addEventListener('click', () => {
        if (bo_logs.length === 0) {
            return;
        }
        const wb = XLSX.utils.book_new();
        const data = [["RTV Date","Return Date","Store Code","Store Name","SKU","Qty","Exp Date","Received By","Remarks"]];
        const sorted = [...bo_logs].sort((a, b) => new Date(b.rtvDate) - new Date(a.rtvDate) || b.id - a.id);
        const groups = [];
        let current = [];
        sorted.forEach(log => {
            if (current.length === 0 || ['rtvDate','returnDate','storeCode','storeName','boCheckBy','remarks'].every(k => current[0][k] === log[k])) {
                current.push(log);
            } else {
                groups.push(current);
                current = [log];
            }
        });
        if (current.length > 0) groups.push(current);
        groups.forEach(g => {
            const f = g[0];
            const rtvParts = f.rtvDate.split('-');
            const retParts = f.returnDate.split('-');
            const rtv = rtvParts.length === 3 ? `${rtvParts[1]}/${rtvParts[2]}/${rtvParts[0]}` : '';
            const ret = retParts.length === 3 ? `${retParts[1]}/${retParts[2]}/${retParts[0]}` : '';
            const exp = g[0].expDate ? g[0].expDate.split('-').reverse().join('/') : '';
            data.push([rtv, ret, f.storeCode, f.storeName, g[0].sku, g[0].qty, exp, f.boCheckBy, f.remarks]);
            for (let i = 1; i < g.length; i++) {
                const expSub = g[i].expDate ? g[i].expDate.split('-').reverse().join('/') : '';
                data.push(['','','','',g[i].sku,g[i].qty,expSub,'','']);
            }
        });
        const ws = XLSX.utils.aoa_to_sheet(data);
        XLSX.utils.book_append_sheet(wb, ws, "Logs");
        const now = new Date();
        XLSX.writeFile(wb, `BO_${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}.xlsx`);
    });
    // Clear all logs
    document.getElementById('bo_clearAllData').addEventListener('click', () => {
        if (bo_logs.length === 0) {
            return;
        }
        document.getElementById('bo_clearAllModal').style.display = 'flex';
    });
    document.getElementById('bo_confirmClearAll').addEventListener('click', () => {
        bo_logs = [];
        localStorage.setItem('bo_logs', JSON.stringify(bo_logs));
        bo_renderLogs();
        document.getElementById('bo_clearAllModal').style.display = 'none';
    });
    document.getElementById('bo_cancelClearAll').addEventListener('click', () => {
        document.getElementById('bo_clearAllModal').style.display = 'none';
    });
    // Toggle edit logs
    document.getElementById('bo_toggleEditLogs').addEventListener('click', e => {
        const button = e.target;
        const table = document.getElementById('bo_logTable');
        const isEdit = table.classList.contains('edit-mode');
        if (isEdit) {
            const rows = table.querySelectorAll('tbody tr');
            const newLogs = [];
            rows.forEach(row => {
                const inputs = row.querySelectorAll('input');
                let rtvStr = inputs[0].value.trim();
                let retStr = inputs[1].value.trim();
                let expStr = inputs[6].value.trim();
                let rtvDate = '';
                let returnDate = '';
                let expDate = '';
                if (rtvStr) {
                    const parts = rtvStr.split('/');
                    if (parts.length === 3) rtvDate = `${parts[2]}-${parts[0].padStart(2,'0')}-${parts[1].padStart(2,'0')}`;
                }
                if (retStr) {
                    const parts = retStr.split('/');
                    if (parts.length === 3) returnDate = `${parts[2]}-${parts[0].padStart(2,'0')}-${parts[1].padStart(2,'0')}`;
                }
                if (expStr) {
                    const parts = expStr.split('/');
                    if (parts.length === 3) expDate = `${parts[2]}-${parts[0].padStart(2,'0')}-${parts[1].padStart(2,'0')}`;
                }
                const log = {
                    id: Date.now(),
                    rtvDate,
                    returnDate,
                    storeCode: inputs[2].value.trim(),
                    storeName: inputs[3].value.trim(),
                    sku: inputs[4].value.toUpperCase().trim(),
                    qty: Number(inputs[5].value) || 0,
                    expDate,
                    boCheckBy: inputs[7].value.trim(),
                    remarks: inputs[8].value.trim()
                };
                if (log.rtvDate && log.returnDate && log.storeCode && log.storeName && log.sku && log.qty > 0 && log.expDate) {
                    newLogs.push(log);
                }
            });
            bo_logs = newLogs;
            localStorage.setItem('bo_logs', JSON.stringify(bo_logs));
            button.textContent = 'Edit';
            table.classList.remove('edit-mode');
            bo_renderLogs();
        } else {
            button.textContent = 'Save';
            table.classList.add('edit-mode');
            bo_renderLogs(true);
        }
    });
    // Stores Data
    function bo_renderStoresData(editMode = false) {
        const table = document.getElementById('bo_storesTable');
        const thead = table.querySelector('thead tr');
        if (thead.children.length === 2) {
            const th = document.createElement('th');
            th.textContent = 'Actions';
            thead.appendChild(th);
        }
        const tbody = table.querySelector('tbody');
        tbody.innerHTML = '';
        if (editMode) {
            bo_storesData.forEach((item, index) => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><input type="number" value="${item.storeCode}"></td>
                    <td><input type="text" value="${item.storeName}"></td>
                `;
                tr.dataset.index = index;
                tbody.appendChild(tr);
            });
        } else {
            bo_storesData.forEach((item, index) => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${item.storeCode}</td>
                    <td>${item.storeName}</td>
                    <td>
                        <button class="action-btn edit" data-index="${index}">Edit</button>
                        <button class="action-btn remove" data-index="${index}">Remove</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
            tbody.querySelectorAll('.edit').forEach(btn => {
                btn.addEventListener('click', () => {
                    const index = btn.dataset.index;
                    const item = bo_storesData[index];
                    document.getElementById('bo_editStoreCode').value = item.storeCode;
                    document.getElementById('bo_editStoreName').value = item.storeName;
                    document.getElementById('bo_editStoreForm').dataset.index = index;
                    document.getElementById('bo_editStoreModal').style.display = 'flex';
                });
            });
            tbody.querySelectorAll('.remove').forEach(btn => {
                btn.addEventListener('click', () => {
                    const index = btn.dataset.index;
                    document.getElementById('bo_removeStoreModal').style.display = 'flex';
                    document.getElementById('bo_confirmRemoveStore').onclick = () => {
                        bo_storesData.splice(index, 1);
                        localStorage.setItem('bo_storesData', JSON.stringify(bo_storesData));
                        bo_renderStoresData();
                        document.getElementById('bo_removeStoreModal').style.display = 'none';
                    };
                    document.getElementById('bo_cancelRemoveStore').onclick = () => {
                        document.getElementById('bo_removeStoreModal').style.display = 'none';
                    };
                });
            });
        }
    }
    document.getElementById('bo_addStoreData').addEventListener('click', () => {
        document.getElementById('bo_addStoreModal').style.display = 'flex';
    });
    document.getElementById('bo_addStoreForm').addEventListener('submit', e => {
        e.preventDefault();
        const code = document.getElementById('bo_addStoreCode').value.trim();
        const name = document.getElementById('bo_addStoreName').value.trim();
        if (code && name) {
            bo_storesData.push({storeCode: code, storeName: name});
            localStorage.setItem('bo_storesData', JSON.stringify(bo_storesData));
            bo_renderStoresData();
            e.target.reset();
            document.getElementById('bo_addStoreModal').style.display = 'none';
        } 
    });
    document.getElementById('bo_editStoreForm').addEventListener('submit', e => {
        e.preventDefault();
        const index = e.target.dataset.index;
        if (index === undefined) return;
        const code = document.getElementById('bo_editStoreCode').value.trim();
        const name = document.getElementById('bo_editStoreName').value.trim();
        if (code && name) {
            bo_storesData[index] = {storeCode: code, storeName: name};
            localStorage.setItem('bo_storesData', JSON.stringify(bo_storesData));
            bo_renderStoresData();
            document.getElementById('bo_editStoreModal').style.display = 'none';
        } 
    });
    document.getElementById('bo_clearStoreData').addEventListener('click', () => {
        if (bo_storesData.length === 0) {
            return;
        }
        document.getElementById('bo_clearStoreModal').style.display = 'flex';
    });
    document.getElementById('bo_confirmClearStore').addEventListener('click', () => {
        bo_storesData = [];
        localStorage.setItem('bo_storesData', JSON.stringify(bo_storesData));
        bo_renderStoresData();
        document.getElementById('bo_clearStoreModal').style.display = 'none';
    });
    document.getElementById('bo_cancelClearStore').addEventListener('click', () => {
        document.getElementById('bo_clearStoreModal').style.display = 'none';
    });
    // Toggle edit stores
    document.getElementById('bo_toggleEditStores').addEventListener('click', e => {
        const button = e.target;
        const table = document.getElementById('bo_storesTable');
        const isEdit = table.classList.contains('edit-mode');
        if (isEdit) {
            const rows = table.querySelectorAll('tbody tr');
            const newData = [];
            rows.forEach(row => {
                const inputs = row.querySelectorAll('input');
                const storeCode = inputs[0].value.trim();
                const storeName = inputs[1].value.trim();
                if (storeCode && storeName) {
                    newData.push({storeCode, storeName});
                }
            });
            bo_storesData = newData;
            localStorage.setItem('bo_storesData', JSON.stringify(bo_storesData));
            button.textContent = 'Edit';
            table.classList.remove('edit-mode');
            bo_renderStoresData();
        } else {
            button.textContent = 'Save';
            table.classList.add('edit-mode');
            bo_renderStoresData(true);
        }
    });
    // Add multiple stores
    document.getElementById('bo_addMultipleStoreData').addEventListener('click', () => {
        const tbody = document.getElementById('bo_multipleStoreTable').querySelector('tbody');
        tbody.innerHTML = '';
        bo_addMultipleStoreRow();
        document.getElementById('bo_addMultipleStoreModal').style.display = 'flex';
    });
    function bo_addMultipleStoreRow(code = '', name = '') {
        const tbody = document.getElementById('bo_multipleStoreTable').querySelector('tbody');
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><input type="number" value="${code}"></td>
            <td><input type="text" value="${name}"></td>
        `;
        tbody.appendChild(tr);
    }
    document.getElementById('bo_addMultipleStoreRow').addEventListener('click', () => bo_addMultipleStoreRow());
    document.getElementById('bo_pasteMultipleStoreData').addEventListener('click', async () => {
        try {
            const text = await navigator.clipboard.readText();
            const lines = text.trim().split('\n');
            const tbody = document.getElementById('bo_multipleStoreTable').querySelector('tbody');
            tbody.innerHTML = '';
            lines.forEach(line => {
                const [code, name] = line.split('\t').map(s => s.trim());
                if (code && name) bo_addMultipleStoreRow(code, name);
            });
            if (tbody.children.length === 0) bo_addMultipleStoreRow();
        } catch (err) {
        }
    });
    document.getElementById('bo_saveMultipleStores').addEventListener('click', () => {
        const rows = document.getElementById('bo_multipleStoreTable').querySelectorAll('tbody tr');
        let added = false;
        rows.forEach(row => {
            const inputs = row.querySelectorAll('input');
            const storeCode = inputs[0].value.trim();
            const storeName = inputs[1].value.trim();
            if (storeCode && storeName) {
                const idx = bo_storesData.findIndex(s => s.storeCode == storeCode);
                if (idx === -1) bo_storesData.push({storeCode, storeName});
                else bo_storesData[idx].storeName = storeName;
                added = true;
            }
        });
        if (added) {
            localStorage.setItem('bo_storesData', JSON.stringify(bo_storesData));
            bo_renderStoresData();
        }
        document.getElementById('bo_addMultipleStoreModal').style.display = 'none';
    });
});