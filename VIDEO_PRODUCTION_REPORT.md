# ClientFlow CRM — Final Video Production Report

**Project:** ClientFlow CRM — Customer Management System  
**Company:** Data Alcott Systems  
**Internship Task:** WD-CRM-001  
**Student Code:** DAS-CRM-001  
**Live application:** https://clientflow-crm-navy.vercel.app  
**GitHub repository:** https://github.com/chiru3015/clientflow-crm

## Final deliverables

| Deliverable | Path | Size |
|---|---|---:|
| Final demo video | `video-demo/output/ClientFlow_CRM_Demo_Final.mp4` | 13.49 MB |
| Silent demo video | `video-demo/output/ClientFlow_CRM_Demo_Silent.mp4` | 9.22 MB |
| Narration audio | `video-demo/output/ClientFlow_CRM_Narration.mp3` | 4.15 MB |
| Background music | `video-demo/output/ClientFlow_CRM_Background_Music.mp3` | 4.15 MB |
| YouTube thumbnail | `video-demo/output/ClientFlow_CRM_Thumbnail.jpg` | 0.08 MB |
| Contact sheet | `video-demo/output/ClientFlow_CRM_Demo_Contact_Sheet.jpg` | 0.06 MB |

## Verified video properties

- Duration: **3:01.23** (181.23 seconds), inside the required 3–5 minute range.
- Resolution: **1920 × 1080**.
- Frame rate: **30 FPS**.
- Video codec: **H.264**.
- Audio codec: **AAC**, 48 kHz, stereo.
- Full-file decode test: **PASS**.
- Black gaps of 0.5 seconds or longer: **0**.
- Longest silence gap: **1.58 seconds**.
- Final audio sample level: **−21.5 dB mean / −4.1 dB peak**.
- Thumbnail: **1280 × 720**.

## Source and production method

- Footage was recorded from the **live deployed application**, not from a mock or static slideshow.
- Recording tool: Playwright with Microsoft Edge.
- Narration: Microsoft Edge TTS, Indian English voice `en-IN-NeerjaNeural`.
- Music: original algorithmic corporate ambient track generated locally with NumPy and FFmpeg.
- Captions and section titles: original ASS subtitles, burned into the final video.
- Opening, closing, mobile, and thumbnail artwork: original HTML/CSS rendered with Playwright.
- Encoding and audio mixing: FFmpeg.

No OBS, subscription editor, paid stock music, or cloud video service was used.

## Publication status

- GitHub repository: **public, HTTP 200 verified**.
- Live application: **HTTP 200 verified**.
- YouTube upload: **pending manual upload by the project owner**. The final video has not been automatically uploaded to YouTube.
- Blog submission: **prepared but not submitted**. Submission requires the owner's account and permission.

Upload-ready metadata is in `video-demo/YOUTUBE_METADATA.md`.

## Honest limitations

- Authentication and roles are frontend simulations, not production security.
- All customer, lead, interaction, and user records are fictional demo data.
- There is no backend, database, real email delivery, or paid API.
- The final audio was checked by measurement, not by a human listening test in this automated run.
- Captions were spot-checked with OCR; a manual caption review is still recommended before upload.
- The GitHub repository and live site are real and public; the YouTube URL is not yet available because no upload was performed.

## Detailed reproducibility documentation

See `video-demo/README.md` for the full recording and rendering workflow, and `video-demo/VIDEO_PRODUCTION_REPORT.md` for the automated QA output.
