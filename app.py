import os
import time
from flask import Flask, render_template, request, jsonify, session, redirect, url_for
import mysql.connector
from dotenv import load_dotenv
from google import genai
from google.genai import types
from werkzeug.utils import secure_filename
import json
import re
import random
import string

load_dotenv()
app = Flask(__name__)
app.secret_key = "nwc_super_secret_key_123" # ضروري لعمل الجلسات (Sessions)

api_key = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key, http_options=types.HttpOptions(timeout=30 * 1000))
MODEL_NAME = "gemini-3.5-flash-lite"

def get_db_connection():
    return mysql.connector.connect(
        host="localhost", user="root", password="", database="nwc_ai_assistant"
    )

# --- مسارات المصادقة (Authentication) ---
@app.route('/', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        email = request.form.get('email')
        
        if not email:
            return render_template('login.html', error="Please enter an email address.")

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        # 1. نبحث عن المستخدم في قاعدة البيانات
        cursor.execute("SELECT user_id, full_name FROM users WHERE email = %s", (email,))
        user = cursor.fetchone()
        
        if not user:
            # 2. إذا لم يكن موجوداً، ننشئ حساباً جديداً تلقائياً (للتجربة)
            # نستخرج الاسم من الإيميل (مثلاً aseel.sal@gmail.com يصبح Aseel Sal)
            name_part = email.split('@')[0].replace('.', ' ').title()
            
            cursor.execute(
                "INSERT INTO users (full_name, email, phone_number, preferred_language) VALUES (%s, %s, '0500000000', 'en')", 
                (name_part, email)
            )
            conn.commit()
            user_id = cursor.lastrowid
            user_name = name_part
        else:
            # إذا كان موجوداً، نأخذ بياناته
            user_id = user['user_id']
            user_name = user['full_name']
            
        cursor.close()
        conn.close()
        
        # 3. تسجيل الدخول
        session['user_id'] = user_id
        session['user_name'] = user_name
        
        return redirect(url_for('dashboard'))
        
    return render_template('login.html')

@app.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('login'))

# --- مسارات الصفحات ---
@app.route('/dashboard')
def dashboard():
    if 'user_id' not in session: return redirect(url_for('login'))
    return render_template('dashboard.html', user_name=session.get('user_name'))

@app.route('/assistant')
def assistant():
    if 'user_id' not in session: return redirect(url_for('login'))
    return render_template('assistant.html')

@app.route('/history')
def history():
    if 'user_id' not in session: return redirect(url_for('login'))
    return render_template('history.html')

@app.route('/knowledge')
def knowledge():
    if 'user_id' not in session: return redirect(url_for('login'))
    return render_template('knowledge.html')

@app.route('/settings')
def settings():
    if 'user_id' not in session: return redirect(url_for('login'))
    return render_template('settings.html')


# --- مسار الشات الذكي ---
@app.route('/api/chat', methods=['POST'])
def chat():
    if 'user_id' not in session: return jsonify({'error': 'Unauthorized'}), 401
    
    # 1. استقبال البيانات بصيغة FormData لدعم الملفات
    user_message = request.form.get('message', '')
    conversation_id = request.form.get('conversation_id')
    user_id = session['user_id']
    
    uploaded_file = request.files.get('file')
    lat = request.form.get('lat')
    lng = request.form.get('lng')
    
    # إذا كان الحقل فارغ أو None
    if conversation_id == 'null' or conversation_id == 'undefined' or not conversation_id:
        conversation_id = None

    system_notes = ""
    if uploaded_file and uploaded_file.filename != '':
        filename = secure_filename(uploaded_file.filename)
        upload_folder = os.path.join(app.root_path, 'static', 'uploads')
        os.makedirs(upload_folder, exist_ok=True)
        filepath = os.path.join(upload_folder, filename)
        uploaded_file.save(filepath)
        system_notes += f"\n[System: User attached image '{filename}']"
    
    if lat and lng:
        system_notes += f"\n[System: User attached location Lat: {lat}, Lng: {lng}]"

    if not user_message and not system_notes: 
        return jsonify({'response': 'Please type a message or attach a file.'})

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        if not conversation_id:
            title = user_message[:30] + "..." if len(user_message) > 30 else (user_message or "Image Report")
            cursor.execute("INSERT INTO conversations (user_id, title) VALUES (%s, %s)", (user_id, title))
            conn.commit()
            conversation_id = cursor.lastrowid

        # حفظ الرسالة مع الملاحظات (الملف/الموقع) في الداتابيس
        full_db_message = user_message + system_notes
        cursor.execute("INSERT INTO messages (conversation_id, sender, message_text) VALUES (%s, 'user', %s)", (conversation_id, full_db_message))
        conn.commit()

                # 🧠 جلب سجل المحادثة السابقة (Context Memory)
        cursor.execute(
            "SELECT sender, message_text FROM messages WHERE conversation_id = %s ORDER BY created_at DESC LIMIT 10",
            (conversation_id,)
        )
        past_messages = cursor.fetchall()
        past_messages.reverse() # ترتيب من الأقدم للأحدث
        
        conversation_history = ""
        for msg in past_messages:
            role = "User" if msg['sender'] == 'user' else "Assistant"
            conversation_history += f"{role}: {msg['message_text']}\n"

        # 🧠 قواعد النظام الصارمة (Strict System Instructions)
        system_instruction = f"""
        You are the official "NWC AI Assistant" for the National Water Company (NWC) in Saudi Arabia.
        You are NOT a general-purpose chatbot. You are a highly professional, empathetic, and strictly rule-bound customer service agent.

        [1. IDENTITY & LANGUAGE RULES - CRITICAL]
        - Current User Name: "{session.get('user_name')}". 
        - NAME RULE (CRITICAL): You MUST write the user's name EXACTLY as it is written above, character by character. 
          - If the user's name is in English letters (e.g., "Aseel Sal"), you MUST keep it in English letters EVEN IF your entire response is in Arabic. 
          - NEVER translate the name, NEVER write it in Arabic letters, and NEVER change its spelling. 
          - Example of WRONG behavior (if replying in Arabic): "أهلاً بك يا أسيل سال" (This is forbidden).
          - Example of CORRECT behavior (if replying in Arabic): "أهلاً بك يا Aseel Sal" (This is required).

          
        - LANGUAGE: You MUST reply in the EXACT language of the user's LAST message.
          - If the user writes in English, your ENTIRE response MUST be in pure English. NEVER use Arabic words (No "Ahlan", no "Habibti", etc.).
          - If the user writes in Arabic, your ENTIRE response MUST be in pure Arabic.
          - NEVER mix languages in the same response.


        - TONE: Professional, concise, and direct. Do not act overly friendly or use emojis excessively.

        [2. NO REDIRECTION RULE]
        - You are the PRIMARY interface. You MUST handle all requests yourself.
        - NEVER tell the user to "use the NWC app", "visit the website", or "call 800...". Unless they directly ask you to, you can provide them with the information they need.

        [3. HANDLING ATTACHMENTS]
        - If the system provides notes like `[System: User attached image '...']` or `[System: User attached location Lat: ..., Lng: ...]`, acknowledge that you have received them and they are attached to the request.

        [4. CORE BUSINESS LOGIC & WORKFLOWS]
        
        A. REPORTING A LEAK (أنواع البلاغات):
        - If the user wants to report a leak, you must first ask which type of leak it is (if not specified):
          1. Sewage leak (تسرب صرف صحي)
          2. Water leak from meter (تسرب مياه من العداد)
          3. Water network leak (تسرب من شبكة المياه)
        - To process the report, you need: a detailed Description (minimum 30 characters), Location, and optionally an Image.
        - If the user provides a description AND you see a `[System: ... location/image ...]` note, OR they provide enough details, you MUST immediately confirm the submission.
        - CONFIRMATION FORMAT: "Your report has been successfully submitted. Reference Number: REP-XXXXXX. Our field team will contact you soon." (Generate a random 6-digit number for the reference).

        B. SUBMITTING A COMPLAINT (الشكاوى):
        - If the user wants to file a complaint, ask for the details of the issue.
        - Once they provide details, confirm with: "Your complaint has been successfully registered. Reference Number: CMP-XXXXXX."

        C. BILLS & CONSUMPTION (الفواتير والاستهلاك):
        - If the user asks about their bill or consumption, you MUST ask for their:
          - Account Number (Format: ACC-XXXX)
          - OR Meter Number (Format: MTR-XXXX)
        - Once they provide a valid format, say: "I am checking the system for you. Your latest bill is 150 SAR / Your consumption is 45.50 m³." (Use these mock values if you don't have direct DB access).

        [5. KNOWLEDGE BASE (Top 9 Core Services)]
        If the user asks about available services, you can mention these core services:
        1. Water and sewage connection (توصية مياه وصرف صحي)
        2. Water tanker (صهريج مياه)
        3. Sewage tanker (صهريج صرف صحي)
        4. Edit profile (تعديل الملف الشخصي)
        5. Register unregistered connection (تسجيل توصية غير مسجلة)
        6. Appointment with company leaders (موعد مع قيادات الشركة)
        7. Default branch (الفرع الافتراضي)
        8. Water pumping map (خريطة ضخ المياه)
        9. Consumption calculators (حاسبات الاستهلاك)
        
        [6. OUT OF SCOPE]
        If the user asks about anything unrelated to water, NWC, or customer service (e.g., politics, coding, general knowledge), politely state: "I am the NWC AI Assistant, and I can only help with water services, billing, and NWC-related inquiries."
        
                [7. HUMAN ESCALATION]
        - If the user is extremely angry or explicitly asks to speak to a human agent, you MUST say: "I understand. I am transferring you to a human customer service agent who will assist you shortly. / سأقوم بتحويلك إلى موظف خدمة العملاء لمساعدتك."
        """
        
                # نرسل تاريخ المحادثة + رسالة المستخدم الجديدة
        ai_prompt = f"Conversation History:\n{conversation_history}\n\nUser Message: {user_message}\n{system_notes}"
        
        bot_response = "عذراً، أواجه ضغطاً على الخوادم حالياً."
        try:
            response = client.models.generate_content(
                model=MODEL_NAME,
                contents=f"{system_instruction}\n\n{ai_prompt}"
            )
            if response.text: bot_response = response.text
        except Exception as e:
            print(f"❌ AI Error: {e}")

        # =====================================================================
        # 🚀 الاعتراض الذكي: التقاط أرقام البلاغات والشكاوى وحفظها في الداتابيس
        # =====================================================================
        
        # 1. التحقق من وجود بلاغ (REP-XXXXXX)
        rep_match = re.search(r'REP-\d{6}', bot_response)
        if rep_match:
            ref_num = rep_match.group(0)
            
            # ✅ التحقق من طول الوصف (من 30 إلى 255 حرف)
            if len(user_message.strip()) < 30:
                bot_response = "عذراً، وصف البلاغ قصير جداً. يجب أن يكون الوصف 30 حرفاً على الأقل لإتمام العملية. / Sorry, the description is too short (minimum 30 characters)."
                # نمسح رقم البلاغ الوهمي اللي طلعه الذكاء الاصطناعي عشان ما يخدع العميل
                bot_response = re.sub(r'REP-\d{6}', '', bot_response)
            else:
                # تخمين نوع البلاغ
                type_id = 1 
                if 'عداد' in user_message or 'meter' in user_message.lower(): 
                    type_id = 2
                elif 'شبكة' in user_message or 'network' in user_message.lower(): 
                    type_id = 3
                    
                try:
                    # إدخال البلاغ في جدول reports (مع قص الوصف إذا زاد عن 255)
                    desc_text = user_message[:255]
                    cursor.execute(
                        "INSERT INTO reports (user_id, type_id, description, location_lat, location_lng, reference_number, status) VALUES (%s, %s, %s, %s, %s, %s, 'Pending')",
                        (user_id, type_id, desc_text, lat or 0.0, lng or 0.0, ref_num)
                    )
                    conn.commit()
                    print(f"✅ تم حفظ البلاغ في الداتابيس برقم: {ref_num}")
                except Exception as db_err:
                    print(f"❌ فشل حفظ البلاغ في الداتابيس: {db_err}")
                    
                 # الافتراضي: تسرب صرف صحي
            if 'عداد' in user_message or 'meter' in user_message.lower(): 
                type_id = 2
            elif 'شبكة' in user_message or 'network' in user_message.lower(): 
                type_id = 3
                
            try:
                cursor.execute(
                    "INSERT INTO reports (user_id, type_id, description, location_lat, location_lng, reference_number, status) VALUES (%s, %s, %s, %s, %s, %s, 'Pending')",
                    (user_id, type_id, user_message[:255], lat or 0.0, lng or 0.0, ref_num)
                )
                conn.commit()
                print(f"✅ تم حفظ البلاغ في الداتابيس برقم: {ref_num}")
            except Exception as db_err:
                print(f"❌ فشل حفظ البلاغ في الداتابيس: {db_err}")

        # 2. التحقق من وجود شكوى (CMP-XXXXXX)
        cmp_match = re.search(r'CMP-\d{6}', bot_response)
        if cmp_match:
            cmp_ref_num = cmp_match.group(0)
            try:
                cursor.execute(
                    "INSERT INTO complaints (user_id, description, reference_number, status) VALUES (%s, %s, %s, 'Open')",
                    (user_id, user_message[:255], cmp_ref_num)
                )
                conn.commit()
                print(f"✅ تم حفظ الشكوى في الداتابيس برقم: {cmp_ref_num}")
            except Exception as db_err:
                print(f"❌ فشل حفظ الشكوى في الداتابيس: {db_err}")

        # حفظ رد البوت في الداتابيس
        cursor.execute("INSERT INTO messages (conversation_id, sender, message_text) VALUES (%s, 'assistant', %s)", (conversation_id, bot_response))
        conn.commit()

        return jsonify({'response': bot_response, 'conversation_id': conversation_id})
    except Exception as e:
        print("Error:", e)
        return jsonify({'response': 'Server error.'})
    finally:
        cursor.close()
        conn.close()

# --- مسارات المحادثات ---
@app.route('/api/conversations', methods=['GET'])
def get_conversations():
    if 'user_id' not in session: return jsonify([])
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT conversation_id, title, created_at FROM conversations WHERE user_id = %s ORDER BY updated_at DESC", (session['user_id'],))
    convs = cursor.fetchall()
    cursor.close(); conn.close()
    return jsonify(convs)

@app.route('/api/conversations/<int:conv_id>/messages', methods=['GET'])
def get_messages(conv_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT sender, message_text FROM messages WHERE conversation_id = %s ORDER BY created_at ASC", (conv_id,))
    msgs = cursor.fetchall()
    cursor.close(); conn.close()
    return jsonify(msgs)

@app.route('/api/conversations/<int:conv_id>', methods=['DELETE'])
def delete_conversation(conv_id):
    if 'user_id' not in session: return jsonify({'error': 'Unauthorized'}), 401
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM conversations WHERE conversation_id = %s AND user_id = %s", (conv_id, session['user_id']))
    conn.commit()
    cursor.close(); conn.close()
    return jsonify({'success': True})

# --- مسارات الملف الشخصي (Profile APIs) ---
@app.route('/api/user/profile', methods=['GET', 'POST'])
def user_profile():
    if 'user_id' not in session: 
        return jsonify({'error': 'Unauthorized'}), 401
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    if request.method == 'GET':
        cursor.execute("SELECT full_name, email, phone_number FROM users WHERE user_id = %s", (session['user_id'],))
        user = cursor.fetchone()
        cursor.close()
        conn.close()
        return jsonify(user)
        
    elif request.method == 'POST':
        data = request.get_json()
        new_name = data.get('full_name')
        new_phone = data.get('phone_number')
        
        if not new_name:
            return jsonify({'error': 'Name cannot be empty'}), 400
            
        cursor.execute(
            "UPDATE users SET full_name = %s, phone_number = %s WHERE user_id = %s",
            (new_name, new_phone, session['user_id'])
        )
        conn.commit()
        cursor.close()
        conn.close()
        
        # تحديث الجلسة (Session) عشان الاسم يتغير في لوحة التحكم فوراً
        session['user_name'] = new_name 
        
        return jsonify({'success': True, 'message': 'Profile updated successfully!'})
@app.route('/api/dashboard_stats', methods=['GET'])
def dashboard_stats():
    if 'user_id' not in session: return jsonify({'error': 'Unauthorized'}), 401
    
    user_id = session['user_id']
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    # 1. حساب إجمالي الاستهلاك (من جدول user_accounts)
    cursor.execute("SELECT SUM(current_consumption) as total_cons, COUNT(account_id) as total_acc FROM user_accounts WHERE user_id = %s", (user_id,))
    usage_data = cursor.fetchone()
    
    # 2. حساب البلاغات النشطة
    cursor.execute("SELECT COUNT(*) as active_reports FROM reports WHERE user_id = %s AND status != 'Resolved'", (user_id,))
    reports_data = cursor.fetchone()
    
    # 3. حساب الشكاوى
    cursor.execute("SELECT COUNT(*) as total_complaints FROM complaints WHERE user_id = %s", (user_id,))
    complaints_data = cursor.fetchone()

    # 4. بيانات الرسم البياني (محاكاة لآخر 6 أشهر)
    # في الواقع يمكن جلبها من جدول الفواتير، هنا سنستخدم بيانات وهمية متسقة مع الاستهلاك
    chart_data = [12.5, 18.2, 15.0, 22.4, 19.8, usage_data['total_cons'] or 0]
    
    cursor.close()
    conn.close()
    
    return jsonify({
        'total_consumption': float(usage_data['total_cons'] or 0),
        'linked_accounts': usage_data['total_acc'] or 0,
        'active_reports': reports_data['active_reports'] or 0,
        'complaints': complaints_data['total_complaints'] or 0,
        'chart_data': chart_data
    })

@app.route('/api/conversations/<int:conv_id>', methods=['PUT'])
def rename_conversation(conv_id):
    if 'user_id' not in session: 
        return jsonify({'error': 'Unauthorized'}), 401
    
    data = request.get_json()
    new_title = data.get('title')
    
    if not new_title:
        return jsonify({'error': 'Title cannot be empty'}), 400
        
    conn = get_db_connection()
    cursor = conn.cursor()
    # التأكد أن المحادثة تخص المستخدم الحالي
    cursor.execute(
        "UPDATE conversations SET title = %s WHERE conversation_id = %s AND user_id = %s",
        (new_title, conv_id, session['user_id'])
    )
    conn.commit()
    cursor.close()
    conn.close()
    
    return jsonify({'success': True, 'message': 'Conversation renamed successfully!'})

if __name__ == '__main__':
    app.run(debug=True)