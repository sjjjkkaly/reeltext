# ReelText Keyword Mapping & SEO Architecture

Canonical Domain: `https://reeltext.jainsaiyam.in`  
Author & Creator: Saiyam Jain

> Note: No fabricated search volumes, keyword difficulty numbers, or ranking promises are included. Every page targets a distinct search intent aligned with verified ReelText capabilities.

## 1. Core & Landing Page Keyword Map

| Target URL | Primary Keyword | Secondary / Supporting Keywords | Search Intent | Title Tag | H1 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/` | Free AI Auto Caption Generator | auto captions for videos, Hindi English Hinglish video captions | Commercial / Transactional tool discovery | `Free AI Auto Caption Generator Online \| ReelText` | `Free AI Auto Caption Generator for Videos` |
| `/ai-caption-generator` | AI Video Caption Generator | AI subtitle generator, browser caption AI | Tool comparison & workflow | `AI Video Caption Generator Online Free \| ReelText` | `AI Video Caption Generator Built for Fast Creator Workflows` |
| `/free-auto-caption-generator` | Free Auto Caption Generator | best free auto caption generator online, no watermark subtitles | Zero-cost tool seekers | `Free Auto Caption Generator Without Watermarks \| ReelText` | `Free Auto Caption Generator Without Watermarks or Subscriptions` |
| `/hindi-subtitle-generator` | Hindi Subtitle Generator | Hindi auto captions, free AI tool to generate Hindi subtitles | Language-specific Devanagari Hindi workflow | `Hindi Subtitle Generator Online Free (Devanagari AI) \| ReelText` | `Hindi Subtitle Generator with Devanagari Script Support` |
| `/hinglish-caption-generator` | Hinglish Caption Generator | Hinglish subtitles generator, generate Hinglish captions for Reels | Code-switched Indian Hinglish creators | `Hinglish Caption Generator for Reels & Shorts \| ReelText` | `Hinglish Caption Generator That Preserves Natural Code-Switching` |
| `/english-subtitle-generator` | English Subtitle Generator | punctuated English captions, SRT VTT generator | English tutorial/podcast subtitling | `English Subtitle Generator Online Free \| ReelText` | `English Subtitle Generator for Tutorials, Podcasts & Shorts` |
| `/instagram-reels-caption-generator` | Instagram Reels Caption Generator | AI captions for Instagram Reels, add stylish captions to Instagram Reels | 9:16 Instagram Reels creators | `Instagram Reels Caption Generator (9:16 Trending Styles) \| ReelText` | `Instagram Reels Caption Generator with 9:16 Trending Styles` |
| `/youtube-shorts-caption-generator` | YouTube Shorts Caption Generator | Shorts subtitles maker, Shorts SRT export | YouTube Shorts & horizontal creators | `YouTube Shorts Caption Generator Free \| ReelText` | `YouTube Shorts Caption Generator for Faster Retention & Reach` |
| `/video-to-text-generator` | Video to Text Generator | convert video speech into text automatically, free video transcription tool | Speech-to-text / transcript extraction | `Free Video to Text Generator Online (Audio to Transcript) \| ReelText` | `Video to Text Generator for Clean, Time-Coded Transcripts` |
| `/automatic-subtitle-generator` | Automatic Subtitle Generator | automatic video subtitles, generate subtitles without manually typing | Timeline subtitle generation | `Automatic Subtitle Generator Online Free \| ReelText` | `Automatic Subtitle Generator with Timeline & Word-Level Sync` |
| `/video-caption-maker` | Video Caption Maker | online caption generator, add subtitles to videos online, custom subtitle styles | Style & typography customization | `Online Video Caption Maker with 10 Viral Templates \| ReelText` | `Online Video Caption Maker with Custom Fonts, Colors & Motion` |

## 2. Blog & Long-Tail Content Map (`/blog` & `/guides`)

| Target URL | Target Topic / Long-Tail Query | Linked Tool Landing Pages |
| :--- | :--- | :--- |
| `/blog/how-to-add-automatic-captions-to-instagram-reels-free` | How to automatically add captions to Instagram Reels free | `/instagram-reels-caption-generator`, `/free-auto-caption-generator` |
| `/blog/best-free-ai-caption-generators-for-videos` | Best free AI caption generators comparison | `/ai-caption-generator`, `/free-auto-caption-generator` |
| `/blog/how-to-generate-hindi-subtitles-automatically` | Free AI tool to generate Hindi subtitles | `/hindi-subtitle-generator`, `/automatic-subtitle-generator` |
| `/blog/how-to-create-hinglish-captions-for-instagram-reels` | Generate Hinglish captions for Instagram Reels | `/hinglish-caption-generator`, `/instagram-reels-caption-generator` |
| `/blog/how-to-add-subtitles-to-youtube-shorts` | How to add subtitles to YouTube Shorts | `/youtube-shorts-caption-generator`, `/video-caption-maker` |
| `/blog/why-video-captions-are-important-for-content-creators` | Benefits of subtitles for creator retention & accessibility | `/ai-caption-generator`, `/youtube-shorts-caption-generator` |
| `/blog/how-to-convert-video-speech-into-text-using-ai` | Convert video speech into text automatically | `/video-to-text-generator`, `/english-subtitle-generator` |
| `/blog/how-to-create-professional-video-subtitles` | How to create professional video subtitles (pacing, SRT, VTT) | `/automatic-subtitle-generator`, `/video-caption-maker` |
| `/blog/hindi-vs-hinglish-captions-which-should-you-use` | Hindi Devanagari vs Roman Hinglish comparison | `/hindi-subtitle-generator`, `/hinglish-caption-generator` |
| `/blog/how-to-make-reels-more-accessible-with-subtitles` | Accessible Reels captioning & contrast practices | `/instagram-reels-caption-generator`, `/english-subtitle-generator` |
| `/blog/how-to-add-stylish-captions-to-videos` | Add stylish Hormozi, Karaoke, Neon captions to videos | `/video-caption-maker`, `/instagram-reels-caption-generator` |
| `/blog/how-to-generate-english-subtitles-automatically` | How to generate English subtitles from video | `/english-subtitle-generator`, `/automatic-subtitle-generator` |

## 3. Indexing & Crawl Separation

- **Indexable (`index, follow`)**: Homepage (`/`), 10 SEO landing pages, `/blog` & 12 `/blog/:slug` articles, `/guides` & 2 guide pages, `/how-it-works`, `/about`, `/contact`, `/privacy-policy`, `/terms-and-conditions`, `/disclaimer`.
- **Non-indexable (`noindex, follow`)**: `/dashboard`, `/upload`, `/editor`, `/editor/:projectId`, `/export`, `/export/:projectId` so user projects and temporary client workspaces are never indexed while internal CTAs remain crawlable.
- **404 Page (`noindex, nofollow`)**: Unknown URLs render `NotFoundPage` cleanly instead of soft-redirecting to `/`.
- **Canonical Duplicates Redirected**: `/privacy` -> `/privacy-policy`, `/terms` -> `/terms-and-conditions`, trailing slashes stripped via `vercel.json`.
