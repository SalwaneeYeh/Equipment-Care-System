// =============================
// GLOBAL VARIABLES AND CONFIG
// =============================
const AIRTABLE_API_KEY = 'patnYIDyOSWLHVgTy.8942caaaef3fd0275d615e005f8129e528959c1824988b3049748227df5491c2';
const AIRTABLE_BASE_ID = 'appKmy2mLt3JTImdU'; // แก้ไข Base ID ให้ถูกต้อง (ไม่มีจุดสุดท้าย)
const AIRTABLE_TABLE_NAME = 'Equipment';

let equipmentStore = new Map(); // key: recordId, value: data object
let currentDeskElement = null;
let currentRecordId = null; // เปลี่ยนจาก currentAssetId เป็น recordId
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

function getAssetIdByIndex(index) {
    // โค้ดสำหรับคอมพิวเตอร์ทั่วไป
    return 'PNU-COM-' + (index + 1).toString().padStart(3, '0');
    // หากมีคอมพิวเตอร์ครู ให้เพิ่มเงื่อนไข
    // if (index === 0) { return 'PNU-TEACHER-001'; }
    // return 'PNU-COM-' + (index).toString().padStart(3, '0');
}

// =============================
// POPUP
// =============================
function showPopup(data, deskElement) {
    currentDeskElement = deskElement;
    currentRecordId = data.id;

    document.getElementById('asset-id').textContent = data.asset_id || '-'; // ใช้ asset_id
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
    const d = equipmentStore.get(currentRecordId);
    document.getElementById('edit-asset-id').value = d.asset_id || '';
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


// =============================
// DATABASE OPERATIONS
// =============================
async function fetchEquipmentDataFromAirtable() {
    const url = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${AIRTABLE_TABLE_NAME}`;
    try {
        const response = await fetch(url, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${AIRTABLE_API_KEY}` }
        });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();

        equipmentStore.clear();
        data.records.forEach(record => {
            const equipmentData = {
                id: record.id,
                asset_id: record.fields.asset_id || '',
                name: record.fields.name || '',
                location: record.fields.location || '',
                status: record.fields.status || '',
                last: record.fields.last_check || '',
                next: record.fields.next_check || ''
            };
            equipmentStore.set(record.id, equipmentData);
        });
        
        renderDesksFromStore();
        console.log("Data loaded from Airtable successfully!");
    } catch (error) {
        console.error("Failed to fetch data from Airtable:", error);
        alert("ไม่สามารถโหลดข้อมูลจาก Airtable ได้");
    }
}

async function saveInfo() {
    const asset_id = document.getElementById('edit-asset-id').value.trim();
    const name = document.getElementById('edit-device-name').value.trim();
    const location = document.getElementById('edit-location').value.trim();
    const status = document.getElementById('edit-status').value;
    const last_check = document.getElementById('edit-last-check').value;
    const next_check = document.getElementById('edit-next-check').value;

    if (!asset_id) { alert('กรุณาใส่เลขครุภัณฑ์'); return; }

    const dataToSave = {
        fields: {
            asset_id: asset_id,
            name: name,
            location: location,
            status: status,
            last_check: last_check,
            next_check: next_check,
        }
    };

    let url, method;
    // ตรวจสอบว่าเป็นการสร้างใหม่หรือแก้ไข
    if (currentRecordId) {
        url = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${AIRTABLE_TABLE_NAME}/${currentRecordId}`;
        method = 'PATCH'; // แก้ไขข้อมูลเดิม
    } else {
        url = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${AIRTABLE_TABLE_NAME}`;
        method = 'POST'; // สร้างข้อมูลใหม่
    }

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Authorization': `Bearer ${AIRTABLE_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dataToSave)
        });

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        alert('บันทึกข้อมูลเรียบร้อยแล้ว');
        closePopup();
        fetchEquipmentDataFromAirtable(); // โหลดข้อมูลใหม่ทั้งหมด
    } catch (error) {
        console.error('Error saving data to Airtable:', error);
        alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    }
}

async function addDesk() {
    const nextIndex = getNextDeskIndex();
    const pos = calculatePosition(nextIndex);
    const newAssetId = getAssetIdByIndex(nextIndex); // ใช้ฟังก์ชันที่เพิ่มเข้ามา
    
    // โค้ดส่วนนี้สำคัญมาก:
    const dataToSave = {
        fields: {
            "asset_id": newAssetId, // กำหนดค่า asset_id ให้ถูกต้อง
            "name": 'คอมพิวเตอร์',
            "location": pos.description, // กำหนดค่า location ให้ถูกต้อง
            "status": 'สมบูรณ์'
        }
    };
    
    const url = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${AIRTABLE_TABLE_NAME}`;

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${AIRTABLE_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dataToSave)
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Error details:', errorText);
            throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
        }

        alert(`เพิ่มโต๊ะใหม่เรียบร้อยแล้ว: ${pos.description}`);
        fetchEquipmentDataFromAirtable();
    } catch (error) {
        console.error('Error adding new desk:', error);
        alert('เกิดข้อผิดพลาดในการเพิ่มโต๊ะใหม่');
    }
}

// =============================
// DOM RENDERING
// =============================
function createDeskSetElement(recordId) {
    const ds = document.createElement('div');
    ds.className = 'desk-set';
    
    // ตั้งค่า data-record-id แทน data-index
    ds.setAttribute('data-record-id', recordId);

    const desk = document.createElement('div');
    desk.className = 'desk student-status';

    const computer = document.createElement('div');
    computer.className = 'computer';

    const img = document.createElement('img');
    img.src = 'images/COM.png';
    img.alt = 'คอมพิวเตอร์';

    computer.appendChild(img);
    ds.appendChild(desk);
    ds.appendChild(computer);

    return ds;
}

function renderDesksFromStore() {
    const leftSide = document.getElementById('left-side');
    const rightSide = document.getElementById('right-side');
    
    leftSide.innerHTML = '';
    rightSide.innerHTML = '';
    
    let allRecords = Array.from(equipmentStore.values());
    
    // เรียงลำดับข้อมูลตาม asset_id ก่อนแสดงผล
    allRecords.sort((a, b) => {
        const aId = a.asset_id;
        const bId = b.asset_id;

        // แยกเคสของคอมครู
        if (aId === 'PNU-TEACHER-001') return -1;
        if (bId === 'PNU-TEACHER-001') return 1;

        // สำหรับคอมนักศึกษา
        const aNum = parseInt(aId.replace('PNU-COM-', ''));
        const bNum = parseInt(bId.replace('PNU-COM-', ''));
        return aNum - bNum;
    });

    // สร้าง element และแบ่งฝั่งซ้าย/ขวา
    let leftRow = document.createElement('div');
    leftRow.className = 'row left-row';
    leftSide.appendChild(leftRow);
    
    let rightRow = document.createElement('div');
    rightRow.className = 'row right-row';
    rightSide.appendChild(rightRow);

    allRecords.forEach((data, index) => {
        const ds = createDeskSetElement(data.id);
        const computer = ds.querySelector('.computer');
        applyComputerStatusClass(computer, data.status);
        addDeskEventListener(ds, data.id);

        const isLeftSide = (index % 8) < 4;
        const targetSide = isLeftSide ? leftSide : rightSide;
        let currentRow = isLeftSide ? leftRow : rightRow;
        
        if (currentRow.children.length >= 4) {
            currentRow = document.createElement('div');
            currentRow.className = `row ${isLeftSide ? 'left-row' : 'right-row'}`;
            targetSide.appendChild(currentRow);
            if (isLeftSide) leftRow = currentRow;
            else rightRow = currentRow;
        }
        currentRow.appendChild(ds);
    });
}


function addDeskEventListener(deskSet, recordId) {
    const open = () => {
        const data = equipmentStore.get(recordId);
        showPopup(data, deskSet);
    };

    const img = deskSet.querySelector('.computer img');
    const computer = deskSet.querySelector('.computer');
    const desk = deskSet.querySelector('.desk');

    if (img) img.addEventListener('click', open);
    if (desk) desk.addEventListener('click', open);
    if (computer) computer.addEventListener('click', open);
}

function getNextDeskIndex() {
    let maxIndex = -1;
    document.querySelectorAll('.desk-set').forEach(ds => {
        const indexAttr = parseInt(ds.getAttribute('data-index'));
        if (!isNaN(indexAttr)) maxIndex = Math.max(maxIndex, indexAttr);
    });
    return equipmentStore.size;
}

// =============================
// SEARCH
// =============================
function clearHighlight() {
    highlightedElements.forEach(el => el.classList.remove('search-highlight'));
    highlightedElements = [];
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

    const matchedRecords = [];
    equipmentStore.forEach((data) => {
        const hay = (data.asset_id + ' ' + (data.name || '') + ' ' + (data.status || '') + ' ' + (data.location || '')).toLowerCase();
        if (hay.includes(term)) matchedRecords.push(data);
    });

    if (matchedRecords.length === 0) return;

    matchedRecords.forEach(data => {
        const targetEl = document.querySelector(`[data-record-id="${data.id}"] .computer`);
        if (targetEl) {
            targetEl.classList.add('search-highlight');
            highlightedElements.push(targetEl);
        }
    });

    const input = document.getElementById('search-input');
    dropdownContainer = document.createElement('div');
    dropdownContainer.className = 'search-dropdown';
    
    matchedRecords.forEach(data => {
        const item = document.createElement('div');
        item.className = 'search-item';
        item.textContent = `${data.asset_id} - ${data.name} (${data.status}, ${data.location})`;
        item.addEventListener('click', () => {
            const deskEl = document.querySelector(`[data-record-id="${data.id}"]`);
            showPopup(data, deskEl);
            closeDropdown();
        });
        dropdownContainer.appendChild(item);
    });
    
    input.parentNode.appendChild(dropdownContainer);
    if (highlightedElements.length > 0) highlightedElements[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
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
    const allRecords = Array.from(equipmentStore.values());
    
    allRecords.sort((a,b)=>{
        if(a.asset_id === 'PNU-TEACHER-001') return -1;
        if(b.asset_id === 'PNU-TEACHER-001') return 1;
        const aNum = parseInt(a.asset_id.replace('PNU-COM-', ''), 10);
        const bNum = parseInt(b.asset_id.replace('PNU-COM-', ''), 10);
        return aNum - bNum;
    });

    const rows = allRecords.map(d => [d.asset_id, d.name, d.status, d.last, d.next, d.location]);
    const csvContent = "data:text/csv;charset=utf-8," + "\uFEFF" + [headers, ...rows].map(e=>e.join(",")).join("\n");
    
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
    fetchEquipmentDataFromAirtable();
    document.getElementById('search-input').addEventListener('input', searchAsset);
    document.getElementById('clear-search').addEventListener('click', clearSearch);
    document.getElementById('add-desk').addEventListener('click', addDesk);
    document.getElementById('export-csv').addEventListener('click', exportEquipmentToCSV);
    document.getElementById('popup-close').addEventListener('click', closePopup);
    document.getElementById('edit-btn').addEventListener('click', editInfo);
    document.getElementById('cancel-btn').addEventListener('click', cancelEdit);
    document.getElementById('save-btn').addEventListener('click', saveInfo);
});