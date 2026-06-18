// Pastikan URL mengarah ke Root Project Supabase, bukan ke sub-folder /rest/v1/
const SUPABASE_URL = "https://gdscssjgkvsbwymocvvf.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdkc2Nzc2pna3ZzYnd5bW9jdnZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE2OTQ0MDEsImV4cCI6MjA5NzI3MDQwMX0.THmhe2KLyAbyHkADhb_319YAAuhYtRnykKL1Pm1LplI";

const supabaseClient = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

if (supabaseClient) {
    console.log("FMO Supabase Engine siap digunakan!");
} else {
    console.error("Gagal memuat Supabase SDK. Pastikan script CDN sudah terpasang di index.html!");
}

let modeLogin = true; // true = Login, false = Daftar

function bukaAuth() {
    const authModal = document.getElementById("authModal");
    if (authModal) {
        authModal.style.display = "flex";
        document.body.style.overflow = "hidden"; // Kunci scroll layar saat modal buka
    }
}

function tutupAuth() {
    const authModal = document.getElementById("authModal");
    if (authModal) {
        authModal.style.display = "none";
        // Jangan buka overflow body jika aplikasi utama masih terkunci global
    }
}

function gantiMode() {
    modeLogin = !modeLogin;

    const authTitle = document.getElementById("authTitle");
    const authButton = document.getElementById("authButton");
    const authUsername = document.getElementById("authUsername");
    const authSwitch = document.getElementById("authSwitch");

    if (modeLogin) {
        authTitle.innerText = "LOGIN FMO ACCOUNT";
        authButton.innerText = "Sign In";
        authUsername.style.display = "none";
        authSwitch.innerHTML = 'Belum punya akun? <span style="color:var(--pink-glow); font-weight:bold; text-decoration:underline;">Daftar Sekarang</span>';
    } else {
        authTitle.innerText = "CREATE FMO ACCOUNT";
        authButton.innerText = "Sign Up";
        authUsername.style.display = "block";
        authSwitch.innerHTML = 'Sudah punya akun? <span style="color:var(--accent-blue); font-weight:bold; text-decoration:underline;">Masuk di Sini</span>';
    }
}

async function prosesAuth() {
    if (!supabaseClient) {
        alert("Sistem database tidak siap!");
        return;
    }

    const email = document.getElementById("authEmail").value.trim();
    const password = document.getElementById("authPassword").value.trim();
    const buttonText = document.getElementById("authButton");

    if (!email || !password) {
        alert("Email dan password jangan dikosongin jir!");
        return;
    }

    buttonText.innerText = "Processing...";
    buttonText.disabled = true;

    try {
        if (modeLogin) {
            // Logika Sign In Supabase
            const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
            if (error) throw error;

            alert("Login akun berhasil! Selamat datang di arsip premium FMO!");

            // Simpan status session auth premium tambahan
            sessionStorage.setItem("fmo_user_logged", "true");

            // Tutup Modal Auth dan Singkirkan Password Gate Utama secara permanen
            tutupAuth();
            const gerbang = document.getElementById('passwordGateOverlay');
            if (gerbang) gerbang.style.display = 'none';

            document.body.style.overflow = 'auto'; // Izinkan scroll kembali terbuka

            // Pemicu Iklan Selamat Datang bawaan sistem jika ada
            setTimeout(() => {
                const ads = document.getElementById('adsOverlay');
                if (ads) ads.classList.add('show');
            }, 800);

        } else {
            // Logika Sign Up Supabase
            const username = document.getElementById("authUsername").value.trim();
            if (!username) {
                alert("Username wajib diisi buat pendaftaran baru!");
                buttonText.innerText = "Sign Up";
                buttonText.disabled = false;
                return;
            }

            const { data, error } = await supabaseClient.auth.signUp({ email, password });
            if (error) throw error;

            // Masukkan data profile tambahan ke public profiles table jika registrasi sukses
            if (data?.user) {
                const { error: profileError } = await supabaseClient
                    .from("profiles")
                    .insert({
                        id: data.user.id,
                        username: username,
                        status: "pending"
                    });
                if (profileError) console.error("Gagal menyimpan profile data:", profileError.message);
            }

            alert("Akun berhasil dibuat! Silakan hubungi admin untuk verifikasi atau tunggu approval ya!");
            gantiMode(); // Kembalikan otomatis ke form mode login
        }
    } catch (err) {
        alert("Waduh Gagal Akun: " + err.message);
    } finally {
        buttonText.disabled = false;
        if(modeLogin) {
            buttonText.innerText = "Sign In";
        } else {
            buttonText.innerText = "Sign Up";
        }
    }
}