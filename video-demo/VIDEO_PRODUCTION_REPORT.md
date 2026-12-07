# ClientFlow CRM Demo Video - Production Report

Generated automatically after final encode and verification.

## Deliverables

- `output\ClientFlow_CRM_Demo_Final.mp4` — 13.49 MB
- `output\ClientFlow_CRM_Demo_Silent.mp4` — 9.22 MB
- `output\ClientFlow_CRM_Narration.mp3` — 4.15 MB
- `output\ClientFlow_CRM_Background_Music.mp3` — 4.15 MB
- `output\ClientFlow_CRM_Thumbnail.jpg` — 0.08 MB

## Final video properties

- Duration: **181.23 s** (3:01.23)
- File size: **13.49 MB**
- Resolution: **1920x1080**
- Frame rate: **30/1**
- Video codec: **H.264 / h264**
- Audio codec: **AAC / aac**, 2 channels, 48000 Hz
- Duration in 3–5 minute range: **PASS**
- Resolution 1920×1080: **PASS**
- Frame rate 30 FPS: **PASS**
- Requested codecs: **PASS**

## Audio measurements

- Narration MP3 mean/max: **-24.7 dB / -7.1 dB**
- Background music MP3 mean/max: **-12.6 dB / -2.1 dB**
- Final mix mean/max sample level: **-21.5 dB / -4.1 dB**
- Target: voice clearly above music, music quiet, no sample clipping above 0 dBFS.

## Publication status

- GitHub repository HTTP status: **200** (`https://github.com/chiru3015/clientflow-crm`)
- Live application HTTP status: **200** (`https://clientflow-crm-navy.vercel.app`)
- YouTube upload: **pending manual upload**. The owner must review the final video and publish it; no automatic upload was performed.
- Thumbnail dimensions: **1280x720**

## QA checks

- Full decode verification: **PASS**
- Black gaps detected (>=0.5 s): **0**
- Longest silence >=1.5 s: **1.58 s**
- Browser recording source: Playwright automation against the live Vercel deployment (1920×1080, 30 FPS target).
- Narration voice: Microsoft Edge TTS `en-IN-NeerjaNeural` (Indian English, female).
- Background music: original generated corporate ambient bed (`scripts/prepare_music.py`), royalty-free, no external license needed.
- Captions: burned-in ASS subtitles with section labels and concise captions.

## Representative frame checks (OCR)

| Section | Time | Recognized text | Required terms found |
|---|---:|---|---|
| opening | 4.0s | ClientFlow CRM CUSTOMER MANAGEMENT SYSTEM PROJECT DEMONSTRATION CLIENTFLOW CRM A modern, frontend-only custome | clientflow crm, wd crm 001, das crm 001 |
| dashboard | 30.0s | ClientF10w CRM Customer Management MAIN 00 Dashboard Customers O Leads p Activities Ill Reports ADMINISTRATION | dashboard, total customers, lead conversion |
| customers | 55.0s | ClientFlow CRM Customer Management MAIN 00 Dashboard Customers O Leads p Activities Ill Reports ADMINISTRATION | customers, search |
| activities_leads | 82.0s | ClientF10w CRM CF Customer Management MAIN 00 Dashboard Customers O Leads p Activities Ill Reports ADMINISTRAT | activities, leads |
| reports_settings | 110.0s | ClientF10w CRM Customer Management MAIN 00 Dashboard Customers O Leads p Activities Ill Reports ADMINISTRATION | reports, settings |
| mobile | 135.0s | Customers Manage customer records Customers Manage customer records, contacts, and 05 / RESPONSIVE DESIGN 2 RE | dashboard, customers |
| closing | 170.0s | 06 / TECHNOLOGY & CONCLUSION THANK YOU FOR WATCHING CLIENTFLOW CRM Customer Management System • Data Alcott Sy | thank you, github, clientflow crm, vercel app |

## Known limitations

- The final video and audio were not listened to by a human during this automated run; audio quality statements are based on measured levels only.
- Captions were verified with OCR; minor OCR misreads of small UI text can occur.
- GitHub and live URLs are shown on the closing slide and metadata; both URLs were checked for public HTTP access during verification.
- The app is frontend-only; the demo uses simulated authentication and LocalStorage. No real backend, database, email delivery or production auth is claimed.
- Music is algorithmically generated with FFmpeg/NumPy rather than a downloaded commercial track; it is original and license-free for this submission.
