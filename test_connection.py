import mysql.connector

try:
    # الاتصال بقاعدة البيانات (XAMPP) - الباسورد فارغ افتراضياً
    mydb = mysql.connector.connect(
        host="localhost",
        user="root",
        password="",
        database="nwc_ai_assistant"
    )

    if mydb.is_connected():
        print("✅ تم الاتصال بقاعدة البيانات بنجاح!")
        
        cursor = mydb.cursor()
        cursor.execute("SELECT full_name, email FROM users")
        results = cursor.fetchall()
        
        print("\n--- قائمة المستخدمين من الداتابيس ---")
        for row in results:
            print(f"الاسم: {row[0]} | الإيميل: {row[1]}")

except Exception as e:
    print("❌ حدث خطأ في الاتصال:", e)