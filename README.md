# NWC AI Assistant - Cooperative Training Project

## 📌 Project Overview
An intelligent, multi-page web application designed for the National Water Company (NWC) to enhance customer experience. The system leverages Artificial Intelligence (Google Gemini) to understand Arabic and English natural language, process service requests, file complaints, report leaks, and provide instant customer support.

## 🚀 Tech Stack
- **Backend:** Python (Flask), MySQL (XAMPP)
- **Frontend:** HTML5, CSS3, Bootstrap 5, Vanilla JavaScript, Chart.js
- **AI Engine:** Google Gemini API (`gemini-3.5-flash-lite`)
- **Authentication:** Session-based (Demo mode for academic evaluation)

## ✨ Key Features
- **Bilingual Interface:** Full support for Arabic (RTL) and English (LTR).
- **AI Chatbot:** Context-aware NLP assistant that detects intents (Bills, Leaks, Complaints) and maintains conversation memory.
- **Dynamic Dashboard:** Real-time statistics and Chart.js visualizations based on user data.
- **Report & Complaint Management:** Users can report leaks (with images/location) and file complaints; data is securely saved to MySQL.
- **Chat History:** Conversations are persistently stored, searchable, and renamable.
- **Knowledge Hub:** A comprehensive, searchable database of NWC services and FAQs.
- **Profile Settings:** Users can update their profile, which synchronizes with the database.

## ⚙️ How to Run the Project Locally
1. Ensure **XAMPP** is running (Apache & MySQL).
2. Create a `.env` file in the root directory and add your API key:
   `GEMINI_API_KEY=your_api_key_here`
3. Open the terminal and install dependencies:
   `pip install -r requirements.txt`
4. Start the Flask server:
   `python app.py`
5. Open your browser and navigate to: `http://127.0.0.1:5000`

## 🔒 Security
- API keys are protected using `.env` and excluded via `.gitignore`.
- SQL Injection prevention using parameterized queries.
- User sessions are isolated to prevent cross-user data leaks.

## 📚 Documentation
Detailed technical documentation and demonstration guides are available in the `/docs` folder.