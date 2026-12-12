// ========================================
// KONFIGURASI GOOGLE APPS SCRIPT
// ========================================
const API_URL = "https://script.google.com/macros/s/AKfycby_NYHNjn14SD-QR8VNQ8RqWhlUmmTi0wek6rFzcdTDY_hdkuGTZsNNZr3N3VtbMB5nNw/exec";

// ========================================
// ELEMEN
// ========================================
const cover = document.getElementById("cover");
const btnOpen = document.getElementById("btnOpen");
const mainContent = document.getElementById("mainContent");
const musicPlayer = document.getElementById("musicPlayer");
const bgMusic = document.getElementById("bgMusic");
const rsvpForm = document.getElementById("rsvpForm");
const wishesList = document.getElementById("wishesList");
const btnSubmit = document.getElementById("btnSubmit");

// ========================================
// BUKA UNDANGAN
// ========================================
btnOpen.addEventListener("click", function () {
    cover.classList.add("hidden");
    mainContent.classList.add("visible");
    playMusic();
    loadWishes();
    window.scrollTo({ top: 0, behavior: "smooth" });
});

// ========================================
// MUSIK
// ========================================
let isPlaying = false;

function playMusic() {
    bgMusic.volume = 0.4;
    bgMusic.play().then(function () {
        isPlaying = true;
        musicPlayer.classList.add("playing");
    }).catch(function (error) {
        console.log("Musik tidak dapat diputar:", error);
    });
}

musicPlayer.addEventListener("click", function () {
    if (isPlaying) {
        bgMusic.pause();
        isPlaying = false;
        musicPlayer.classList.remove("playing");
    } else {
        bgMusic.play();
        isPlaying = true;
        musicPlayer.classList.add("playing");
    }
});

// ========================================
// MENGAMBIL UCAPAN
// ========================================
function loadWishes() {
    const callbackName = "wishesCallback_" + Date.now();
    window[callbackName] = function (data) {
        wishesList.innerHTML = "";
        if (!data || data.length === 0) {
            wishesList.innerHTML = `<p style="text-align:center;">Belum ada ucapan.</p>`;
        } else {
            data.reverse().forEach(function (item) {
                const wishItem = document.createElement("div");
                wishItem.className = "wish-item";
                wishItem.innerHTML = `
                    <p class="wish-name">${escapeHtml(item.nama)}</p>
                    <p class="wish-status">${escapeHtml(item.status)}</p>
                    <p class="wish-message">${escapeHtml(item.ucapan)}</p>
                `;
                wishesList.appendChild(wishItem);
            });
        }
        delete window[callbackName];
        if (script) script.remove();
    };

    const script = document.createElement("script");
    script.src = API_URL + "?callback=" + callbackName + "&t=" + Date.now();
    document.body.appendChild(script);
}

// ========================================
// KIRIM UCAPAN (EDIT/HAPUS SUPPORT)
// ========================================
rsvpForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const status = document.getElementById("status").value;
    const message = document.getElementById("message").value.trim();

    if (!name || !status || !message) {
        alert("Mohon lengkapi semua data terlebih dahulu.");
        return;
    }

    // Kirim ke Google Sheet
    const hiddenForm = document.createElement("form");
    hiddenForm.method = "POST";
    hiddenForm.action = API_URL;
    hiddenForm.target = "google_sheet_iframe";

    const namaInput = document.createElement("input");
    namaInput.type = "hidden"; namaInput.name = "nama"; namaInput.value = name;
    hiddenForm.appendChild(namaInput);

    const statusInput = document.createElement("input");
    statusInput.type = "hidden"; statusInput.name = "status"; statusInput.value = status;
    hiddenForm.appendChild(statusInput);

    const ucapanInput = document.createElement("input");
    ucapanInput.type = "hidden"; ucapanInput.name = "ucapan"; ucapanInput.value = message;
    hiddenForm.appendChild(ucapanInput);

    document.body.appendChild(hiddenForm);
    hiddenForm.submit();
    setTimeout(function () { hiddenForm.remove(); }, 1000);

    // Tampilkan di website
    const uniqueId = "wish_" + Date.now();
    localStorage.setItem("my_wish_id", uniqueId);

    const wishItem = document.createElement("div");
    wishItem.className = "wish-item";
    wishItem.id = uniqueId;
    
    wishItem.innerHTML = `
        <div class="wish-text-content">
            <p class="wish-name">${escapeHtml(name)}</p>
            <p class="wish-status">${escapeHtml(status)}</p>
            <p class="wish-message">${escapeHtml(message)}</p>
        </div>
        <div class="wish-actions">
            <button class="btn-edit" onclick="editWish('${uniqueId}')"><i class="fas fa-edit"></i> Edit</button>
            <button class="btn-delete" onclick="deleteWish('${uniqueId}')"><i class="fas fa-trash"></i> Hapus</button>
        </div>
    `;

    wishesList.prepend(wishItem);
    rsvpForm.reset();
    btnSubmit.innerHTML = '<i class="fas fa-paper-plane"></i> Kirim Ucapan';
    alert("Ucapan berhasil dikirim ❤️");
});

// ========================================
// FUNGSI EDIT UCAPAN
// ========================================
window.editWish = function(id) {
    const myWishId = localStorage.getItem("my_wish_id");
    if (myWishId !== id) {
        alert("Anda hanya bisa mengedit ucapan yang Anda kirim sendiri.");
        return;
    }

    const wishItem = document.getElementById(id);
    const name = wishItem.querySelector(".wish-name").innerText;
    const status = wishItem.querySelector(".wish-status").innerText;
    const message = wishItem.querySelector(".wish-message").innerText;

    document.getElementById("name").value = name;
    document.getElementById("status").value = status;
    document.getElementById("message").value = message;

    wishItem.remove();
    document.querySelector(".rsvp-form").scrollIntoView({ behavior: 'smooth' });
    btnSubmit.innerHTML = '<i class="fas fa-sync"></i> Update Ucapan';
};

// ========================================
// FUNGSI HAPUS UCAPAN
// ========================================
window.deleteWish = function(id) {
    const myWishId = localStorage.getItem("my_wish_id");
    if (myWishId !== id) {
        alert("Anda hanya bisa menghapus ucapan yang Anda kirim sendiri.");
        return;
    }

    if (confirm("Apakah Anda yakin ingin menghapus ucapan ini?")) {
        document.getElementById(id).remove();
        localStorage.removeItem("my_wish_id");
        alert("Ucapan berhasil dihapus dari layar.");
    }
};

// ========================================
// KEAMANAN TEKS
// ========================================
function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// ========================================
// SALIN NOMOR REKENING
// ========================================
const copyBankButton = document.getElementById("copyBank");
const bankNumberElement = document.getElementById("bankNumber");
const copyFeedback = document.getElementById("copyFeedback");

if (copyBankButton && bankNumberElement) {
    copyBankButton.addEventListener("click", async function () {
        const accountNumber = bankNumberElement.textContent.replace(/\s/g, "");
        try {
            await navigator.clipboard.writeText(accountNumber);
            copyFeedback.textContent = "Nomor rekening berhasil disalin.";
        } catch (error) {
            const temporaryInput = document.createElement("textarea");
            temporaryInput.value = accountNumber;
            document.body.appendChild(temporaryInput);
            temporaryInput.select();
            document.execCommand("copy");
            temporaryInput.remove();
            copyFeedback.textContent = "Nomor rekening berhasil disalin.";
        }
    });
}
