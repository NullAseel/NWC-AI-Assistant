const translations = {
    en: {
        // Sidebar
        dashboard: "Dashboard",
        assistant: "AI Assistant",
        history: "Chat History",
        knowledge: "Knowledge Hub",
        settings: "Settings",
        logout: "Logout",
        
        // Dashboard
        welcome: "Welcome back!", // في القسم الإنجليزي
        welcome_sub: "Here is a summary of your water account activities.",
        new_chat: "New Conversation",
        total_cons: "Total Consumption",
        from_last_month: "from last month",
        linked_acc: "Linked Accounts",
        active_meters: "Active water meters",
        active_rep: "Active Reports",
        pending_res: "Pending resolution",
        complaints: "Complaints",
        all_res: "All resolved",
        quick_act: "Quick Actions",
        submit_rep: "Submit New Report",
        pay_bill: "Pay Water Bill",
        view_analytics: "View Consumption Analytics",
        recent_act: "Recent Activity",
        water_leak: "Water Leak from Meter Reported",
        in_progress: "In Progress",
        latest_bill: "Latest Bill Generated",
        paid: "Paid",
        consumption_overview: "Consumption Overview (m³)",

        // Inner Pages
        history_title: "Chat History",
        history_sub: "Your past conversations will appear here. (Connected to DB in future)",
        knowledge_title: "Knowledge Hub",
        knowledge_sub: "Here you will find FAQs, water conservation tips, and NWC resources.",
        settings_title: "Settings",
        settings_sub: "Manage your account preferences, language, and notifications here.",

        // Assistant
        chat_placeholder: "Type your message...",
        bot_greeting: "Hello! I am the NWC AI Assistant. How can I help you today?",
        new_chat_btn: "New Chat",
        recent_convos: "Recent Conversations",

        // Login
        login_sub: "Welcome to the National Water Company Assistant",
        email_label: "Email address",
        pass_label: "Password",
        remember_me: "Remember me",
        forgot_pass: "Forgot password?",
        sign_in: "Sign In",

        // Knowledge Hub Page
        knowledge_title: "Knowledge Hub",
        knowledge_sub: "Find answers, tips, and guides about NWC services.",
        k_faqs_title: "FAQs",
        k_faqs_desc: "Common questions about our services.",
        k_faqs_btn: "View FAQs",
        k_services_title: "Our Services",
        k_services_desc: "Explore the 9 core NWC services.",
        k_services_btn: "View Services",
        k_water_title: "Water Conservation",
        k_water_desc: "Learn how to save water at home.",
        k_water_btn: "View Tips",
        k_bill_title: "Billing & Payments",
        k_bill_desc: "Understand your bill and payment methods.",
        k_bill_btn: "View Guide",
        k_top_services: "Top 9 Core Services",
        services_dir: "Services Directory",
        services_title: "NWC Services Directory",
        services_sub: "Browse or search for the service you need.",
        sec_all: "All Sectors",
        sec_res: "Residential",
        sec_com: "Commercial",
        sec_gov: "Government",
        ask_ai_btn: "Ask AI Assistant",

        // Settings Page
        settings_title: "Settings",
        settings_sub: "Manage your account preferences, language, and notifications here.",
        set_profile: "Profile Information",
        set_fullname: "Full Name",
        set_phone: "Phone Number",
        set_email: "Email Address (Read-only)",
        set_save: "Save Changes",
        set_security: "Security",
        set_curr_pass: "Current Password",
        set_new_pass: "New Password",
        set_confirm_pass: "Confirm Password",
        set_update_pass: "Update Password",
        set_lang_title: "Language",
        set_lang_desc: "Choose your preferred interface language.",
        set_notifications: "Notifications",
        set_notif_email: "Email Notifications",
        set_notif_sms: "SMS Notifications",
        set_linked_acc: "Linked Water Accounts",
        set_add_acc: "Add Account",
        set_add_acc_title: "Link New Water Account",

        // Quick Actions Translations
        qa_calculator: "Interactive Calculators",
        qa_report: "Submit New Report",
        qa_pay: "Pay Water Bill",
        qa_analytics: "View Consumption Analytics",

        //History Translations
        history_title: "Chat History",
        history_sub: "Manage and revisit your past conversations.",
        rename_title: "Rename Conversation",
        cancel: "Cancel",
        save: "Save",
        no_history: "No conversations found.",
        open_chat: "Open Conversation",
    },
    ar: {
        // Sidebar
        dashboard: "لوحة التحكم",
        assistant: "المساعد الذكي",
        history: "سجل المحادثات",
        knowledge: "مركز المعرفة",
        settings: "الإعدادات",
        logout: "تسجيل الخروج",
        
        // Dashboard
        welcome: "مرحباً بعودتك!", // في القسم العربي
        welcome_sub: "إليك ملخص أنشطة حساب المياه الخاص بك.",
        new_chat: "محادثة جديدة",
        total_cons: "إجمالي الاستهلاك",
        from_last_month: "من الشهر الماضي",
        linked_acc: "الحسابات المربوطة",
        active_meters: "عدادات المياه النشطة",
        active_rep: "البلاغات النشطة",
        pending_res: "في انتظار الحل",
        complaints: "الشكاوى",
        all_res: "تم حلها جميعاً",
        quick_act: "إجراءات سريعة",
        submit_rep: "تقديم بلاغ جديد",
        pay_bill: "دفع فاتورة المياه",
        view_analytics: "عرض تحليلات الاستهلاك",
        recent_act: "النشاط الأخير",
        water_leak: "تم الإبلاغ عن تسرب مياه من العداد",
        in_progress: "قيد المعالجة",
        latest_bill: "تم إصدار الفاتورة الأخيرة",
        paid: "مدفوعة",
        consumption_overview: "نظرة عامة على الاستهلاك (م³)",

        // Inner Pages
        history_title: "سجل المحادثات",
        history_sub: "ستظهر محادثاتك السابقة هنا. (سيتم ربطها بقاعدة البيانات قريباً)",
        knowledge_title: "مركز المعرفة",
        knowledge_sub: "ستجد هنا الأسئلة الشائعة، ونصائح توفير المياه، وموارد الشركة.",
        settings_title: "الإعدادات",
        settings_sub: "إدارة تفضيلات حسابك، واللغة، والإشعارات من هنا.",

        // Assistant
        chat_placeholder: "اكتب رسالتك هنا...",
        bot_greeting: "مرحباً! أنا المساعد الذكي لشركة المياه الوطنية. كيف يمكنني مساعدتك اليوم؟",
        new_chat_btn: "محادثة جديدة",
        recent_convos: "المحادثات الأخيرة",

        // Login
        login_sub: "مرحباً بك في مساعد شركة المياه الوطنية",
        email_label: "البريد الإلكتروني",
        pass_label: "كلمة المرور",
        remember_me: "تذكرني",
        forgot_pass: "هل نسيت كلمة المرور؟",
        sign_in: "تسجيل الدخول",

        // Knowledge Hub Page
        knowledge_title: "مركز المعرفة",
        knowledge_sub: "ستجد هنا الأسئلة الشائعة، ونصائح توفير المياه، وموارد الشركة.",
        k_faqs_title: "الأسئلة الشائعة",
        k_faqs_desc: "أسئلة شائعة حول خدماتنا.",
        k_faqs_btn: "عرض الأسئلة",
        k_services_title: "خدماتنا",
        k_services_desc: "استكشف الخدمات التسعة الأساسية للشركة.",
        k_services_btn: "عرض الخدمات",
        k_water_title: "توفير المياه",
        k_water_desc: "تعلم كيفية توفير المياه في المنزل.",
        k_water_btn: "عرض النصائح",
        k_bill_title: "الفواتير والمدفوعات",
        k_bill_desc: "افهم فاتورتك وطرق الدفع.",
        k_bill_btn: "عرض الدليل",
        k_top_services: "الخدمات التسعة الأساسية",
        services_dir: "دليل الخدمات",
        services_title: "دليل خدمات شركة المياه",
        services_sub: "تصفح أو ابحث عن الخدمة التي تحتاجها.",
        sec_all: "جميع القطاعات",
        sec_res: "القطاع السكني",
        sec_com: "القطاع التجاري",
        sec_gov: "القطاع الحكومي",
        ask_ai_btn: "اسأل المساعد الذكي",

        // Settings Page
        settings_title: "الإعدادات",
        settings_sub: "إدارة تفضيلات حسابك، واللغة، والإشعارات من هنا.",
        set_profile: "معلومات الملف الشخصي",
        set_fullname: "الاسم الكامل",
        set_phone: "رقم الجوال",
        set_email: "البريد الإلكتروني (للقراءة فقط)",
        set_save: "حفظ التغييرات",
        set_security: "الأمان",
        set_curr_pass: "كلمة المرور الحالية",
        set_new_pass: "كلمة المرور الجديدة",
        set_confirm_pass: "تأكيد كلمة المرور",
        set_update_pass: "تحديث كلمة المرور",
        set_lang_title: "اللغة",
        set_lang_desc: "اختر لغة الواجهة المفضلة لديك.",
        set_notifications: "الإشعارات",
        set_notif_email: "إشعارات البريد الإلكتروني",
        set_notif_sms: "إشعارات الرسائل النصية",
        set_linked_acc: "حسابات المياه المربوطة",
        set_add_acc: "إضافة حساب",
        set_add_acc_title: "ربط حساب مياه جديد",

        // Quick Actions Translations
        qa_calculator: "الحاسبة التفاعلية",
        qa_report: "تقديم بلاغ جديد",
        qa_pay: "دفع فاتورة المياه",
        qa_analytics: "عرض تحليلات الاستهلاك",

        //History Translations
        history_title: "سجل المحادثات",
        history_sub: "إدارة محادثاتك السابقة والعودة إليها.",
        rename_title: "إعادة تسمية المحادثة",
        cancel: "إلغاء",
        save: "حفظ",
        no_history: "لا توجد محادثات سابقة.",
        open_chat: "فتح المحادثة",
    }
};

let currentLang = localStorage.getItem('lang') || 'en';

function applyLanguage() {
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    
    const langBtn = document.getElementById('lang-text');
    if (langBtn) langBtn.innerText = currentLang === 'en' ? 'AR' : 'EN';

    document.querySelectorAll('[data-lang]').forEach(el => {
        const key = el.getAttribute('data-lang');
        if (translations[currentLang][key]) {
            el.innerText = translations[currentLang][key];
        }
    });

    const chatInput = document.getElementById('user-input');
    if (chatInput) {
        chatInput.placeholder = translations[currentLang]['chat_placeholder'];
    }
}

function toggleLanguage() {
    currentLang = currentLang === 'en' ? 'ar' : 'en';
    localStorage.setItem('lang', currentLang);
    applyLanguage();
}

document.addEventListener('DOMContentLoaded', applyLanguage);