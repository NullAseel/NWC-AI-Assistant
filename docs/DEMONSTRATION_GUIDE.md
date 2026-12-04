# NWC AI Assistant - Demonstration Guide
*For the University Evaluation Committee*

## 1. Login & Bilingual Support
- Open `http://127.0.0.1:5000`.
- Show the login page. Toggle the language between AR and EN to demonstrate real-time translation.
- Log in using any email (e.g., `ahmed.m@example.com`). The system auto-creates a profile if it doesn't exist.

## 2. Dynamic Dashboard
- Point out the dynamic statistics (Total Consumption, Linked Accounts).
- Highlight the **Chart.js Line Chart** showing consumption over the last 6 months (data fetched from the database).

## 3. Interactive Quick Actions (UX)
- Click **"Pay Water Bill"**.
- Explain to the committee: *"Notice how the system redirects to the chat page and automatically sends the prompt 'How can I pay my water bill?' to save the user time."*

## 4. AI Chatbot (NLP & Intent Detection)
- Ask in English: *"I want to report a leak."*
- Follow up in Arabic: *"تسرب من العداد"* (To show context memory).
- Upload an image and click the Map icon to attach a location.
- Point out the AI provides a Reference Number (`REP-XXXXXX`).
- **Database Proof:** Open phpMyAdmin and show the report saved in the `reports` table.

## 5. Chat History
- Go to "Chat History" page.
- Show the saved conversation, demonstrate the **Search**, **Rename**, and **Delete** features.

## 6. Knowledge Hub
- Open the Knowledge Hub.
- Show the bilingual cards, search bar, and accordion FAQs. Click "Ask AI Assistant" to show integration.

## 7. Settings & Profile
- Go to Settings. Change the user's name.
- Refresh the page and show that the name updated in the Sidebar and Dashboard.