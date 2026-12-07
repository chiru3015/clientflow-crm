import json
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONFIG = os.path.join(BASE, "config.json")
OUT = os.path.join(BASE, "assets", "titles", "captions.ass")

with open(CONFIG, "r", encoding="utf-8") as f:
    config = json.load(f)

starts = {}
cursor = 0.0
for scene in config["scenes"]:
    starts[scene["id"]] = cursor
    cursor += float(scene["duration"])
TOTAL = cursor

sections = [
    ("dashboard", "01 | DASHBOARD OVERVIEW", 25.3, 46.8),
    ("customers", "02 | CUSTOMER MANAGEMENT", 47.3, 68.8),
    ("activities_leads", "03 | ACTIVITIES & LEADS", 69.3, 98.8),
    ("reports_settings", "04 | REPORTS & SETTINGS", 99.3, 126.8),
    ("mobile", "05 | RESPONSIVE DESIGN", 127.3, 141.8),
    ("conclusion", "06 | TECHNOLOGY & CONCLUSION", 142.3, 180.8),
]

captions = [
    (8.0, 12.5, "Live application walkthrough"),
    (13.0, 17.5, "Demo login | Admin role"),
    (18.0, 24.5, "Dashboard overview"),
    (25.6, 31.4, "Business KPIs at a glance"),
    (32.0, 38.4, "Customer growth and lead conversion charts"),
    (39.0, 46.4, "Recent activities and pending follow-ups"),
    (47.6, 53.4, "Customer management | search, filter and sort"),
    (54.0, 59.4, "Dedicated customer profiles"),
    (60.0, 64.4, "Add new customer records"),
    (65.0, 68.5, "Contact details, notes and interaction history"),
    (69.6, 76.0, "Activity log | calls, emails and meetings"),
    (76.5, 82.5, "Chronological interaction timeline"),
    (83.0, 89.0, "Lead pipeline from new to qualified"),
    (89.5, 95.0, "Lead status updates and conversion"),
    (95.5, 98.5, "Converted leads become customer records"),
    (99.6, 105.0, "Reports and business analytics"),
    (105.5, 111.5, "Lead conversion report"),
    (112.0, 118.0, "Export to CSV, Excel or PDF"),
    (118.5, 124.0, "Settings and data management"),
    (124.5, 126.8, "Dark mode preference"),
    (127.6, 133.0, "Responsive mobile layout"),
    (133.5, 141.5, "Mobile dashboard, navigation and customer list"),
    (142.6, 148.5, "HTML5 | CSS3 | JavaScript"),
    (149.0, 154.5, "LocalStorage persistence | Chart.js analytics"),
    (155.0, 160.0, "GitHub repository and live deployment"),
    (161.0, 168.0, "Thank you for watching"),
    (168.5, 180.4, "ClientFlow CRM | Data Alcott Systems | WD-CRM-001"),
]


def ts(seconds):
    seconds = max(0.0, seconds)
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    secs = seconds % 60
    return f"{hours}:{minutes:02d}:{secs:05.2f}"


header = """[Script Info]
Title: ClientFlow CRM Demo Captions
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Section,Segoe UI,27,&H00C7D2FE,&H000000FF,&H00111827,&H80000000,-1,0,0,0,100,100,2,0,1,1,0,9,64,64,30,1
Style: Caption,Segoe UI,33,&H00FFFFFF,&H000000FF,&H00111827,&H80000000,0,0,0,0,100,100,0,0,1,2,0,2,120,120,68,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""

lines = [header]
for _, label, start, end in sections:
    lines.append(f"Dialogue: 0,{ts(start)},{ts(end)},Section,,0,0,0,,{{\\fad(500,500)}}{label}\n")

for start, end, text in captions:
    if end > TOTAL:
        end = TOTAL
    lines.append(f"Dialogue: 0,{ts(start)},{ts(end)},Caption,,0,0,0,,{{\\fad(350,350)}}{text}\n")

with open(OUT, "w", encoding="utf-8") as f:
    f.writelines(lines)

print(f"Created {OUT}")
print(f"Timeline total: {TOTAL:.2f}s")
for scene in config["scenes"]:
    print(f"  {scene['id']:20s} {starts[scene['id']]:7.2f}s + {float(scene['duration']):6.2f}s")
