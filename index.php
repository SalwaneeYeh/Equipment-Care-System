<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <title>หน้าหลัก - ระบบดูแลครุภัณฑ์</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <nav class="navbar">
    <div class="logo">
      <img src="images/pnulogo.png" alt="PNU Logo" height="40">
    </div>
    <ul class="nav-links">
      <li><a href="index.php" class="active">หน้าหลัก</a></li>
      <li><a href="manage.php">การจัดการครุภัณฑ์</a></li>
    </ul>
  </nav>

  <div class="container">
    <h1>ระบบดูแลครุภัณฑ์</h1>

    <div class="slider">
      <button class="prev">&#10094;</button>

      <div class="slides-wrapper">
        <div class="slides">
          <div class="slide"><img src="images/1.jpg" alt=""></div>
          <div class="slide"><img src="images/2.png" alt=""></div>
          <div class="slide"><img src="images/3.png" alt=""></div>
          <div class="slide"><img src="images/4.jpg" alt=""></div>
          <div class="slide"><img src="images/5.jpg" alt=""></div>
        </div>
      </div>

      <button class="next">&#10095;</button>
    </div>

    <div class="dots" id="dots"></div>
  </div>

  <footer>
    <p>@pnu.cm &nbsp;&nbsp;&nbsp; @cpe</p>
  </footer>

  <script src="js/script.js"></script>
</body>
</html>
