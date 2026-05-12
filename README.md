# InTrack 👻

Welcome to **InTrack**! This is a simple, local application to help you track your internship applications, extract details from your resumes, and automatically generate and schedule follow-up emails using AI.

## 🚀 Quick Start Guide

### Prerequisites
1. You must have **Node.js** installed on your computer. 
   - [Download Node.js here](https://nodejs.org/) (Download the "LTS" version).
2. Make sure you have extracted this folder from the `.zip` file. Do not run it from inside the `.zip` preview.

### Initial Installation & Running the App
1. Inside this folder, double-click the **`start.bat`** file (if you are on Mac/Linux, run `start.sh` in your terminal).
2. A black terminal window will open. Because it's your first time, it will automatically download the necessary dependencies (this takes 1-2 minutes).
3. Once finished, it will set up your local database and automatically open the app in your browser at `http://localhost:3000`.

### How to Run it Next Time?
**Exactly the same way!** Just double-click **`start.bat`**. 
The script is smart enough to know you already installed everything, so it will skip the installation and boot up the app instantly. Keep the terminal window open as long as you want to use the app.

---

## ⚙️ Setting Up Your Credentials
To use the AI email generator and the automated morning reminders, you need to add your credentials. All of your credentials are saved securely in your *local* database on your computer.

1. Open the app (`http://localhost:3000`).
2. Click the **⚙️ Settings** icon in the top right corner.
3. **Gemini API Key:** 
   - Get a free API key from Google AI Studio.
   - Paste it into the Gemini API Key box.
4. **Email Nudges (SMTP):**
   - InTrack sends emails using your Gmail account.
   - **Important:** Google does not allow you to use your regular Gmail password. You must generate an **App Password**.
   - Go to your [Google Account Security](https://myaccount.google.com/security).
   - Ensure **2-Step Verification** is ON.
   - Search for **App Passwords** and create a new one (call it "InTrack").
   - Paste the 16-character code into the "SMTP App Password" box in the Settings menu.
5. Click **Save Settings**.

You are all set! Add your first application to get started.
