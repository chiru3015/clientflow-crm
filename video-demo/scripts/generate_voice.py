import asyncio
import edge_tts
import os

VOICE = "en-IN-NeerjaNeural"
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "narration")

SEGMENTS = [
    ("01_opening", """Welcome to the demonstration of ClientFlow CRM, a Customer Management System developed as part of the Data Alcott Systems Web Development Internship.

This application is designed to help businesses organize customer information, manage sales leads, track interactions, and monitor customer relationships through a centralized platform."""),
    ("02_dashboard", """The dashboard provides a comprehensive overview of customer activity and business performance. It displays important statistics, customer growth, lead conversion information, recent activities, and follow-up details, giving users a clear snapshot of their CRM data."""),
    ("03_customers", """The customer management module allows users to create, update, search, filter, and manage customer records. Each customer has a dedicated profile containing contact information, company details, notes, and interaction history, making it easy to maintain complete customer records."""),
    ("04_activities_leads", """The activity module helps maintain a structured record of customer communication, including phone calls, emails, and meetings. This makes it easier to track customer engagement and maintain interaction history.

The lead management module helps organize potential customers across different sales stages, from new leads to qualified opportunities and converted customers. It also supports lead conversion into customer records."""),
    ("05_reports_settings", """The reports module provides useful insights into customer information, lead performance, and activities. Users can generate reports and export data in supported formats, including CSV, Excel, and PDF.

The application also includes user management, profile settings, role-based interface permissions, and dark mode preferences for a comfortable user experience."""),
    ("06_responsive", """ClientFlow CRM is designed with responsive layouts to support desktop, tablet, and mobile screen sizes, ensuring a consistent experience across devices."""),
    ("07_conclusion", """The application was developed using HTML5, CSS3, and JavaScript. LocalStorage provides client-side data persistence, while Chart.js supports dashboard analytics and data visualization.

This project demonstrates the implementation of a complete frontend Customer Relationship Management System. The source code is available through the public GitHub repository, and the application is deployed online.

Thank you for watching this demonstration of ClientFlow CRM."""),
]

async def generate():
    os.makedirs(OUT, exist_ok=True)
    for name, text in SEGMENTS:
        path = os.path.join(OUT, f"{name}.mp3")
        communicate = edge_tts.Communicate(text, VOICE, rate="+0%", pitch="+0Hz")
        await communicate.save(path)
        size = os.path.getsize(path)
        print(f"{name}: {size} bytes")

if __name__ == "__main__":
    asyncio.run(generate())
