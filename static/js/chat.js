let currentConversationId = null;
let selectedFile = null;
let userLocation = null;

// الرسائل التلقائية بناءً على الزر الذي تم الضغط عليه
const promptMessages = {
    en: {
        'report_leak': 'I want to submit a new report for a water leak.',
        'pay_bill': 'How can I pay my water bill?',
        'check_usage': 'I want to check my water consumption analytics.'
    },
    ar: {
        'report_leak': 'أريد تقديم بلاغ جديد عن تسرب مياه.',
        'pay_bill': 'كيف يمكنني دفع فاتورة المياه؟',
        'check_usage': 'أريد الاستعلام عن تحليلات استهلاكي للمياه.'
    }
};

const suggestedQuestions = {
    en: ["How can I check my water bill?", "How can I report a water leakage?", "I want to file a complaint"],
    ar: ["كيف أستعلم عن فاتورة المياه؟", "كيف أبلغ عن تسرب مياه؟", "أريد تقديم شكوى"]
};

document.addEventListener('DOMContentLoaded', () => {
    loadConversations();
    renderSuggestions();
    
    // التحقق من وجود أمر في الرابط (لأزرار لوحة التحكم أو دليل الخدمات)
    const urlParams = new URLSearchParams(window.location.search);
    const promptKey = urlParams.get('prompt');
    const isCustom = urlParams.get('custom');
    
    if (promptKey) {
        // ننتظر جزء من الثانية حتى يتم تحميل الشات بالكامل
        setTimeout(() => {
            const lang = localStorage.getItem('lang') || 'en';
            let autoMessage = null;
            
            // الإضافة الجديدة: إذا كان النص مخصصاً من صفحة الخدمات، استخدمه مباشرة
            if (isCustom === 'true') {
                autoMessage = decodeURIComponent(promptKey);
            } else {
                autoMessage = promptMessages[lang][promptKey];
            }
            
            if (autoMessage) {
                // نضع الرسالة في مربع الإدخال ونرسلها تلقائياً
                document.getElementById('user-input').value = autoMessage;
                sendMessage();
                
                // تنظيف الرابط عشان لو المستخدم عمل تحديث للصفحة ما تنرسل الرسالة مرة ثانية
                window.history.replaceState({}, document.title, window.location.pathname);
            }
        }, 500); // نصف ثانية تأخير
    }
});

function renderSuggestions() {
    const container = document.getElementById('suggestions-container');
    if (!container) return;
    const lang = localStorage.getItem('lang') || 'en';
    const questions = suggestedQuestions[lang];
    
    // تحديد النص حسب اللغة
    const titleText = lang === 'ar' ? 'أسئلة مقترحة:' : 'Suggested Questions:';
    
    let html = `<div class="p-3 bg-white rounded shadow-sm"><p class="text-muted small mb-2 fw-bold"><i class="fa-solid fa-lightbulb text-warning"></i> ${titleText}</p><div class="d-flex flex-wrap gap-2">`;
    
    questions.forEach(q => {
        html += `<button class="btn btn-outline-primary btn-sm rounded-pill suggestion-btn" onclick="handleSuggestionClick(this)">${q}</button>`;
    });
    html += `</div></div>`;
    container.innerHTML = html;
}

function handleSuggestionClick(btn) {
    document.getElementById('user-input').value = btn.innerText;
    const container = document.getElementById('suggestions-container');
    if (container) container.innerHTML = '';
    sendMessage();
}

async function loadConversations() {
    try {
        const response = await fetch('/api/conversations');
        if (!response.ok) return;
        const conversations = await response.json();
        const listContainer = document.getElementById('conversation-list');
        if (!listContainer) return;
        listContainer.innerHTML = '';
        
        if (conversations.length === 0) {
            // ترجمة رسالة عدم وجود محادثات
            const lang = localStorage.getItem('lang') || 'en';
            const noConvText = lang === 'ar' ? 'لا توجد محادثات سابقة.' : 'No previous conversations.';
            listContainer.innerHTML = `<p class="text-muted small text-center mt-3">${noConvText}</p>`;
            return;
        }
        
        conversations.forEach(conv => {
            const item = document.createElement('div');
            item.className = 'conversation-item p-2 d-flex justify-content-between align-items-center';
            item.innerHTML = `
                <span class="text-truncate" style="max-width: 80%; cursor:pointer;" onclick="loadConversationMessages(${conv.conversation_id}, this.parentElement)">
                    <i class="fa-regular fa-message me-2"></i> ${conv.title}
                </span>
                <button class="btn btn-sm btn-link text-danger p-0" onclick="deleteConversation(${conv.conversation_id}, this.parentElement)">
                    <i class="fa-solid fa-trash-can"></i>
                </button>`;
            listContainer.appendChild(item);
        });
    } catch (error) { console.error("Error loading conversations:", error); }
}

async function deleteConversation(id, element) {
    if (confirm("Are you sure you want to delete this conversation?")) {
        await fetch(`/api/conversations/${id}`, { method: 'DELETE' });
        element.remove();
        if (currentConversationId === id) startNewChat();
    }
}

async function loadConversationMessages(convId, element) {
    currentConversationId = convId;
    document.querySelectorAll('.conversation-item').forEach(el => el.classList.remove('active'));
    if (element) element.classList.add('active');
    const chatBox = document.getElementById('chat-box');
    chatBox.innerHTML = '';
    const suggestions = document.getElementById('suggestions-container');
    if (suggestions) suggestions.innerHTML = '';
    try {
        const response = await fetch(`/api/conversations/${convId}/messages`);
        const messages = await response.json();
        messages.forEach(msg => {
            const msgDiv = document.createElement('div');
            msgDiv.className = `message ${msg.sender}`;
            msgDiv.innerHTML = `<div class="bubble">${msg.message_text}</div>`;
            chatBox.appendChild(msgDiv);
        });
        chatBox.scrollTop = chatBox.scrollHeight;
    } catch (e) { console.error("Error loading messages"); }
}

function startNewChat() {
    currentConversationId = null;
    const chatBox = document.getElementById('chat-box');
    chatBox.innerHTML = `<div class="message bot"><div class="bubble">Hello! I am the NWC AI Assistant. How can I help you today?</div></div>`;
    renderSuggestions();
    document.querySelectorAll('.conversation-item').forEach(el => el.classList.remove('active'));
}

// التعامل مع الملفات
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { alert("File is too large. Maximum 5MB."); return; }
    selectedFile = file;
    document.getElementById('file-name-display').innerText = file.name;
    document.getElementById('file-badge').style.display = 'inline-block';
}
function removeFile() {
    selectedFile = null;
    document.getElementById('file-upload').value = '';
    document.getElementById('file-badge').style.display = 'none';
}

// التعامل مع الموقع (طلب الإذن من المتصفح)
function getLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                userLocation = { lat: position.coords.latitude, lng: position.coords.longitude };
                document.getElementById('location-badge').style.display = 'inline-block';
            },
            (error) => {
                alert("Please allow location access in your browser to use this feature.");
            }
        );
    } else {
        alert("Geolocation is not supported by this browser.");
    }
}
function removeLocation() {
    userLocation = null;
    document.getElementById('location-badge').style.display = 'none';
}

// إرسال الرسالة
async function sendMessage() {
    const input = document.getElementById('user-input');
    const message = input.value.trim();
    if (message === '' && !selectedFile && !userLocation) return;

    const chatBox = document.getElementById('chat-box');
    const suggestions = document.getElementById('suggestions-container');
    if (suggestions) suggestions.innerHTML = '';

    // عرض رسالة المستخدم
    const userMsgDiv = document.createElement('div');
    userMsgDiv.className = 'message user';
    let bubbleContent = `<div class="bubble">`;
    if (message) bubbleContent += `<p class="mb-0">${message}</p>`;
    
    // عرض الصورة المرفقة في الشات
    if (selectedFile) {
        const imageUrl = URL.createObjectURL(selectedFile);
        bubbleContent += `<img src="${imageUrl}" style="max-width: 100%; border-radius: 8px; margin-top: 10px; max-height: 200px;">`;
    }
    if (userLocation) {
        bubbleContent += `<p class="small text-muted mt-2 mb-0"><i class="fa-solid fa-location-dot"></i> Location Attached</p>`;
    }
    bubbleContent += `</div>`;
    userMsgDiv.innerHTML = bubbleContent;
    
    chatBox.appendChild(userMsgDiv);
    input.value = '';
    chatBox.scrollTop = chatBox.scrollHeight;

    // مؤشر التحميل
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'message bot';
    loadingDiv.id = 'typing-indicator';
    loadingDiv.innerHTML = `<div class="bubble text-muted"><i class="fa-solid fa-ellipsis fa-bounce"></i></div>`;
    chatBox.appendChild(loadingDiv);
    chatBox.scrollTop = chatBox.scrollHeight;

    // تجهيز البيانات (FormData)
    const formData = new FormData();
    formData.append('message', message);
    if (currentConversationId) formData.append('conversation_id', currentConversationId);
    if (selectedFile) formData.append('file', selectedFile);
    if (userLocation) {
        formData.append('lat', userLocation.lat);
        formData.append('lng', userLocation.lng);
    }

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            body: formData // لا نضع Content-Type، المتصفح سيضعه تلقائياً
        });

        const data = await response.json();
        const indicator = document.getElementById('typing-indicator');
        if (indicator) indicator.remove();

        const botMsgDiv = document.createElement('div');
        botMsgDiv.className = 'message bot';
        botMsgDiv.innerHTML = `<div class="bubble">${data.response}</div>`;
        chatBox.appendChild(botMsgDiv);
        chatBox.scrollTop = chatBox.scrollHeight;

        if (!currentConversationId && data.conversation_id) {
            currentConversationId = data.conversation_id;
            loadConversations();
        }

        // تصفير المرفقات
        removeFile();
        removeLocation();

    } catch (error) {
        console.error("Error:", error);
        const indicator = document.getElementById('typing-indicator');
        if (indicator) indicator.innerHTML = `<div class="bubble text-danger">Connection error.</div>`;
    }
}

function handleKeyPress(e) {
    if (e.key === 'Enter') sendMessage();
}