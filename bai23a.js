// ===== Cấu hình =====
var CHU_KY_DOI_VI_TRI = 1000; // mục tiêu tự đổi vị trí sau mỗi 1 giây (ms)
var KICH_THUOC = 40;          // đường kính mục tiêu (px), khớp với CSS

// ===== Phần tử trên trang =====
var arena = document.getElementById("arena");
var target = document.getElementById("target");
var scoreEl = document.getElementById("score");
var timeEl = document.getElementById("time");
var ketqua = document.getElementById("ketqua");
var finalScoreEl = document.getElementById("finalScore");
var chonThoiGian = document.getElementById("chonThoiGian");
var btnStart = document.getElementById("btnStart");
var btnDoiMau = document.getElementById("btnDoiMau");
var btnNguoiChoi = document.getElementById("btnNguoiChoi");
var thongTinNguoiChoi = document.getElementById("thongTinNguoiChoi");

// ===== Trạng thái trò chơi =====
var score = 0;
var timeLeft = parseInt(chonThoiGian.value, 10);
var dangChoi = false;
var timerDemNguoc = null;
var timerDoiViTri = null;

// Đặt mục tiêu ở tọa độ top/left ngẫu nhiên, luôn nằm gọn trong #arena
function datViTriNgauNhien() {
  var maxLeft = arena.clientWidth - KICH_THUOC;
  var maxTop = arena.clientHeight - KICH_THUOC;
  target.style.left = Math.floor(Math.random() * (maxLeft + 1)) + "px";
  target.style.top = Math.floor(Math.random() * (maxTop + 1)) + "px";
}

// Đổi vị trí và khởi động lại bộ đếm 1 giây
function doiViTri() {
  datViTriNgauNhien();
  clearInterval(timerDoiViTri);
  timerDoiViTri = setInterval(datViTriNgauNhien, CHU_KY_DOI_VI_TRI);
}

// Chọn thời gian chơi: cập nhật đồng hồ hiển thị (chỉ khi chưa chơi)
chonThoiGian.addEventListener("change", function () {
  if (!dangChoi) {
    timeEl.textContent = chonThoiGian.value;
  }
});

// Bấm "Bắt đầu trò chơi"
function batDau() {
  score = 0;
  timeLeft = parseInt(chonThoiGian.value, 10); // thời gian chạy ngược do người chơi chọn
  dangChoi = true;
  scoreEl.textContent = score;
  timeEl.textContent = timeLeft;
  ketqua.style.display = "none";

  btnStart.disabled = true;
  chonThoiGian.disabled = true;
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

// Click trúng mục tiêu: +1 điểm, đổi vị trí ngay lập tức
target.addEventListener("click", function () {
  if (!dangChoi) return;
  score++;
  scoreEl.textContent = score;
  doiViTri();
});

// Hết giờ: dừng mọi bộ đếm, khóa thao tác, hiện tổng điểm
function ketThuc() {
  dangChoi = false;
  clearInterval(timerDemNguoc);
  clearInterval(timerDoiViTri);
  target.style.display = "none";
  finalScoreEl.textContent = score;
  ketqua.style.display = "flex";

  btnDoiMau.disabled = true;     // khóa nút đổi màu khi đã hết giờ
  chonThoiGian.disabled = false; // cho chọn lại thời gian để chơi tiếp
  btnStart.disabled = false;
  btnStart.textContent = "Chơi lại";
}

// Yêu cầu 1: đổi màu nền trò chơi ngẫu nhiên
// Dùng màu tối (độ sáng thấp) để mục tiêu và chữ luôn dễ nhìn
function doiMauNen() {
  var h = Math.floor(Math.random() * 360);
  var s = 45 + Math.floor(Math.random() * 30);  // 45% - 74%
  var l = 18 + Math.floor(Math.random() * 20);  // 18% - 37%
  arena.style.background = "hsl(" + h + ", " + s + "%, " + l + "%)";
}

// Yêu cầu 2: bấm "Người chơi" để hiện / ẩn mã sinh viên
function hienNguoiChoi() {
  thongTinNguoiChoi.hidden = !thongTinNguoiChoi.hidden;
}

btnStart.addEventListener("click", batDau);
btnDoiMau.addEventListener("click", doiMauNen);
btnNguoiChoi.addEventListener("click", hienNguoiChoi);