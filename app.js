const API_URL = "https://api.ilhammaulana.pentastic.my.id/api";

// Saku penyimpanan (Local Storage) untuk Auth
let authToken = localStorage.getItem("gofutsal_token");
let userData = JSON.parse(localStorage.getItem("gofutsal_user"));

// Konfigurasi bawaan jQuery AJAX untuk mengirimkan header token dan accept json
$.ajaxSetup({
  headers: {
    Accept: "application/json",
  },
  beforeSend: function (xhr) {
    if (authToken) {
      xhr.setRequestHeader("Authorization", "Bearer " + authToken);
    }
  },
});

$(document).ready(function () {
  // 1. Cek status login
  checkAuthStatus();

  // 2. Ambil data lapangan
  loadLapangan();

  // 3. Pasang aksi tombol login
  $("#btn-login").click(function () {
    if (authToken && userData) {
      showUserMenu();
    } else {
      showLoginModal();
    }
  });
});

// ==========================================
// ⚽ FUNGSI AUTENTIKASI (LOGIN & REGISTER)
// ==========================================

function checkAuthStatus() {
  if (authToken && userData) {
    let namaPanggilan = userData.name.split(" ")[0];
    $("#btn-login")
      .html(`<i class="ph-fill ph-user-circle"></i> ${namaPanggilan}`)
      .attr(
        "class",
        "bg-carbon-900 text-white border border-grass-500 px-6 py-2 rounded-md font-bold transition-all uppercase tracking-wide text-sm flex items-center gap-2 shadow-[4px_4px_0px_#22c55e]",
      );
  } else {
    $("#btn-login")
      .html(`<i class="ph-bold ph-sign-in"></i> Masuk`)
      .attr(
        "class",
        "bg-grass-500 hover:bg-grass-600 text-carbon-950 px-6 py-2 rounded-md font-bold transition-all transform hover:-translate-y-0.5 uppercase tracking-wide text-sm flex items-center gap-2 shadow-[4px_4px_0px_rgba(22,163,74,0.5)]",
      );
  }
}

function showLoginModal() {
  Swal.fire({
    title: '<span class="font-display uppercase italic">Masuk Lapangan</span>',
    html: `
            <div class="text-left">
                <input type="email" id="login-email" class="w-full px-4 py-3 mb-3 border border-slate-300 rounded-md focus:border-grass-500 focus:ring-1 focus:ring-grass-500 outline-none" placeholder="Email...">
                <input type="password" id="login-password" class="w-full px-4 py-3 border border-slate-300 rounded-md focus:border-grass-500 focus:ring-1 focus:ring-grass-500 outline-none" placeholder="Password...">
                <p class="mt-4 text-sm text-slate-500 text-center">Tim baru? <a href="#" onclick="Swal.close(); setTimeout(showRegisterModal, 300);" class="text-grass-600 font-bold hover:underline">Daftar Squad!</a></p>
            </div>
        `,
    confirmButtonText: "KICK-OFF ⚽",
    confirmButtonColor: "#22c55e",
    showCancelButton: true,
    cancelButtonText: "Batal",
    preConfirm: () => {
      const email = $("#login-email").val();
      const password = $("#login-password").val();
      if (!email || !password)
        Swal.showValidationMessage(`Email dan password wajib diisi coach!`);
      return { email, password };
    },
  }).then((result) => {
    if (result.isConfirmed) {
      prosesLogin(result.value.email, result.value.password);
    }
  });
}

function showRegisterModal() {
  Swal.fire({
    title:
      '<span class="font-display uppercase italic">Daftar Squad Baru</span>',
    html: `
            <div class="text-left">
                <input type="text" id="reg-name" class="w-full px-4 py-3 mb-3 border border-slate-300 rounded-md focus:border-grass-500 focus:ring-1 focus:ring-grass-500 outline-none" placeholder="Nama Kapten...">
                <input type="email" id="reg-email" class="w-full px-4 py-3 mb-3 border border-slate-300 rounded-md focus:border-grass-500 focus:ring-1 focus:ring-grass-500 outline-none" placeholder="Email aktif...">
                <input type="password" id="reg-password" class="w-full px-4 py-3 border border-slate-300 rounded-md focus:border-grass-500 focus:ring-1 focus:ring-grass-500 outline-none" placeholder="Password (min. 6)...">
                <p class="mt-4 text-sm text-slate-500 text-center">Sudah punya akun? <a href="#" onclick="Swal.close(); setTimeout(showLoginModal, 300);" class="text-grass-600 font-bold hover:underline">Masuk!</a></p>
            </div>
        `,
    confirmButtonText: "DAFTAR SEKARANG",
    confirmButtonColor: "#1f2937", // carbon-800
    showCancelButton: true,
    cancelButtonText: "Batal",
    preConfirm: () => {
      const name = $("#reg-name").val();
      const email = $("#reg-email").val();
      const password = $("#reg-password").val();
      if (!name || !email || !password)
        Swal.showValidationMessage(`Semua data wajib diisi!`);
      return { name, email, password };
    },
  }).then((result) => {
    if (result.isConfirmed) {
      prosesRegister(
        result.value.name,
        result.value.email,
        result.value.password,
      );
    }
  });
}

function prosesLogin(email, password) {
  Swal.fire({
    title: "Pemanasan...",
    allowOutsideClick: false,
    didOpen: () => {
      Swal.showLoading();
    },
  });

  $.ajax({
    url: API_URL + "/login",
    type: "POST",
    data: { email: email, password: password },
    success: function (response) {
      authToken = response.data.token;
      userData = response.data.user;
      localStorage.setItem("gofutsal_token", authToken);
      localStorage.setItem("gofutsal_user", JSON.stringify(userData));

      checkAuthStatus();
      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: response.message,
        confirmButtonColor: "#22c55e",
      });
    },
    error: function (xhr) {
      let msg = xhr.responseJSON
        ? xhr.responseJSON.message
        : "Gagal terhubung ke server.";
      Swal.fire({
        icon: "error",
        title: "Pelanggaran!",
        text: msg,
        confirmButtonColor: "#ef4444",
      });
    },
  });
}

function prosesRegister(name, email, password) {
  Swal.fire({
    title: "Mendaftarkan tim...",
    allowOutsideClick: false,
    didOpen: () => {
      Swal.showLoading();
    },
  });

  $.ajax({
    url: API_URL + "/register",
    type: "POST",
    data: { name: name, email: email, password: password },
    success: function (response) {
      authToken = response.data.token;
      userData = response.data.user;
      localStorage.setItem("gofutsal_token", authToken);
      localStorage.setItem("gofutsal_user", JSON.stringify(userData));

      checkAuthStatus();
      Swal.fire({
        icon: "success",
        title: "Squad Siap!",
        text: response.message,
        confirmButtonColor: "#22c55e",
      });
    },
    error: function (xhr) {
      let msg = xhr.responseJSON
        ? xhr.responseJSON.message
        : "Gagal mendaftar.";
      Swal.fire({
        icon: "error",
        title: "Pelanggaran!",
        text: msg,
        confirmButtonColor: "#ef4444",
      });
    },
  });
}

function showUserMenu() {
  let adminBtn =
    userData.role === "admin"
      ? `<button onclick="window.location.href='admin.html'" class="w-full mt-3 bg-carbon-900 text-white font-bold py-3 rounded-md uppercase tracking-wider shadow-[4px_4px_0px_#4ade80] hover:translate-y-0.5 transition-transform"><i class="ph-bold ph-shield-star"></i> Ruang Wasit (Admin)</button>`
      : "";

  Swal.fire({
    title: `<span class="font-display uppercase italic text-2xl">Loker Pemain</span>`,
    html: `
            <div class="text-center mb-6">
                <div class="w-16 h-16 bg-grass-100 rounded-full flex items-center justify-center mx-auto mb-2 border-2 border-grass-500">
                    <i class="ph-fill ph-user text-3xl text-grass-600"></i>
                </div>
                <h3 class="font-bold text-lg">${userData.name}</h3>
                <p class="text-sm text-slate-500">${userData.email}</p>
            </div>
            ${adminBtn}
            <button onclick="lihatRiwayatBooking()" class="w-full mt-3 bg-white border-2 border-carbon-900 text-carbon-900 font-bold py-3 rounded-md uppercase tracking-wider hover:bg-slate-50 transition-colors"><i class="ph-bold ph-ticket"></i> Riwayat Booking</button>
            <button onclick="prosesLogout()" class="w-full mt-3 bg-red-50 text-red-600 font-bold py-3 rounded-md uppercase tracking-wider hover:bg-red-100 transition-colors"><i class="ph-bold ph-sign-out"></i> Keluar Lapangan</button>
        `,
    showConfirmButton: false,
    showCloseButton: true,
  });
}

function prosesLogout() {
  Swal.fire({
    title: "Keluar...",
    allowOutsideClick: false,
    didOpen: () => {
      Swal.showLoading();
    },
  });

  $.ajax({
    url: API_URL + "/logout",
    type: "POST",
    success: function () {
      localStorage.clear();
      authToken = null;
      userData = null;
      checkAuthStatus();
      Swal.fire({
        icon: "success",
        title: "Full Time!",
        text: "Sampai jumpa di pertandingan selanjutnya.",
        confirmButtonColor: "#22c55e",
      });
    },
    error: function () {
      localStorage.clear();
      location.reload();
    },
  });
}

// ==========================================
// 🏆 FUNGSI LAPANGAN & BOOKING
// ==========================================

function loadLapangan() {
  const container = $("#lapangan-container");
  container.html(
    `<div class="col-span-full py-16 text-center text-slate-400"><i class="ph-bold ph-soccer-ball animate-spin text-5xl mb-4 text-grass-500"></i><p class="font-bold text-lg uppercase tracking-wide">Mencari Lapangan Kosong...</p></div>`,
  );

  $.ajax({
    url: API_URL + "/lapangans",
    type: "GET",
    success: function (response) {
      const lapangans = response.data;
      let html = "";

      if (lapangans.length === 0) {
        container.html(
          `<div class="col-span-full py-12 text-center text-slate-500"><i class="ph-fill ph-warning-circle text-5xl mb-2"></i><p class="font-bold">Belum ada lapangan yang terdaftar.</p></div>`,
        );
        return;
      }

      $.each(lapangans, function (index, lapangan) {
        let hargaRp = new Intl.NumberFormat("id-ID", {
          style: "currency",
          currency: "IDR",
          maximumFractionDigits: 0,
        }).format(lapangan.harga_per_jam);
        let imageUrl = lapangan.foto_url ? lapangan.foto_url : null;

        // Menentukan background: pakai gambar atau placeholder pattern hijau
        let bgStyle = imageUrl
          ? `background-image: url('${imageUrl}'); background-size: cover; background-position: center;`
          : `background-image: linear-gradient(#22c55e 1px, transparent 1px), linear-gradient(90deg, #22c55e 1px, transparent 1px); background-size: 20px 20px; opacity: 0.8;`;

        html += `
                    <div class="bg-white border-2 border-slate-100 rounded-xl overflow-hidden hover:border-grass-400 transition-colors group shadow-sm hover:shadow-lg flex flex-col h-full">
                        <div class="h-48 bg-carbon-900 relative overflow-hidden shrink-0 flex items-center justify-center">
                            <!-- Background Dinamis -->
                            <div class="absolute inset-0" style="${bgStyle}"></div>
                            
                            <!-- Overlay Gradient -->
                            <div class="absolute inset-0 bg-gradient-to-t from-carbon-900/80 to-transparent"></div>
                            
                            ${!imageUrl ? `<i class="ph-fill ph-strategy text-6xl text-grass-500/50 relative z-10 group-hover:scale-110 transition-transform duration-500"></i>` : ""}
                            
                            <div class="absolute top-4 right-4 bg-white text-carbon-900 px-3 py-1 font-bold rounded-md shadow-sm text-sm z-10">
                                ${hargaRp} <span class="text-xs text-slate-500 font-normal">/ Jam</span>
                            </div>
                        </div>
                        <div class="p-5 flex flex-col flex-grow">
                            <h3 class="font-display text-2xl font-bold uppercase italic text-carbon-900 mb-2">${lapangan.nama_lapangan}</h3>
                            <p class="text-slate-500 text-sm mb-4 line-clamp-2 flex-grow">${lapangan.deskripsi}</p>
                            
                            <button onclick="bookingLapangan(${lapangan.id}, '${lapangan.nama_lapangan}')" class="w-full mt-auto bg-grass-100 hover:bg-grass-500 text-grass-700 hover:text-white font-bold py-3 rounded-md transition-colors uppercase tracking-wider flex items-center justify-center gap-2">
                                <i class="ph-bold ph-calendar-plus"></i> Booking Jadwal
                            </button>
                        </div>
                    </div>
                `;
      });

      container.html(html);
    },
    error: function (xhr) {
      container.html(
        `<div class="col-span-full py-12 text-center text-red-500"><i class="ph-fill ph-x-circle text-5xl mb-2"></i><p class="font-bold">Gagal memuat lapangan.</p></div>`,
      );
    },
  });
}

function bookingLapangan(id, nama) {
  if (!authToken || !userData) {
    Swal.fire({
      title: "Pelanggaran!",
      text: "Kamu harus login dulu sebelum booking lapangan.",
      icon: "warning",
      confirmButtonColor: "#22c55e",
      confirmButtonText: "Masuk Sekarang",
    }).then((res) => {
      if (res.isConfirmed) showLoginModal();
    });
    return;
  }

  Swal.fire({
    title: `<span class="font-display uppercase italic">Booking ${nama}</span>`,
    html: `
            <div class="text-left font-sans">
                <div class="mb-3">
                    <label class="block text-sm font-bold text-slate-500 mb-1">Tanggal Main</label>
                    <input type="date" id="book-tanggal" class="w-full px-4 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-grass-500">
                </div>
                <div class="mb-3">
                    <label class="block text-sm font-bold text-slate-500 mb-1">Jam Mulai</label>
                    <input type="time" id="book-mulai" class="w-full px-4 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-grass-500">
                </div>
                <div class="mb-4">
                    <label class="block text-sm font-bold text-slate-500 mb-1">Berapa Jam?</label>
                    <select id="book-durasi" class="w-full px-4 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-grass-500">
                        <option value="1">1 Jam</option>
                        <option value="2">2 Jam</option>
                        <option value="3">3 Jam</option>
                        <option value="4">4 Jam</option>
                    </select>
                </div>
            </div>
        `,
    confirmButtonText: "AJUKAN BOOKING",
    confirmButtonColor: "#111827",
    showCancelButton: true,
    cancelButtonText: "Batal",
    preConfirm: () => {
      const tanggal = $("#book-tanggal").val();
      const jamMulai = $("#book-mulai").val();
      const durasi = $("#book-durasi").val();

      if (!tanggal || !jamMulai)
        Swal.showValidationMessage(`Lengkapi jadwalnya coach!`);

      // Hitung jam selesai
      let [h, m] = jamMulai.split(":");
      let jamSelesai = `${String(parseInt(h) + parseInt(durasi)).padStart(2, "0")}:${m}`;

      return {
        lapangan_id: id,
        tanggal_main: tanggal,
        jam_mulai: jamMulai,
        jam_selesai: jamSelesai,
      };
    },
  }).then((result) => {
    if (result.isConfirmed) {
      prosesKirimBooking(result.value);
    }
  });
}

function prosesKirimBooking(dataBooking) {
  Swal.fire({
    title: "Mengecek Jadwal...",
    allowOutsideClick: false,
    didOpen: () => {
      Swal.showLoading();
    },
  });

  $.ajax({
    url: API_URL + "/bookings",
    type: "POST",
    data: dataBooking,
    success: function (response) {
      Swal.fire({
        icon: "success",
        title: "Goal!",
        text: response.message,
        confirmButtonColor: "#22c55e",
        confirmButtonText: "Cek Riwayat",
      }).then((res) => {
        if (res.isConfirmed) lihatRiwayatBooking();
      });
    },
    error: function (xhr) {
      let msg = xhr.responseJSON
        ? xhr.responseJSON.message
        : "Gagal melakukan booking.";
      Swal.fire({
        icon: "error",
        title: "Gagal Booking!",
        text: msg,
        confirmButtonColor: "#ef4444",
      });
    },
  });
}

function lihatRiwayatBooking() {
  // Tampilkan loading saat proses fetching data
  Swal.fire({
    title: "Mengecek Loker...",
    allowOutsideClick: false,
    didOpen: () => {
      Swal.showLoading();
    },
  });

  $.ajax({
    url: API_URL + "/bookings",
    type: "GET",
    success: function (response) {
      let bookings = response.data;

      // Buat struktur tabel HTML
      let html = `
                <div class="overflow-x-auto text-left mt-4 font-sans border border-slate-200 rounded-lg">
                    <table class="w-full border-collapse">
                        <thead>
                            <tr class="bg-carbon-900 text-white text-xs uppercase tracking-wider">
                                <th class="p-3 font-bold">Lapangan</th>
                                <th class="p-3 font-bold">Jadwal Main</th>
                                <th class="p-3 font-bold">Total Harga</th>
                                <th class="p-3 font-bold text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody class="text-sm divide-y divide-slate-100">
            `;

      // Jika riwayat kosong
      if (bookings.length === 0) {
        html += `<tr><td colspan="4" class="p-8 text-center text-slate-500 font-medium"><i class="ph-bold ph-ticket text-4xl mb-2 block"></i>Belum ada tiket pertandingan nih coach! ⚽</td></tr>`;
      } else {
        // Looping data riwayat booking
        $.each(bookings, function (index, b) {
          let totalRp = new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0,
          }).format(b.total_harga);

          // Format badge status
          let statusBadge = "";
          if (b.status === "pending")
            statusBadge = `<span class="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-bold uppercase whitespace-nowrap"><i class="ph-bold ph-clock"></i> Menunggu</span>`;
          else if (b.status === "confirmed")
            statusBadge = `<span class="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold uppercase whitespace-nowrap"><i class="ph-bold ph-check"></i> Disetujui</span>`;
          else
            statusBadge = `<span class="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold uppercase whitespace-nowrap"><i class="ph-bold ph-x"></i> Batal</span>`;

          html += `
                        <tr class="hover:bg-slate-50 transition-colors">
                            <td class="p-3 font-bold text-carbon-900 whitespace-nowrap">${b.lapangan.nama_lapangan}</td>
                            <td class="p-3 whitespace-nowrap">
                                <span class="font-bold text-carbon-800 block">${b.tanggal_main}</span>
                                <span class="text-xs text-slate-500">${b.jam_mulai} - ${b.jam_selesai} WIB</span>
                            </td>
                            <td class="p-3 font-bold text-grass-600 whitespace-nowrap">${totalRp}</td>
                            <td class="p-3 text-center">${statusBadge}</td>
                        </tr>
                    `;
        });
      }

      html += `</tbody></table></div>`;

      // Tampilkan Modal berisi tabel riwayat
      Swal.fire({
        title:
          '<span class="font-display uppercase italic text-2xl text-carbon-900">🎟️ Riwayat Booking</span>',
        html: html,
        width: "800px", // Diperlebar agar tabel muat
        showCloseButton: true,
        showConfirmButton: false, // Hilangkan tombol OK agar fokus ke tabel
      });
    },
    error: function (xhr) {
      Swal.fire({
        icon: "error",
        title: "Pelanggaran!",
        text: "Gagal mengambil data riwayat tiket Anda.",
        confirmButtonColor: "#ef4444",
      });
    },
  });
}
