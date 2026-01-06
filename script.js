// GANTI URL INI DENGAN URL APPS SCRIPT KAMU
const API_URL = 'https://script.google.com/macros/s/AKfycbybcgjgee2_xeJMFxoNepRWX3Xe3_BYYizQLDtX0vA9x4qznFpdqcPl_o8f4kp7U900vg/exec'; 

// Cek apakah user sudah login (Kecuali di halaman login/register)
const user = JSON.parse(localStorage.getItem('user_alumni'));
const pageId = $('body').attr('id');

if (!user && pageId !== undefined) {
    // Jika tidak ada user dan bukan di halaman login, tendang ke login
    window.location.href = 'login.html';
}

$(document).ready(function() {
    
    // Tampilkan nama user di dashboard
    if(user) $('#user-name').text(user.nama);

    // --- LOGIKA HALAMAN LOGIN ---
    $('#form-login').submit(function(e) {
        e.preventDefault();
        const btn = $(this).find('button');
        btn.text('Loading...').prop('disabled', true);

        $.post(API_URL, $(this).serialize() + "&action=login", function(res) {
            if(res.status === 'success') {
                localStorage.setItem('user_alumni', JSON.stringify(res.user));
                window.location.href = 'index.html';
            } else {
                alert(res.message);
                btn.text('Masuk').prop('disabled', false);
            }
        });
    });

    // --- LOGIKA HALAMAN REGISTER ---
    $('#form-register').submit(function(e) {
        e.preventDefault();
        const btn = $(this).find('button');
        btn.text('Mendaftar...').prop('disabled', true);

        $.post(API_URL, $(this).serialize() + "&action=register", function(res) {
            alert(res.message);
            if(res.status === 'success') window.location.href = 'login.html';
            else btn.text('Daftar').prop('disabled', false);
        });
    });

    // --- LOGIKA HALAMAN FORUM ---
    if (pageId === 'page-forum') {
        loadForum();

        $('#form-thread').submit(function(e) {
            e.preventDefault();
            let data = $(this).serialize() + "&action=post_thread&email=" + user.email;
            
            $.post(API_URL, data, function(res) {
                alert("Topik berhasil diposting!");
                $('#modalThread').modal('hide');
                loadForum(); // Reload data
            });
        });
    }

    // --- LOGIKA HALAMAN ALUMNI ---
    if (pageId === 'page-alumni') {
        $.getJSON(API_URL + '?action=get_alumni', function(res) {
            let html = '';
            res.data.forEach(alumni => {
                html += `
                <div class="col-md-4 mb-3 item-alumni">
                    <div class="card p-3 text-center h-100">
                        <img src="https://ui-avatars.com/api/?name=${alumni.nama}&background=random" class="rounded-circle mx-auto mb-2" width="60">
                        <h5>${alumni.nama}</h5>
                        <p class="text-muted small">${alumni.pekerjaan || '-'}</p>
                        <span class="badge bg-secondary">Lulus ${alumni.tahun}</span>
                    </div>
                </div>`;
            });
            $('#alumni-list').html(html);
        });

        // Filter Pencarian
        $('#search-input').on('keyup', function() {
            let value = $(this).val().toLowerCase();
            $('.item-alumni').filter(function() {
                $(this).toggle($(this).text().toLowerCase().indexOf(value) > -1)
            });
        });
    }
});

function loadForum() {
    $.getJSON(API_URL + '?action=get_forum', function(res) {
        let html = '';
        res.data.forEach(item => {
            html += `
            <div class="col-12 mb-3">
                <div class="card shadow-sm">
                    <div class="card-body">
                        <span class="badge bg-info mb-2">${item[3]}</span>
                        <h5>${item[4]}</h5>
                        <p>${item[5]}</p>
                        <small class="text-muted">Author: ${item[2]}</small>
                    </div>
                </div>
            </div>`;
        });
        $('#forum-container').html(html);
    });
}

function logout() {
    localStorage.removeItem('user_alumni');
    window.location.href = 'login.html';
}
// --- LOGIKA HALAMAN FORUM ---
    if (pageId === 'page-forum') {
        loadForum();

        // 1. Posting Thread Baru
        $('#form-thread').submit(function(e) {
            e.preventDefault();
            let data = $(this).serialize() + "&action=post_thread&email=" + user.email;
            $.post(API_URL, data, function(res) {
                alert("Topik berhasil diposting!");
                $('#modalThread').modal('hide');
                loadForum(); 
            });
        });

        // 2. Posting Komentar Balasan (BARU)
        $('#form-comment').submit(function(e) {
            e.preventDefault();
            let idThread = $('#current-thread-id').val();
            let data = $(this).serialize() + "&action=post_comment&email=" + user.email;
            
            // Tampilkan loading di tombol
            let btn = $(this).find('button');
            btn.text('...').prop('disabled', true);

            $.post(API_URL, data, function(res) {
                // Refresh komentar saja, tidak perlu reload halaman
                loadComments(idThread); 
                $('#form-comment')[0].reset(); // Kosongkan input
                btn.text('Kirim').prop('disabled', false);
            });
        });
    }

// --- FUNGSI PENDUKUNG ---

// Update fungsi loadForum agar tombolnya bisa diklik
function loadForum() {
    $('#forum-container').html('<p class="text-center">Memuat diskusi...</p>');
    
    $.getJSON(API_URL + '?action=get_forum', function(res) {
        let html = '';
        // Ingat struktur data sheet forum: 
        // [0]id, [1]time, [2]email, [3]kategori, [4]judul, [5]isi
        res.data.forEach(item => {
            // Kita simpan data judul/isi di atribut tombol agar mudah diambil
            html += `
            <div class="col-12 mb-3">
                <div class="card shadow-sm">
                    <div class="card-body">
                        <div class="d-flex justify-content-between">
                            <span class="badge bg-info">${item[3]}</span>
                            <small class="text-muted">${new Date(item[1]).toLocaleDateString()}</small>
                        </div>
                        <h5 class="card-title mt-2">${item[4]}</h5>
                        <p class="card-text text-truncate">${item[5]}</p>
                        
                        <button class="btn btn-sm btn-outline-primary" 
                            onclick="bukaDetail('${item[0]}', '${item[4]}', '${item[2]}', '${item[5].replace(/\n/g, ' ')}')">
                            <i class="fas fa-comments"></i> Lihat & Balas
                        </button>
                    </div>
                </div>
            </div>`;
        });
        $('#forum-container').html(html);
    });
}

// Fungsi Membuka Modal Detail (BARU)
window.bukaDetail = function(id, judul, author, isi) {
    // 1. Isi data thread ke dalam modal
    $('#detail-judul').text(judul);
    $('#detail-info').text('Oleh: ' + author);
    $('#detail-isi').text(isi);
    $('#current-thread-id').val(id); // Set ID thread ke input hidden

    // 2. Reset list komentar & Tampilkan Modal
    $('#comments-list').html('<p class="text-muted small">Memuat komentar...</p>');
    var myModal = new bootstrap.Modal(document.getElementById('modalDetail'));
    myModal.show();

    // 3. Ambil data komentar dari server
    loadComments(id);
};

// Fungsi Mengambil Komentar dari Sheet (BARU)
function loadComments(idThread) {
    $.getJSON(API_URL + '?action=get_comments&id_thread=' + idThread, function(res) {
        let html = '';
        if(res.data.length === 0) {
            html = '<p class="text-muted small">Belum ada komentar. Jadilah yang pertama!</p>';
        } else {
            res.data.forEach(com => {
                // com[2]=time, com[3]=email, com[4]=isi
                html += `
                <div class="card mb-2 bg-light border-0">
                    <div class="card-body p-2">
                        <strong class="small text-primary">${com[3]}</strong>
                        <p class="mb-0 small">${com[4]}</p>
                    </div>
                </div>`;
            });
        }
        $('#comments-list').html(html);
    });
}