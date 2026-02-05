// Altın verilerini sakla
let currentGoldData = null;
let autoSendInterval = null;

// Sayfa yüklenince
document.addEventListener('DOMContentLoaded', () => {
    fetchGoldPrices();
    // Her 5 dakikada bir güncelle
    setInterval(fetchGoldPrices, 300000);
});

// Altın fiyatlarını çek
async function fetchGoldPrices() {
    try {
        // CORS proxy kullanarak Truncgil API'sine eriş
        const proxyUrl = 'https://api.allorigins.win/get?url=';
        const targetUrl = 'https://finans.truncgil.com/today.json';
        
        const response = await fetch(proxyUrl + encodeURIComponent(targetUrl));
        const data = await response.json();
        
        // JSON parse et
        const goldData = JSON.parse(data.contents);
        currentGoldData = goldData;
        
        displayGoldPrices(goldData);
        updateLastUpdateTime();
        
        document.getElementById('loading').style.display = 'none';
        document.getElementById('goldContainer').style.display = 'grid';
        
    } catch (error) {
        console.error('Hata:', error);
        // Yedek API dene
        tryBackupAPI();
    }
}

// Yedek API
async function tryBackupAPI() {
    try {
        const response = await fetch('https://api.genelpara.com/embed/altin.json');
        const data = await response.json();
        
        // Truncgil formatına çevir
        const converted = convertToTruncgilFormat(data);
        currentGoldData = converted;
        
        displayGoldPrices(converted);
        updateLastUpdateTime();
        
        document.getElementById('loading').style.display = 'none';
        document.getElementById('goldContainer').style.display = 'grid';
        
    } catch (error) {
        showStatus('Fiyatlar alınamadı! Sayfayı yenileyin.', 'error');
    }
}

// API formatını dönüştür
function convertToTruncgilFormat(data) {
    return {
        "gram-altin": { "satis": data.GA?.satis || "0", "alis": data.GA?.alis || "0", "degisim": data.GA?.degisim || "0" },
        "ceyrek-altin": { "satis": data.C?.satis || "0", "alis": data.C?.alis || "0", "degisim": data.C?.degisim || "0" },
        "yarim-altin": { "satis": data.Y?.satis || "0", "alis": data.Y?.alis || "0", "degisim": data.Y?.degisim || "0" },
        "tam-altin": { "satis": data.T?.satis || "0", "alis": data.T?.alis || "0", "degisim": data.T?.degisim || "0" },
        "cumhuriyet-altini": { "satis": data.CMR?.satis || "0", "alis": data.CMR?.alis || "0", "degisim": data.CMR?.degisim || "0" },
        "ons-altin": { "satis": data.ONS?.satis || "0", "alis": data.ONS?.alis || "0", "degisim": data.ONS?.degisim || "0" },
        "22-ayar-bilezik": { "satis": data["22"]?.satis || "0", "alis": data["22"]?.alis || "0", "degisim": data["22"]?.degisim || "0" }
    };
}

// Altın fiyatlarını görüntüle
function displayGoldPrices(data) {
    const container = document.getElementById('goldContainer');
    container.innerHTML = '';
    
    const goldTypes = {
        "gram-altin": { name: "Gram Altın", icon: "🥇" },
        "ceyrek-altin": { name: "Çeyrek Altın", icon: "🏅" },
        "yarim-altin": { name: "Yarım Altın", icon: "🎖️" },
        "tam-altin": { name: "Tam Altın", icon: "⭐" },
        "cumhuriyet-altini": { name: "Cumhuriyet Altını", icon: "🇹🇷" },
        "ons-altin": { name: "Ons Altın ($)", icon: "💵" },
        "22-ayar-bilezik": { name: "22 Ayar Bilezik", icon: "💍" },
        "18-ayar-altin": { name: "18 Ayar Altın", icon: "✨" },
        "14-ayar-altin": { name: "14 Ayar Altın", icon: "💫" }
    };
    
    for (const [key, info] of Object.entries(goldTypes)) {
        if (!data[key]) continue;
        
        const item = data[key];
        const change = parseFloat(item.degisim) || 0;
        const changeClass = change >= 0 ? 'positive' : 'negative';
        const changeSymbol = change >= 0 ? '📈' : '📉';
        
        const card = document.createElement('div');
        card.className = 'gold-card';
        card.innerHTML = `
            <div class="gold-icon">${info.icon}</div>
            <div class="gold-name">${info.name}</div>
            <div class="price-row">
                <span class="price-label">💵 Alış</span>
                <span class="price-value">${formatPrice(item.alis)} TL</span>
            </div>
            <div class="price-row">
                <span class="price-label">💵 Satış</span>
                <span class="price-value">${formatPrice(item.satis)} TL</span>
            </div>
            <div class="change ${changeClass}">
                ${changeSymbol} %${Math.abs(change).toFixed(2)}
            </div>
        `;
        
        container.appendChild(card);
    }
}

// Fiyat formatla
function formatPrice(price) {
    if (!price || price === "undefined") return "0.00";
    return parseFloat(price).toLocaleString('tr-TR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Son güncelleme zamanı
function updateLastUpdateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('tr-TR');
    document.getElementById('lastUpdate').innerHTML = `⏰ Son Güncelleme: ${timeString}`;
}

// Telegram mesajı oluştur
function createTelegramMessage() {
    if (!currentGoldData) return null;
    
    const goldTypes = {
        "gram-altin": "Gram Altın",
        "ceyrek-altin": "Çeyrek Altın",
        "yarim-altin": "Yarım Altın",
        "tam-altin": "Tam Altın",
        "cumhuriyet-altini": "Cumhuriyet",
        "ons-altin": "Ons ($)",
        "22-ayar-bilezik": "22 Ayar"
    };
    
    let message = "🏆 *ALTIN FİYATLARI* 🏆\n";
    message += "━━━━━━━━━━━━━━\n";
    message += `📅 ${new Date().toLocaleString('tr-TR')}\n\n`;
    
    for (const [key, name] of Object.entries(goldTypes)) {
        if (currentGoldData[key]) {
            const item = currentGoldData[key];
            const change = parseFloat(item.degisim) || 0;
            const emoji = change >= 0 ? "📈" : "📉";
            
            message += `*${name}*\n`;
            message += `💰 ${formatPrice(item.satis)} TL\n`;
            message += `${emoji} %${Math.abs(change).toFixed(2)}\n\n`;
        }
    }
    
    message += "━━━━━━━━━━━━━━\n";
    message += "💎 Truncgil Finans";
    
    return message;
}

// Telegram'a mesaj gönder
async function sendTelegramMessage(isTest = false) {
    const token = document.getElementById('botToken').value.trim();
    const chatId = document.getElementById('chatId').value.trim();
    
    if (!token || !chatId) {
        showStatus('❌ Lütfen Bot Token ve Chat ID girin!', 'error');
        return false;
    }
    
    if (!currentGoldData) {
        showStatus('❌ Fiyatlar henüz yüklenmedi!', 'error');
        return false;
    }
    
    const message = isTest 
        ? "🧪 *TEST MESAJI*\n\nBot başarıyla çalışıyor! ✅\n\n" + createTelegramMessage()
        : createTelegramMessage();
    
    try {
        const url = `https://api.telegram.org/bot${token}/sendMessage`;
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text: message,
                parse_mode: 'Markdown'
            })
        });
        
        const result = await response.json();
        
        if (result.ok) {
            showStatus(isTest ? '✅ Test mesajı gönderildi!' : '✅ Fiyatlar gönderildi!', 'success');
            return true;
        } else {
            showStatus(`❌ Hata: ${result.description}`, 'error');
            return false;
        }
        
    } catch (error) {
        showStatus('❌ Bağlantı hatası!', 'error');
        return false;
    }
}

// Test mesajı gönder
function testMessage() {
    sendTelegramMessage(true);
}

// Şimdi gönder
function sendNow() {
    sendTelegramMessage(false);
}

// Otomatik gönderimi başlat
function startAutoSend() {
    if (autoSendInterval) {
        clearInterval(autoSendInterval);
    }
    
    // Hemen bir kere gönder
    sendTelegramMessage(false);
    
    // Her saat başı gönder (3600000 ms = 1 saat)
    autoSendInterval = setInterval(() => {
        sendTelegramMessage(false);
        updateNextSendTime();
    }, 3600000);
    
    document.getElementById('autoStatus').textContent = '✅ Aktif (Her saat)';
    updateNextSendTime();
    showStatus('🤖 Otomatik gönderim başlatıldı! Her saat başı mesaj atılacak.', 'success');
}

// Sonraki gönderim zamanı
function updateNextSendTime() {
    const next = new Date(Date.now() + 3600000);
    document.getElementById('nextSend').textContent = next.toLocaleTimeString('tr-TR');
}

// Durum mesajı göster
function showStatus(message, type) {
    const status = document.getElementById('status');
    status.textContent = message;
    status.className = `status ${type}`;
    
    setTimeout(() => {
        status.className = 'status';
    }, 5000);
}