<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <title>การจัดการครุภัณฑ์</title>
  <link rel="stylesheet" href="css/manage.css">
</head>
<body>
  <!-- Navbar -->
  <nav class="navbar">
    <div class="logo">
      <img src="images/pnulogo.png" alt="PNU">
    </div>
    <ul class="nav-links">
      <li><a href="index.php">หน้าหลัก</a></li>
      <li><a href="manage.php" class="active">การจัดการครุภัณฑ์</a></li>
    </ul>
  </nav>

  <!-- Room Layout -->
  <div class="room">
    <div class="controls">
      <div class="controls-left">
        <!-- เดิม id="add-btn" → แก้เป็น id="add-desk" -->
        <button class="add-btn btn-success" id="add-desk">
          <span>➕</span> ADD
        </button>
        <!-- เดิม id="excel-btn" → แก้เป็น id="export-csv" -->
        <a href="#" id="export-csv" class="excel-btn">
          <span>📄</span> Excel
        </a>
      </div>
      <div class="controls-right">
        <div class="search-container">
          <input type="text" id="search-input" class="search-input" placeholder="ค้นหาเลขครุภัณฑ์..." />
          <button class="search-btn" id="search-btn" title="ค้นหา">
            <span>🔍</span>
          </button>
          <!-- เดิม id="clear-btn" → แก้เป็น id="clear-search" -->
          <button class="clear-search-btn" id="clear-search" title="เคลียร์การค้นหา">
            <span>❌</span>
          </button>
        </div>
      </div>
    </div>

    <!-- ครู -->
    <div class="teacher-desk">
      <div class="desk teacher-status" data-status="สมบูรณ์"></div>
      <div class="computer status-complete" data-index="-1" data-asset="PNU-TEACHER-001">
        <img src="images/COM.png" alt="คอมครู">
      </div>
    </div>

    <!-- คอมนักศึกษา -->
    <div class="student-area">
      <!-- ฝั่งซ้าย -->
      <div class="side" id="left-side">
        <?php for ($r = 0; $r < 4; $r++): ?>
          <div class="row">
            <?php for ($c = 0; $c < 4; $c++): ?>
              <?php
                $index = $r * 8 + $c;
                $statuses = ['สมบูรณ์', 'ซ่อมแซม', 'สูญหาย'];
                $status = $statuses[$index % 3];
                $statusClass = $status === 'สมบูรณ์' ? 'status-complete' : ($status === 'ซ่อมแซม' ? 'status-repair' : 'status-missing');
              ?>
              <div class="desk-set" data-index="<?php echo $index; ?>">
                <div class="desk student-status" data-status="<?php echo $status; ?>"></div>
                <div class="computer <?php echo $statusClass; ?>">
                  <img src="images/COM.png" alt="คอมพิวเตอร์">
                </div>
              </div>
            <?php endfor; ?>
          </div>
        <?php endfor; ?>
      </div>

      <!-- ฝั่งขวา -->
      <div class="side" id="right-side">
        <?php for ($r = 0; $r < 4; $r++): ?>
          <div class="row">
            <?php for ($c = 0; $c < 4; $c++): ?>
              <?php
                $index = $r * 8 + $c + 4;
                $statuses = ['สมบูรณ์', 'ซ่อมแซม', 'สูญหาย'];
                $status = $statuses[$index % 3];
                $statusClass = $status === 'สมบูรณ์' ? 'status-complete' : ($status === 'ซ่อมแซม' ? 'status-repair' : 'status-missing');
              ?>
              <div class="desk-set" data-index="<?php echo $index; ?>">
                <div class="desk student-status" data-status="<?php echo $status; ?>"></div>
                <div class="computer <?php echo $statusClass; ?>">
                  <img src="images/COM.png" alt="คอมพิวเตอร์">
                </div>
              </div>
            <?php endfor; ?>
          </div>
        <?php endfor; ?>
      </div>
    </div>
  </div>

  <!-- Popup Overlay -->
  <div class="popup-overlay" id="popup">
    <div class="popup">
      <!-- เดิม id="close-popup" → แก้เป็น id="popup-close" -->
      <span class="close-popup" id="popup-close">×</span>
      <h3>ข้อมูลครุภัณฑ์</h3>

      <div id="view-mode">
        <p><strong>เลขครุภัณฑ์:</strong> <span id="asset-id">-</span></p>
        <p><strong>ชื่ออุปกรณ์:</strong> <span id="device-name">-</span></p>
        <p><strong>ตําแหน่ง:</strong> <span id="location">-</span></p>
        <p><strong>สถานะ:</strong> <span id="status" class="status black">-</span></p>
        <p><strong>ตรวจล่าสุด:</strong> <span id="last-check">-</span></p>
        <p><strong>ตรวจครั้งถัดไป:</strong> <span id="next-check">-</span></p>
        <button id="edit-btn">แก้ไข</button>
      </div>

      <div id="edit-mode" style="display: none;">
        <p><strong>เลขครุภัณฑ์:</strong> <input type="text" id="edit-asset-id"></p>
        <p><strong>ชื่ออุปกรณ์:</strong> <input type="text" id="edit-device-name"></p>
        <p><strong>ตําแหน่ง:</strong> <input type="text" id="edit-location"></p>
        <p><strong>สถานะ:</strong>
          <select id="edit-status">
            <option value="สมบูรณ์">สมบูรณ์</option>
            <option value="ซ่อมแซม">ซ่อมแซม</option>
            <option value="สูญหาย">สูญหาย</option>
          </select>
        </p>
        <p><strong>ตรวจล่าสุด:</strong> <input type="date" id="edit-last-check"></p>
        <p><strong>ตรวจครั้งถัดไป:</strong> <input type="date" id="edit-next-check"></p>
        <button id="save-btn">บันทึก</button>
        <button id="cancel-btn">ยกเลิก</button>
      </div>
    </div>
  </div>

  <footer>
    <p>@pnu.cm &nbsp;&nbsp;&nbsp; @cpe</p>
  </footer>

  <script src="js/manage.js"></script>
</body>
</html>
