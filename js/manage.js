// =============================
// STATE เก็บข้อมูลอุปกรณ์ทั้งหมด
// =============================
const equipmentStore = new Map(); // key: assetId, value: data object
let currentDeskElement = null;
let currentAssetId = null;
let highlightedElements = [];
let dropdownContainer = null;

// =============================
// UTILS
// =============================
function getAssetIdByIndex(index) {
    return 'PNU-COM-' + (index + 1).toString().padStart(3, '0');
}

function calculatePosition(index) {
    const row = Math.floor(index / 8) + 1;
    const positionInRow = (index % 8) + 1;
    let side = '', sidePosition = 0;
    if (positionInRow <= 4) { side = 'ซ้าย'; sidePosition = positionInRow; } 
    else { side = 'ขวา'; sidePosition = positionInRow - 4; }
    return { row, position: positionInRow, side, sidePosition, description: `แถวที่ ${row}, โต๊ะที่ ${positionInRow} (ฝั่ง${side}, ที่ ${sidePosition})` };
}

function getStatusBadgeClass(status) {
    switch (status) {
        case 'สมบูรณ์': return 'green';
        case 'ซ่อมแซม': return 'red';
        case 'สูญหาย': return 'black';
        default: return 'black';
    }
}

function applyComputerStatusClass(computerEl, status) {
    if (!computerEl) return;
    computerEl.classList.remove('status-complete', 'status-repair', 'status-missing');
    if (status === 'สมบูรณ์') computerEl.classList.add('status-complete');
    else if (status === 'ซ่อมแซม') computerEl.classList.add('status-repair');
    else computerEl.classList.add('status-missing');
}

// =============================
// POPUP
// =============================
function showPopup(data, deskElement) {
    currentDeskElement = deskElement;
    currentAssetId = data.id;

    document.getElementById('asset-id').textContent = data.id || '-';
    document.getElementById('device-name').textContent = data.name || '-';
    document.getElementById('location').textContent = data.location || '-';

    const statusEl = document.getElementById('status');
    statusEl.textContent = data.status || '-';
    statusEl.className = 'status ' + getStatusBadgeClass(data.status);

    document.getElementById('last-check').textContent = data.last || '-';
    document.getElementById('next-check').textContent = data.next || '-';

    document.getElementById('popup').style.display = 'flex';
    document.getElementById('view-mode').style.display = 'block';
    document.getElementById('edit-mode').style.display = 'none';
}

function closePopup() {
    document.getElementById('popup').style.display = 'none';
}

function editInfo() {
    const d = equipmentStore.get(currentAssetId);
    document.getElementById('edit-asset-id').value = d.id || '';
    document.getElementById('edit-device-name').value = d.name || '';
    document.getElementById('edit-location').value = d.location || '';
    document.getElementById('edit-status').value = d.status || 'สมบูรณ์';
    document.getElementById('edit-last-check').value = d.last || '';
    document.getElementById('edit-next-check').value = d.next || '';

    document.getElementById('view-mode').style.display = 'none';
    document.getElementById('edit-mode').style.display = 'block';
}

function cancelEdit() {
    document.getElementById('view-mode').style.display = 'block';
    document.getElementById('edit-mode').style.display = 'none';
}

function saveInfo() {
    const newData = {
        id: document.getElementById('edit-asset-id').value.trim(),
        name: document.getElementById('edit-device-name').value.trim(),
        location: document.getElementById('edit-location').value.trim(),
        status: document.getElementById('edit-status').value,
        last: document.getElementById('edit-last-check').value,
        next: document.getElementById('edit-next-check').value,
    };

    if (!newData.id) { alert('กรุณาใส่เลขครุภัณฑ์'); return; }

    if (newData.id !== currentAssetId) {
        const old = equipmentStore.get(currentAssetId) || {};
        equipmentStore.delete(currentAssetId);
        equipmentStore.set(newData.id, { ...old, ...newData });
        currentAssetId = newData.id;
    } else {
        equipmentStore.set(currentAssetId, newData);
    }

    if (currentDeskElement) {
        const computer = currentDeskElement.querySelector('.computer');
        applyComputerStatusClass(computer, newData.status);

        const desk = currentDeskElement.querySelector('.desk');
        if (desk) desk.setAttribute('data-status', newData.status);
    }

    alert('บันทึกแล้วล่ะ');
    closePopup();
}

// =============================
// DESK INIT
// =============================
function addDeskEventListener(deskSet, assetId) {
    const img = deskSet.querySelector('.computer img');
    const computer = deskSet.querySelector('.computer');
    const desk = deskSet.querySelector('.desk');

    const open = () => {
        const data = equipmentStore.get(assetId);
        showPopup(data, deskSet);
    };

    if (img) img.addEventListener('click', open);
    if (desk) desk.addEventListener('click', open);
    if (computer) computer.addEventListener('click', open);
}

function initExistingDesks() {
    const teacherDeskWrap = document.querySelector('.teacher-desk');
    if (teacherDeskWrap) {
        const assetId = 'PNU-TEACHER-001';
        const computer = teacherDeskWrap.querySelector('.computer');
        const statusDesk = teacherDeskWrap.querySelector('.desk');
        const status = statusDesk ? (statusDesk.getAttribute('data-status') || 'สมบูรณ์') : 'สมบูรณ์';

        equipmentStore.set(assetId, { id: assetId, name: 'คอมพิวเตอร์ (ครู)', location: 'โต๊ะครู', status, last: '', next: '' });
        applyComputerStatusClass(computer, status);
        addDeskEventListener(teacherDeskWrap, assetId);
    }

    document.querySelectorAll('.desk-set').forEach((deskSet, idx) => {
        const indexAttr = parseInt(deskSet.getAttribute('data-index'));
        const realIndex = Number.isInteger(indexAttr) ? indexAttr : idx;
        const assetId = getAssetIdByIndex(realIndex);

        const desk = deskSet.querySelector('.desk');
        const computer = deskSet.querySelector('.computer');
        const status = desk ? (desk.getAttribute('data-status') || 'สมบูรณ์') : 'สมบูรณ์';
        const pos = calculatePosition(realIndex);

        equipmentStore.set(assetId, { id: assetId, name: 'คอมพิวเตอร์', location: pos.description, status, last: '', next: '' });
        applyComputerStatusClass(computer, status);
        addDeskEventListener(deskSet, assetId);
    });
}

// =============================
// ADD DESK
// =============================
function getNextDeskIndex() {
    let maxIndex = -1;
    document.querySelectorAll('.desk-set').forEach(ds => {
        const idx = parseInt(ds.getAttribute('data-index'));
        if (!isNaN(idx)) maxIndex = Math.max(maxIndex, idx);
    });
    return maxIndex + 1;
}

function createDeskSetElement(index) {
    const ds = document.createElement('div');
    ds.className = 'desk-set';
    ds.setAttribute('data-index', index);

    const desk = document.createElement('div');
    desk.className = 'desk student-status';
    desk.setAttribute('data-status', 'สมบูรณ์');

    const computer = document.createElement('div');
    computer.className = 'computer status-complete';

    const img = document.createElement('img');
    img.src = 'images/COM.png';
    img.alt = 'คอมพิวเตอร์';

    computer.appendChild(img);
    ds.appendChild(desk);
    ds.appendChild(computer);

    return ds;
}

function addDesk() {
    const nextIndex = getNextDeskIndex();
    const pos = calculatePosition(nextIndex);
    const targetSide = (pos.side === 'ซ้าย') ? document.getElementById('left-side') : document.getElementById('right-side');

    let targetRow = targetSide.querySelector(`.row:nth-child(${pos.row})`);
    if (!targetRow) { targetRow = document.createElement('div'); targetRow.className = 'row'; targetSide.appendChild(targetRow); }

    if (targetRow.querySelectorAll('.desk-set').length >= 4) {
        const newRow = document.createElement('div');
        newRow.className = 'row';
        targetSide.appendChild(newRow);
        targetRow = newRow;
    }

    const ds = createDeskSetElement(nextIndex);
    targetRow.appendChild(ds);

    const assetId = getAssetIdByIndex(nextIndex);
    equipmentStore.set(assetId, { id: assetId, name: 'คอมพิวเตอร์', location: pos.description, status: 'สมบูรณ์', last: '', next: '' });
    addDeskEventListener(ds, assetId);
    alert(`เพิ่มโต๊ะใหม่เรียบร้อยแล้ว: ${pos.description}`);
}

// =============================
// SEARCH WITH DROPDOWN
// =============================
function clearHighlight() {
    highlightedElements.forEach(el => el.classList.remove('search-highlight'));
    highlightedElements = [];
}

function scrollToFirstHighlighted() {
    if (highlightedElements.length > 0) highlightedElements[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function closeDropdown() {
    if (dropdownContainer) dropdownContainer.remove();
    dropdownContainer = null;
}

function searchAsset() {
    const term = document.getElementById('search-input').value.trim().toLowerCase();
    clearHighlight();
    closeDropdown();
    if (!term) return;

    const matched = [];
    equipmentStore.forEach((data, key) => {
        const hay = (data.id + ' ' + (data.name || '') + ' ' + (data.status || '') + ' ' + (data.location || '')).toLowerCase();
        if (hay.includes(term)) matched.push(key);
    });

    if (matched.length === 0) return;

    matched.forEach(assetId => {
        let targetEl = (assetId === 'PNU-TEACHER-001') ?
            document.querySelector('.teacher-desk .computer') :
            document.querySelector(`.desk-set[data-index="${parseInt(assetId.replace('PNU-COM-', ''), 10) - 1}"] .computer`);
        if (targetEl) { targetEl.classList.add('search-highlight'); highlightedElements.push(targetEl); }
    });
    scrollToFirstHighlighted();

    const input = document.getElementById('search-input');
    dropdownContainer = document.createElement('div');
    dropdownContainer.className = 'search-dropdown';
    matched.forEach(key => {
        const d = equipmentStore.get(key);
        const item = document.createElement('div');
        item.className = 'search-item';
        item.textContent = `${d.id} - ${d.name} (${d.status}, ${d.location})`;
        item.addEventListener('click', () => {
            const deskEl = (key === 'PNU-TEACHER-001') ? document.querySelector('.teacher-desk') :
                document.querySelector(`.desk-set[data-index="${parseInt(key.replace('PNU-COM-', ''), 10) - 1}"]`);
            showPopup(d, deskEl);
            closeDropdown();
        });
        dropdownContainer.appendChild(item);
    });
    input.parentNode.appendChild(dropdownContainer);
}

function clearSearch() {
    document.getElementById('search-input').value = '';
    clearHighlight();
    closeDropdown();
}

// =============================
// EXPORT (CSV)
// =============================
function exportEquipmentToCSV() {
    const headers = ['เลขครุภัณฑ์', 'ชื่ออุปกรณ์', 'สถานะ', 'ตรวจล่าสุด', 'ตรวจครั้งถัดไป', 'ตำแหน่ง'];
    const rows = [headers];
    const keys = Array.from(equipmentStore.keys()).sort((a,b)=>{
        if(a==='PNU-TEACHER-001') return -1;
        if(b==='PNU-TEACHER-001') return 1;
        return parseInt(a.replace('PNU-COM-',''),10)-parseInt(b.replace('PNU-COM-',''),10);
    });
    keys.forEach(key => {
        const d = equipmentStore.get(key);
        rows.push([d.id, d.name, d.status, d.last, d.next, d.location]);
    });
 // เพิ่ม BOM (Byte Order Mark) ที่นี่
    const BOM = "\uFEFF";

    const csvContent = "data:text/csv;charset=utf-8," + BOM + rows.map(e=>e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "equipment.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// =============================
// INITIALIZATION
// =============================
document.addEventListener('DOMContentLoaded', () => {
    initExistingDesks();
    document.getElementById('search-input').addEventListener('input', searchAsset);
    document.getElementById('clear-search').addEventListener('click', clearSearch);
    document.getElementById('add-desk').addEventListener('click', addDesk);
    document.getElementById('export-csv').addEventListener('click', exportEquipmentToCSV);
    document.getElementById('popup-close').addEventListener('click', closePopup);
    document.getElementById('edit-btn').addEventListener('click', editInfo);
    document.getElementById('cancel-btn').addEventListener('click', cancelEdit);
    document.getElementById('save-btn').addEventListener('click', saveInfo);
});
