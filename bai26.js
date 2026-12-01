// ===== Cấu hình 3 Level =====
// chuKy: sau bao nhiêu ms thì mục tiêu tự đổi vị trí (càng nhỏ càng nhanh)
// diemMax: điểm tối đa của level. Đạt HƠN 2/3 diemMax thì chuyển level.
var LEVELS = [
  { ten: "chậm",       chuKy: 1400, diemMax: 15 },
  { ten: "trung bình", chuKy: 900,  diemMax: 21 },
  { ten: "nhanh",      chuKy: 550,  diemMax: 30 }
];
var KICH_THUOC = 40;            // đường kính mục tiêu (px), khớp với CSS
var KHOA_LUU = "bai26_top5";   // khóa lưu trong localStorage
var SO_NGUOI_TOT_NHAT = 5;

// ===== Phần tử trên trang =====
var arena = document.getElementById("arena");
var target = document.getElementById("target");
var scoreEl = document.getElementById("score");
var timeEl = document.getElementById("time");
var levelEl = document.getElementById("levelHienTai");
var tenLevelEl = document.getElementById("tenLevel");
var diemLevelEl = document.getElementById("diemLevel");
var diemMaxEl = document.getElementById("diemMax");
var thongBaoLevel = document.getElementById("thongBaoLevel");
var ketqua = document.getElementById("ketqua");
var finalScoreEl = document.getElementById("finalScore");
var finalLevelEl = document.getElementById("finalLevel");
var ghiChuXepHang = document.getElementById("ghiChuXepHang");
var tenNguoiChoi = document.getElementById("tenNguoiChoi");
var chonThoiGian = document.getElementById("chonThoiGian");
var btnStart = document.getElementById("btnStart");
var btnDoiMau = document.getElementById("btnDoiMau");
var btnNguoiChoi = document.getElementById("btnNguoiChoi");
var thongTinNguoiChoi = document.getElementById("thongTinNguoiChoi");
var noiDungBang = document.getElementById("noiDungBang");
var btnXoaBang = document.getElementById("btnXoaBang");

// ===== Trạng thái trò chơi =====
var score = 0;            // tổng điểm
var diemLevel = 0;        // điểm trong level hiện tại
var chiSoLevel = 0;       // 0, 1, 2 tương ứng Level 1, 2, 3
var timeLeft = parseInt(chonThoiGian.value, 10);
var tongThoiGian = timeLeft;
var dangChoi = false;
var timerDemNguoc = null;
var timerDoiViTri = null;
var timerThongBao = null;

// ===== Hiển thị =====
function capNhatHienThi() {
  var lv = LEVELS[chiSoLevel];
  levelEl.textContent = chiSoLevel + 1;
  tenLevelEl.textContent = lv.ten;
  scoreEl.textContent = score;
  diemLevelEl.textContent = diemLevel;
  diemMaxEl.textContent = lv.diemMax;
}

function hienThongBaoLevel(noiDung) {
  thongBaoLevel.textContent = noiDung;
  thongBaoLevel.classList.add("hien");
  clearTimeout(timerThongBao);
  timerThongBao = setTimeout(function () {
    thongBaoLevel.classList.remove("hien");
  }, 1200);
}

// ===== Mục tiêu =====
// Đặt mục tiêu ở tọa độ top/left ngẫu nhiên, luôn nằm gọn trong #arena
function datViTriNgauNhien() {
  var maxLeft = arena.clientWidth - KICH_THUOC;
  var maxTop = arena.clientHeight - KICH_THUOC;
  target.style.left = Math.floor(Math.random() * (maxLeft + 1)) + "px";
  target.style.top = Math.floor(Math.random() * (maxTop + 1)) + "px";
}

// Đổi vị trí và khởi động lại bộ đếm theo tốc độ của level hiện tại
function doiViTri() {
  datViTriNgauNhien();
  clearInterval(timerDoiViTri);
  timerDoiViTri = setInterval(datViTriNgauNhien, LEVELS[chiSoLevel].chuKy);
}

// ===== Điều khiển trò chơi =====
chonThoiGian.addEventListener("change", function () {
  if (!dangChoi) {
    timeEl.textContent = chonThoiGian.value;
  }
});

function batDau() {
  score = 0;
  diemLevel = 0;
  chiSoLevel = 0;
  tongThoiGian = parseInt(chonThoiGian.value, 10); // thời gian chạy ngược do người chơi chọn
  timeLeft = tongThoiGian;
  dangChoi = true;

  timeEl.textContent = timeLeft;
  capNhatHienThi();
  ketqua.style.display = "none";
  thongBaoLevel.classList.remove("hien");

  btnStart.disabled = true;
  chonThoiGian.disabled = true;
  tenNguoiChoi.disabled = true;
  btnDoiMau.disabled = false;

  target.style.display = "block";
  doiViTri();

  timerDemNguoc = setInterval(function () {
    timeLeft--;
    timeEl.textContent = timeLeft;
    if (timeLeft <= 0) {
      ketThuc();
    }
  }, 1000);
}

// Click trúng mục tiêu: +1 điểm, đổi vị trí ngay, kiểm tra lên level
target.addEventListener("click", function () {
  if (!dangChoi) return;
  score++;
  diemLevel++;

  var lv = LEVELS[chiSoLevel];
  var conLevelSau = chiSoLevel < LEVELS.length - 1;
  // Chuyển level khi đạt hơn 2/3 số điểm max của level
  if (conLevelSau && diemLevel > lv.diemMax * 2 / 3) {
    chiSoLevel++;
    diemLevel = 0;
    hienThongBaoLevel("Level " + (chiSoLevel + 1) + " - tốc độ " + LEVELS[chiSoLevel].ten);
  }

  capNhatHienThi();
  doiViTri();
});

// Hết giờ: dừng bộ đếm, khóa thao tác, hiện tổng điểm, lưu bảng xếp hạng
function ketThuc() {
  dangChoi = false;
  clearInterval(timerDemNguoc);
  clearInterval(timerDoiViTri);
  target.style.display = "none";
  thongBaoLevel.classList.remove("hien");

  finalScoreEl.textContent = score;
  finalLevelEl.textContent = chiSoLevel + 1;
  ketqua.style.display = "flex";

  var tenChoi = tenNguoiChoi.value.trim() || "Ẩn danh";
  var idMoi = themKetQua(tenChoi, score, chiSoLevel + 1, tongThoiGian);
  ghiChuXepHang.textContent = idMoi
    ? "Chúc mừng! Bạn lọt vào top " + SO_NGUOI_TOT_NHAT + " người chơi tốt nhất."
    : "";
  hienBangXepHang(idMoi);

  btnDoiMau.disabled = true;      // khóa nút đổi màu khi đã hết giờ
  chonThoiGian.disabled = false;  // cho chọn lại thời gian / tên để chơi tiếp
  tenNguoiChoi.disabled = false;
  btnStart.disabled = false;
  btnStart.textContent = "Chơi lại";
}

// ===== Đổi màu nền ngẫu nhiên (dùng màu tối để mục tiêu luôn dễ nhìn) =====
function doiMauNen() {
  var h = Math.floor(Math.random() * 360);
  var s = 45 + Math.floor(Math.random() * 30);  // 45% - 74%
  var l = 18 + Math.floor(Math.random() * 20);  // 18% - 37%
  arena.style.background = "hsl(" + h + ", " + s + "%, " + l + "%)";
}

// ===== Nút Người chơi: hiện / ẩn mã sinh viên =====
function hienNguoiChoi() {
  thongTinNguoiChoi.hidden = !thongTinNguoiChoi.hidden;
}

// ===== Lưu 5 người chơi tốt nhất (localStorage) =====
function docBang() {
  try {
    var du = JSON.parse(localStorage.getItem(KHOA_LUU));
    return Array.isArray(du) ? du : [];
  } catch (e) {
    return [];
  }
}

function luuBang(ds) {
  try {
    localStorage.setItem(KHOA_LUU, JSON.stringify(ds));
  } catch (e) {
    // Trình duyệt chặn lưu trữ: bỏ qua, trò chơi vẫn chạy bình thường
  }
}

// Thêm kết quả, giữ lại 5 người cao điểm nhất.
// Trả về id của kết quả nếu nó nằm trong top 5, ngược lại trả về null.
function themKetQua(ten, diem, level, thoiGian) {
  if (diem <= 0) return null;
  var id = Date.now();
  var ds = docBang();
  ds.push({
    id: id,
    ten: ten,
    diem: diem,
    level: level,
    thoiGian: thoiGian,
    ngay: new Date().toLocaleDateString("vi-VN")
  });
  // Điểm cao xếp trước; bằng điểm thì người chơi trước xếp trước
  ds.sort(function (a, b) {
    return b.diem - a.diem || a.id - b.id;
  });
  ds = ds.slice(0, SO_NGUOI_TOT_NHAT);
  luuBang(ds);
  for (var i = 0; i < ds.length; i++) {
    if (ds[i].id === id) return id;
  }
  return null;
}

function taoO(noiDung, tenLop) {
  var td = document.createElement("td");
  td.textContent = noiDung; // dùng textContent để tên người chơi không chèn được mã HTML
  if (tenLop) td.className = tenLop;
  return td;
}

function hienBangXepHang(idNoiBat) {
  var ds = docBang();
  noiDungBang.innerHTML = "";

  if (ds.length === 0) {
    var trRong = document.createElement("tr");
    var tdRong = taoO("Chưa có người chơi nào. Hãy là người đầu tiên!", "trong");
    tdRong.colSpan = 6;
    trRong.appendChild(tdRong);
    noiDungBang.appendChild(trRong);
    return;
  }

  ds.forEach(function (nc, i) {
    var tr = document.createElement("tr");
    if (idNoiBat && nc.id === idNoiBat) tr.className = "moi";
    tr.appendChild(taoO(i + 1));
    tr.appendChild(taoO(nc.ten));
    tr.appendChild(taoO(nc.diem));
    tr.appendChild(taoO(nc.level));
    tr.appendChild(taoO(nc.thoiGian + " giây"));
    tr.appendChild(taoO(nc.ngay));
    noiDungBang.appendChild(tr);
  });
}

function xoaBang() {
  if (confirm("Xóa toàn bộ bảng 5 người chơi tốt nhất?")) {
    luuBang([]);
    hienBangXepHang();
  }
}

// ===== Gắn sự kiện và khởi tạo =====
btnStart.addEventListener("click", batDau);
btnDoiMau.addEventListener("click", doiMauNen);
btnNguoiChoi.addEventListener("click", hienNguoiChoi);
btnXoaBang.addEventListener("click", xoaBang);

capNhatHienThi();
hienBangXepHang();