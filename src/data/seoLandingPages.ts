export interface SeoLandingFaq {
  question: string;
  answer: string;
}

export interface SeoLandingSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface SeoLandingPageConfig {
  slug: string;
  navLabel: string;
  targetKeyword: string;
  title: string;
  description: string;
  h1: string;
  badge: string;
  heroSummary: string;
  ctaLabel: string;
  ctaTarget: '/dashboard' | '/upload';
  visualWebp: string;
  visualFallback: string;
  visualAlt: string;
  highlightsTitle: string;
  highlights: string[];
  sections: SeoLandingSection[];
  recommendedTemplates: string[];
  faqs: SeoLandingFaq[];
  relatedSlugs: string[];
  relatedBlogSlugs: string[];
}

export const SEO_LANDING_PAGES: readonly SeoLandingPageConfig[] = [
  {
    slug: '/ai-caption-generator',
    navLabel: 'AI Caption Generator',
    targetKeyword: 'AI Video Caption Generator',
    title: 'AI Video Caption Generator Online Free | ReelText',
    description:
      'Generate automatic AI video captions in Hindi, English, and Hinglish inside your browser. Edit transcripts, pick 10 viral templates, and export MP4, SRT, or VTT.',
    h1: 'AI Video Caption Generator Built for Fast Creator Workflows',
    badge: 'AI Subtitle & Caption Engine',
    heroSummary:
      'Turn raw video speech into timed, highlighted captions without handing over monthly subscription fees or uploading large video files to remote editing servers.',
    ctaLabel: 'Launch AI Caption Studio',
    ctaTarget: '/dashboard',
    visualWebp: '/images/reeltext-studio-preview.webp',
    visualFallback: '/images/reeltext-studio-preview.png',
    visualAlt:
      'ReelText AI video caption generator studio showing local video upload, Hindi/Hinglish transcription, and MP4/SRT export',
    highlightsTitle: 'What Makes ReelText Practical for Daily Editing',
    highlights: [
      'Extracts audio locally from MP4, MOV, and WebM clips up to 200 MB / 5 minutes.',
      'Connects directly from your browser to your own free Google Gemini or OpenAI API key.',
      'Generates word-level timing arrays for live karaoke and punchy creator highlights.',
      'Renders final MP4 videos locally via WebCodecs & FFmpeg.wasm with zero watermarks.',
    ],
    sections: [
      {
        heading: 'How Browser-First AI Captioning Saves Time and Keeps Footage Private',
        paragraphs: [
          'Traditional cloud caption editors upload your full multi-megabyte video file before processing even starts. ReelText flips that workflow: your video stays stored inside your browser IndexedDB workspace while only a lightweight compressed audio stream goes to your selected AI key for transcription.',
          'Once segments return with timestamps, you edit words directly next to the real-time video preview and timeline—adjusting start/end timing, font weights, colors, shadows, and outlines before exporting.',
        ],
      },
      {
        heading: 'Three Language Modes Out of the Box',
        paragraphs: [
          'Creators rarely speak in rigid dictionary sentences. ReelText supports Devanagari Hindi, crisp English punctuation, and Roman Hinglish code-switching so multilingual tutorials, commentary reels, and interviews stay authentic.',
        ],
        bullets: [
          'Roman Hinglish preserves phrases like "Guys, aaj main aapko ek amazing AI tool dikhane wala hoon."',
          'Devanagari Hindi captures formal storytelling, poetry, and educational lessons.',
          'English mode handles podcasts, SaaS walk-throughs, and international shorts.',
        ],
      },
    ],
    recommendedTemplates: ['Creator Style', 'Hormozi Style', 'Karaoke Style', 'Minimal Style'],
    faqs: [
      {
        question: 'Do I need to pay for a ReelText subscription to use the AI caption generator?',
        answer:
          'No. ReelText has no paid tiers or watermarks. You simply paste your own free-tier Google Gemini API key (or OpenAI key) in session memory.',
      },
      {
        question: 'Can I edit individual words and timestamps after AI transcription?',
        answer:
          'Yes. The Caption Editor lets you edit full segments or single words, split or merge lines, nudge timestamps, and undo or redo changes cleanly.',
      },
    ],
    relatedSlugs: [
      '/free-auto-caption-generator',
      '/automatic-subtitle-generator',
      '/hinglish-caption-generator',
      '/instagram-reels-caption-generator',
    ],
    relatedBlogSlugs: [
      'best-free-ai-caption-generators-for-videos',
      'how-to-convert-video-speech-into-text-using-ai',
    ],
  },
  {
    slug: '/free-auto-caption-generator',
    navLabel: 'Free Auto Caption Generator',
    targetKeyword: 'Free Auto Caption Generator',
    title: 'Free Auto Caption Generator Without Watermarks | ReelText',
    description:
      'Add auto captions to videos free with zero watermarks or mandatory sign-ups. Powered by your own free Gemini API key and browser MP4 rendering.',
    h1: 'Free Auto Caption Generator Without Watermarks or Subscriptions',
    badge: '100% Free-First Architecture',
    heroSummary:
      'Skip 3-video monthly limits and corner watermarks. ReelText pairs open client-side rendering with your own free AI API quota so you stay in control.',
    ctaLabel: 'Start Captioning Free',
    ctaTarget: '/upload',
    visualWebp: '/images/reeltext-studio-preview.webp',
    visualFallback: '/images/reeltext-studio-preview.png',
    visualAlt: 'Free auto caption generator interface with zero watermarks in ReelText',
    highlightsTitle: 'Included Free for Every Creator',
    highlights: [
      'No mandatory account creation or credit card requirement.',
      'All 10 trending subtitle presets unlocked from the first export.',
      'Unlimited SRT and VTT subtitle file downloads for YouTube or desktop NLEs.',
      'Full 9:16, 16:9, 1:1, and original aspect-ratio MP4 rendering locally.',
    ],
    sections: [
      {
        heading: 'Why ReelText Uses Bring-Your-Own Free AI Key Instead of Server Paywalls',
        paragraphs: [
          'Most caption apps charge steep recurring prices because they route every user through a single paid transcription backend. ReelText lets creators connect their own free-tier Google Gemini API key directly from the browser.',
          'Because ReelText neither stores your key on a server nor saves it to LocalStorage, your credentials remain strictly in active session memory and can be cleared in one click.',
        ],
      },
      {
        heading: 'Fast Local Exports Across MP4, SRT, and VTT',
        paragraphs: [
          'Whether you need hard-burned animated captions for short-form social feeds or clean external subtitle tracks for long-form uploads, ReelText generates MP4, SRT, and VTT files directly on your device.',
        ],
      },
    ],
    recommendedTemplates: ['Creator Style', 'Hormozi Style', 'Pop Style', 'Classic Style'],
    faqs: [
      {
        question: 'Are there any hidden watermarks on exported MP4 files?',
        answer:
          'No. ReelText exports clean captioned MP4 videos with no watermarks or forced branding.',
      },
      {
        question: 'What are the file size and duration limits in the browser?',
        answer:
          'To keep browser memory responsive across laptops and phones, ReelText defaults to videos up to 5 minutes long and 200 MB in MP4, MOV, or WebM format.',
      },
    ],
    relatedSlugs: [
      '/ai-caption-generator',
      '/video-caption-maker',
      '/hindi-subtitle-generator',
      '/youtube-shorts-caption-generator',
    ],
    relatedBlogSlugs: [
      'how-to-add-automatic-captions-to-instagram-reels-free',
      'best-free-ai-caption-generators-for-videos',
    ],
  },
  {
    slug: '/hindi-subtitle-generator',
    navLabel: 'Hindi Subtitle Generator',
    targetKeyword: 'Hindi Subtitle Generator',
    title: 'Hindi Subtitle Generator Online Free (Devanagari AI) | ReelText',
    description:
      'Generate accurate Hindi video subtitles in Devanagari script automatically with ReelText. Customize fonts, highlights, and export MP4 or SRT for free.',
    h1: 'Hindi Subtitle Generator with Devanagari Script Support',
    badge: 'Devanagari Hindi Recognition',
    heroSummary:
      'Transcribe spoken Hindi cleanly into readable Devanagari subtitles for educational explainers, news commentary, storytelling reels, and podcasts.',
    ctaLabel: 'Generate Hindi Subtitles',
    ctaTarget: '/upload',
    visualWebp: '/images/hindi-hinglish-captions.webp',
    visualFallback: '/images/hindi-hinglish-captions.png',
    visualAlt: 'Comparison showing spoken Hindi Devanagari and Roman Hinglish captions in ReelText',
    highlightsTitle: 'Built Specifically for Hindi Creators',
    highlights: [
      'Preserves Hindi speech directly in clean Devanagari script rather than transliterating.',
      'Word-level editing lets you refine regional idioms, names, and technical terms fast.',
      'Clean font sizing and outline controls keep matras legible on small smartphone screens.',
      'Export both burned-in 9:16 MP4 reels and UTF-8 SRT/VTT caption files for YouTube.',
    ],
    sections: [
      {
        heading: 'Keeping Devanagari Matras Sharp and Readable on Mobile',
        paragraphs: [
          'Thin fonts and cramped line spacing often clip Hindi vowel signs (matras) when burned into vertical video. In ReelText, adjustable line spacing, padding margins, crisp dark outlines, and semi-transparent background pills ensure every Devanagari character stands out cleanly.',
        ],
      },
      {
        heading: 'When to Choose Hindi Script vs Roman Hinglish',
        paragraphs: [
          'Choose Devanagari Hindi when your primary audience reads pure Hindi literature, current affairs, spiritual storytelling, or classroom lessons. If your dialogue frequently blends Hindi verbs with English product or business nouns for urban Reels viewers, switch to ReelText Hinglish mode.',
        ],
      },
    ],
    recommendedTemplates: ['Minimal Style', 'Podcast Style', 'Classic Style', 'Creator Style'],
    faqs: [
      {
        question: 'Does ReelText translate English audio into Hindi, or transcribe spoken Hindi?',
        answer:
          'Hindi mode focuses on transcribing spoken Hindi accurately in Devanagari script. You can always refine or adjust any line manually inside the Caption Editor.',
      },
      {
        question: 'Do downloaded SRT and VTT files support Hindi Devanagari characters?',
        answer:
          'Yes. ReelText exports UTF-8 encoded SRT and WebVTT files so Hindi Devanagari characters display accurately on YouTube, Premiere Pro, and VLC.',
      },
    ],
    relatedSlugs: [
      '/hinglish-caption-generator',
      '/english-subtitle-generator',
      '/video-to-text-generator',
      '/instagram-reels-caption-generator',
    ],
    relatedBlogSlugs: [
      'how-to-generate-hindi-subtitles-automatically',
      'hindi-vs-hinglish-captions-which-should-you-use',
    ],
  },
  {
    slug: '/hinglish-caption-generator',
    navLabel: 'Hinglish Caption Generator',
    targetKeyword: 'Hinglish Caption Generator',
    title: 'Hinglish Caption Generator for Reels & Shorts | ReelText',
    description:
      'Generate natural Roman Hinglish captions without robotic English translation. Preserve code-switching like "aaj main aapko..." with ReelText free AI captions.',
    h1: 'Hinglish Caption Generator That Preserves Natural Code-Switching',
    badge: 'Flagship Roman Hinglish Mode',
    heroSummary:
      'Built for Indian creators who speak in everyday Hinglish—keeping Hindi words in crisp Roman script alongside English phrases, just the way people text and read.',
    ctaLabel: 'Create Hinglish Captions Free',
    ctaTarget: '/dashboard',
    visualWebp: '/images/hindi-hinglish-captions.webp',
    visualFallback: '/images/hindi-hinglish-captions.png',
    visualAlt: 'Roman Hinglish caption generation preview preserving mixed Hindi and English speech',
    highlightsTitle: 'Why Hinglish Creators Prefer ReelText',
    highlights: [
      'Maintains natural mixed speech instead of translating Hindi into awkward English.',
      'Outputs clean Latin characters optimized for fast scanning on 9:16 mobile feeds.',
      'Highlights key English or Hindi hook words in electric purple, gold, or neon styles.',
      'Quickly tweak Roman spellings (e.g., "hoon" vs "hu") per segment in one click.',
    ],
    sections: [
      {
        heading: 'Solving the Biggest Pain Point for Indian Video Creators',
        paragraphs: [
          'Say a creator speaks: "Guys, aaj main aapko ek amazing AI tool dikhane wala hoon." Most global caption apps force that sentence into either stiff translated English or pure Devanagari where English product names look awkward.',
          'ReelText Hinglish mode instructs your connected AI model to preserve the exact spoken bilingual flow in clean Roman script—making tech reviews, finance explainers, vlogs, and creator tips feel native on Instagram and YouTube Shorts.',
        ],
      },
      {
        heading: 'Dial In Emphasis with Hormozi & Creator Templates',
        paragraphs: [
          'Pair Roman Hinglish transcripts with 3–4 words per line, bold uppercase or mixed case, and active purple word highlighting so viewers immediately catch your core message even while muted.',
        ],
      },
    ],
    recommendedTemplates: ['Creator Style', 'Hormozi Style', 'Neon Style', 'Pop Style'],
    faqs: [
      {
        question: 'Can I fix custom Roman Hinglish spellings quickly?',
        answer:
          'Yes. Every word in the Caption Editor is clickable for fast inline editing, and you can also search across the entire transcript to standardize spellings.',
      },
      {
        question: 'Which AI model works best for Hinglish in ReelText?',
        answer:
          'Google Gemini Flash models connected via your free Gemini API key handle Hindi-English code-switching reliably inside ReelText.',
      },
    ],
    relatedSlugs: [
      '/hindi-subtitle-generator',
      '/instagram-reels-caption-generator',
      '/youtube-shorts-caption-generator',
      '/ai-caption-generator',
    ],
    relatedBlogSlugs: [
      'how-to-create-hinglish-captions-for-instagram-reels',
      'hindi-vs-hinglish-captions-which-should-you-use',
    ],
  },
  {
    slug: '/english-subtitle-generator',
    navLabel: 'English Subtitle Generator',
    targetKeyword: 'English Subtitle Generator',
    title: 'English Subtitle Generator Online Free | ReelText',
    description:
      'Generate punctuated English video subtitles automatically in your browser. Edit timing word-by-word and download MP4, SRT, or VTT tracks with ReelText.',
    h1: 'English Subtitle Generator for Tutorials, Podcasts & Shorts',
    badge: 'Clean Punctuated English Subtitles',
    heroSummary:
      'Produce clear, properly punctuated English captions for SaaS demos, YouTube explainers, podcasts, and LinkedIn clips without expensive desktop plugins.',
    ctaLabel: 'Generate English Subtitles',
    ctaTarget: '/upload',
    visualWebp: '/images/reeltext-studio-preview.webp',
    visualFallback: '/images/reeltext-studio-preview.png',
    visualAlt: 'English subtitle generator timeline and editor workflow in ReelText',
    highlightsTitle: 'Precision Controls for English Subtitling',
    highlights: [
      'Clean sentence casing, commas, and punctuation tailored for readability.',
      'Control words per line and maximum characters per line cleanly.',
      'Broadcast-friendly Minimal, Podcast, and Classic presets alongside bold creator styles.',
      'One-click SRT and WebVTT export ready for YouTube Studio, Loom, or Premiere Pro.',
    ],
    sections: [
      {
        heading: 'Dialed-In Typography for Both Short-Form and 16:9 Tutorials',
        paragraphs: [
          'English tutorial and podcast clips benefit from two distinct caption treatments: punchy centered hooks for 9:16 social cuts and crisp lower-third subtitles for 16:9 landscape videos. ReelText lets you switch aspect ratios and preset styles live without re-transcribing.',
        ],
      },
      {
        heading: 'Export Closed Captions for Accessibility and Search Discovery',
        paragraphs: [
          'Publishing accurate WebVTT or SRT subtitle tracks alongside your YouTube or course videos helps deaf and hard-of-hearing audiences follow every detail and gives video platforms clean dialogue text.',
        ],
      },
    ],
    recommendedTemplates: ['Minimal Style', 'Podcast Style', 'Classic Style', 'Karaoke Style'],
    faqs: [
      {
        question: 'Can I switch between uppercase social captions and standard sentence case?',
        answer:
          'Yes. Use the text case toggle inside the Style Customizer to switch seamlessly between original casing, uppercase, and lowercase.',
      },
      {
        question: 'Can I export only SRT or VTT without waiting for MP4 rendering?',
        answer:
          'Yes. SRT and VTT subtitle downloads generate instantaneously in your browser with zero rendering wait time.',
      },
    ],
    relatedSlugs: [
      '/automatic-subtitle-generator',
      '/video-to-text-generator',
      '/youtube-shorts-caption-generator',
      '/hindi-subtitle-generator',
    ],
    relatedBlogSlugs: [
      'how-to-generate-english-subtitles-automatically',
      'how-to-create-professional-video-subtitles',
    ],
  },
  {
    slug: '/instagram-reels-caption-generator',
    navLabel: 'Instagram Reels Caption Generator',
    targetKeyword: 'Instagram Reels Caption Generator',
    title: 'Instagram Reels Caption Generator (9:16 Trending Styles) | ReelText',
    description:
      'Create scroll-stopping Instagram Reels captions in Hindi, English, or Hinglish. Customize Hormozi, Creator, Karaoke & Neon presets safely inside 9:16 frames.',
    h1: 'Instagram Reels Caption Generator with 9:16 Trending Styles',
    badge: '9:16 Vertical Reels Studio',
    heroSummary:
      'Design high-contrast, word-highlighted subtitles tailored for Instagram Reels safe zones so your captions never hide behind the handle, description, or action icons.',
    ctaLabel: 'Caption an Instagram Reel',
    ctaTarget: '/upload',
    visualWebp: '/images/reels-shorts-safe-zones.webp',
    visualFallback: '/images/reels-shorts-safe-zones.png',
    visualAlt: '9:16 Instagram Reels caption safe-zone placement guide in ReelText',
    highlightsTitle: 'Built for High-Retention 9:16 Reels',
    highlights: [
      '10 creator-focused caption templates including Hormozi, MrBeast, Karaoke, Neon, and Creator.',
      'Vertical & horizontal margin sliders keep captions clear of Reels bottom & right-side UI icons.',
      '9:16 portrait export locks aspect ratio cleanly without stretching original footage.',
      'Optional keyword emoji accents add visual rhythm without cluttering.',
    ],
    sections: [
      {
        heading: 'Why 9:16 Safe Zones Make or Break Reels Captions',
        paragraphs: [
          'On Instagram Reels, the bottom fifth of the screen carries your username, caption description, and audio label, while the right edge holds Like, Comment, Share, and Save buttons. Captions placed too low disappear behind interface elements.',
          'ReelText previews your exact 9:16 crop live and lets you position subtitles in the lower-middle or center zone with custom horizontal side padding before rendering your final MP4.',
        ],
      },
      {
        heading: 'Word-by-Word Highlighting for Mute Viewers',
        paragraphs: [
          'Many viewers watch Reels silently on commutes or in public. Synchronized active-word purple or gold emphasis guides their eyes effortlessly through fast-paced hooks in English, Hindi, or Roman Hinglish.',
        ],
      },
    ],
    recommendedTemplates: ['Creator Style', 'Hormozi Style', 'Karaoke Style', 'Neon Style'],
    faqs: [
      {
        question: 'Will my horizontal 16:9 clip work in 9:16 Reels export?',
        answer:
          'Yes. Selecting the 9:16 export aspect ratio frames your clip safely inside a portrait 9:16 canvas without distorting aspect ratios.',
      },
      {
        question: 'Does ReelText sync active highlighted words accurately?',
        answer:
          'Yes. When word timestamps are returned (or automatically segmented), both the live editor preview and exported MP4 frame renderer follow identical timing.',
      },
    ],
    relatedSlugs: [
      '/hinglish-caption-generator',
      '/youtube-shorts-caption-generator',
      '/free-auto-caption-generator',
      '/video-caption-maker',
    ],
    relatedBlogSlugs: [
      'how-to-add-automatic-captions-to-instagram-reels-free',
      'how-to-make-reels-more-accessible-with-subtitles',
    ],
  },
  {
    slug: '/youtube-shorts-caption-generator',
    navLabel: 'YouTube Shorts Caption Generator',
    targetKeyword: 'YouTube Shorts Caption Generator',
    title: 'YouTube Shorts Caption Generator Free | ReelText',
    description:
      'Add animated subtitles to YouTube Shorts in seconds. Generate Hindi, English, or Hinglish captions, style bold creator fonts, and export crisp 9:16 MP4 or SRT.',
    h1: 'YouTube Shorts Caption Generator for Faster Retention & Reach',
    badge: 'YouTube Shorts & Long-Form Ready',
    heroSummary:
      'Give YouTube Shorts crisp, readable word-by-word subtitles plus downloadable SRT/VTT tracks for regular horizontal YouTube uploads.',
    ctaLabel: 'Create YouTube Shorts Captions',
    ctaTarget: '/upload',
    visualWebp: '/images/reels-shorts-safe-zones.webp',
    visualFallback: '/images/reels-shorts-safe-zones.png',
    visualAlt: 'YouTube Shorts 9:16 caption safe zone and animated subtitle styling diagram',
    highlightsTitle: 'Built for YouTube Shorts & Main Channel Growth',
    highlights: [
      'Punchy 2–4 word line wrapping matches rapid Shorts editing cuts.',
      'Export 9:16 burned-in MP4 for Shorts alongside clean SRT/VTT files for standard 16:9 YouTube.',
      'Timeline zoom and split/merge controls keep subtitles aligned to fast B-roll transitions.',
      'Zero watermarks or branding overlays on exported Shorts videos.',
    ],
    sections: [
      {
        heading: 'Matching Shorts Pacing with Crisp Typography',
        paragraphs: [
          'YouTube Shorts audiences swipe quickly if visual hierarchy feels cluttered. Selecting MrBeast, Hormozi, or Creator styles with high-contrast dark outlines ensures every phrase pops cleanly over bright gameplay, vlogs, or studio footage.',
        ],
      },
      {
        heading: 'One Tool for Both Shorts MP4s and YouTube Closed Captions',
        paragraphs: [
          'Use burned-in animated MP4 captions to maximize visual hook engagement in Shorts, or download an industry-standard .SRT or .VTT subtitle file in one click to upload directly inside YouTube Studio.',
        ],
      },
    ],
    recommendedTemplates: ['MrBeast Style', 'Hormozi Style', 'Pop Style', 'Gradient Style'],
    faqs: [
      {
        question: 'Can I export captions for both YouTube Shorts and 16:9 landscape videos?',
        answer:
          'Yes. Switch between 9:16 Vertical, 16:9 Landscape, 1:1 Square, and Original dimensions before exporting.',
      },
      {
        question: 'Does YouTube accept SRT and VTT files from ReelText?',
        answer:
          'Yes. ReelText formats timestamps strictly according to SubRip (.srt) and WebVTT (.vtt) specifications accepted by YouTube Studio.',
      },
    ],
    relatedSlugs: [
      '/instagram-reels-caption-generator',
      '/english-subtitle-generator',
      '/hinglish-caption-generator',
      '/automatic-subtitle-generator',
    ],
    relatedBlogSlugs: [
      'how-to-add-subtitles-to-youtube-shorts',
      'why-video-captions-are-important-for-content-creators',
    ],
  },
  {
    slug: '/video-to-text-generator',
    navLabel: 'Video to Text Generator',
    targetKeyword: 'Video to Text Generator',
    title: 'Free Video to Text Generator Online (Audio to Transcript) | ReelText',
    description:
      'Convert video speech into editable text transcripts in Hindi, English, and Hinglish. Export time-coded SRT and VTT transcripts directly from your browser.',
    h1: 'Video to Text Generator for Clean, Time-Coded Transcripts',
    badge: 'Browser Audio Extraction & Speech-to-Text',
    heroSummary:
      'Turn spoken dialogue from MP4, MOV, or WebM videos into accurate, searchable text segments with timestamps—ready for notes, blogs, or subtitles.',
    ctaLabel: 'Convert Video to Text',
    ctaTarget: '/upload',
    visualWebp: '/images/reeltext-studio-preview.webp',
    visualFallback: '/images/reeltext-studio-preview.png',
    visualAlt: 'Video to text transcription flow converting speech into timestamped segments',
    highlightsTitle: 'From Spoken Video to Editable Text in Seconds',
    highlights: [
      'Extracts audio tracks inside the browser without uploading multi-hundred-MB video files.',
      'Outputs timestamped segments with optional word-by-word timestamps.',
      'Search across long transcripts, merge sentences cleanly, or export to SRT/VTT text files.',
      'Works across Hindi, English, and Roman Hinglish audio tracks.',
    ],
    sections: [
      {
        heading: 'How Video-to-Text Extraction Works Locally',
        paragraphs: [
          'When you select an MP4, MOV, or WebM clip in ReelText, the browser extracts and downsamples only the audio channel instead of transmitting raw video frames. That lightweight audio payload is sent straight from your browser to your connected AI key.',
        ],
      },
      {
        heading: 'Repurpose Spoken Videos Into Blog Posts, Notes & Subtitle Files',
        paragraphs: [
          'Creators, students, and podcasters use ReelText not only for burned-in reels captions, but also to review spoken lectures cleanly, search timestamps for clip ideas, and download timestamped SRT or WebVTT transcripts.',
        ],
      },
    ],
    recommendedTemplates: ['Podcast Style', 'Minimal Style', 'Classic Style'],
    faqs: [
      {
        question: 'Does ReelText send my entire video file during video-to-text conversion?',
        answer:
          'No. Only the compressed audio extracted inside your browser is sent directly from your session to your chosen AI provider.',
      },
      {
        question: 'Can I search inside generated transcripts?',
        answer:
          'Yes. The left-hand Transcript Editor panel includes live keyword filtering plus quick timestamp navigation.',
      },
    ],
    relatedSlugs: [
      '/automatic-subtitle-generator',
      '/english-subtitle-generator',
      '/hindi-subtitle-generator',
      '/ai-caption-generator',
    ],
    relatedBlogSlugs: [
      'how-to-convert-video-speech-into-text-using-ai',
      'why-video-captions-are-important-for-content-creators',
    ],
  },
  {
    slug: '/automatic-subtitle-generator',
    navLabel: 'Automatic Subtitle Generator',
    targetKeyword: 'Automatic Subtitle Generator',
    title: 'Automatic Subtitle Generator Online Free | ReelText',
    description:
      'Generate automatic subtitles for videos online without manual typing. Customize fonts, timelines, and download burned-in MP4, SRT, or VTT tracks free.',
    h1: 'Automatic Subtitle Generator with Timeline & Word-Level Sync',
    badge: 'Timeline-Synced Subtitles',
    heroSummary:
      'Eliminate hours of manual subtitle typing. Let AI segment your video audio automatically, then fine-tune every cue on a visual timeline.',
    ctaLabel: 'Generate Subtitles Automatically',
    ctaTarget: '/dashboard',
    visualWebp: '/images/reeltext-studio-preview.webp',
    visualFallback: '/images/reeltext-studio-preview.png',
    visualAlt: 'Automatic subtitle generator timeline and customization interface in ReelText',
    highlightsTitle: 'Automated Speed Meets Manual Precision',
    highlights: [
      'Interactive zoomable timeline shows exact caption blocks synced to playback time.',
      'One-click segment split, merge, add, and delete operations with full Undo/Redo history.',
      'Re-segment captions dynamically by words per line or character limit.',
      'IndexedDB autosave preserves edits automatically across page reloads.',
    ],
    sections: [
      {
        heading: 'Why Good Automatic Subtitles Still Deserve a Fast Timeline Editor',
        paragraphs: [
          'Even the strongest speech recognition models occasionally merge two short phrases or misspell a brand name. ReelText gives you the best of both worlds: automated initial segmentation plus a fast keyboard-friendly editor with Ctrl/Cmd+Z undo and real-time preview.',
        ],
      },
      {
        heading: 'Export Closed Captions or Hard-Burned Video Subtitles',
        paragraphs: [
          'Download universal .SRT and .VTT subtitle tracks instantaneously, or burn your styled template permanently into an H.264 MP4 rendered right inside your browser.',
        ],
      },
    ],
    recommendedTemplates: ['Classic Style', 'Podcast Style', 'Minimal Style', 'Creator Style'],
    faqs: [
      {
        question: 'Are my edits saved if I refresh the browser tab?',
        answer:
          'Yes. ReelText autosaves your active video project, segments, timestamps, and style settings in browser IndexedDB.',
      },
      {
        question: 'Can I shift start and end times cleanly for an individual subtitle line?',
        answer:
          'Yes. Every segment card in the editor lets you type exact start/end seconds or jump directly to that frame on the seek bar.',
      },
    ],
    relatedSlugs: [
      '/ai-caption-generator',
      '/video-to-text-generator',
      '/english-subtitle-generator',
      '/video-caption-maker',
    ],
    relatedBlogSlugs: [
      'how-to-create-professional-video-subtitles',
      'how-to-generate-english-subtitles-automatically',
    ],
  },
  {
    slug: '/video-caption-maker',
    navLabel: 'Video Caption Maker',
    targetKeyword: 'Video Caption Maker',
    title: 'Online Video Caption Maker with 10 Viral Templates | ReelText',
    description:
      'Design stylish video captions online with ReelText. Customize fonts, text highlights, outlines, shadows, and animations across 10 trending creator templates.',
    h1: 'Online Video Caption Maker with Custom Fonts, Colors & Motion',
    badge: '10 Custom-Editable Presets',
    heroSummary:
      'Craft cohesive brand typography for your videos—controlling font weight, highlight palette, outlines, backdrops, margins, and animations in real time.',
    ctaLabel: 'Open Video Caption Maker',
    ctaTarget: '/dashboard',
    visualWebp: '/images/reeltext-studio-preview.webp',
    visualFallback: '/images/reeltext-studio-preview.png',
    visualAlt: 'Online video caption maker customization controls and template preview in ReelText',
    highlightsTitle: 'Full Typography & Visual Control',
    highlights: [
      '10 ready-to-use templates: Hormozi, MrBeast, Karaoke, Minimal, Neon, Pop, Gradient, Podcast, Classic, Creator.',
      'Adjust text color, active highlight color, background box opacity, stroke width, and shadow blur.',
      'Control line height, letter spacing, top/middle/bottom placement, and text alignment.',
      'One-click Reset to Default restores clean template settings anytime.',
    ],
    sections: [
      {
        heading: 'Live Preview Matches Your Exported MP4',
        paragraphs: [
          'Nothing is more frustrating than designing stylish subtitles in a preview window only to watch the rendered MP4 change font sizes or line breaks. ReelText uses a unified canvas caption engine so your template wrapping, outlines, karaoke highlight boxes, and spacing render faithfully into the exported video.',
        ],
      },
      {
        heading: 'Tailor Caption Aesthetics to Match Your Channel Identity',
        paragraphs: [
          'Pick bold Hormozi or MrBeast palettes for energetic hooks, glowing purple Neon or Gradient accents for tech content, or clean Podcast and Minimal bars for thoughtful commentary.',
        ],
      },
    ],
    recommendedTemplates: ['Hormozi Style', 'Neon Style', 'Gradient Style', 'Creator Style'],
    faqs: [
      {
        question: 'Can I customize colors after picking a trending template?',
        answer:
          'Yes. Every template loads an editable preset that you can customize freely across fonts, sizes, highlight colors, outlines, shadows, and positions.',
      },
      {
        question: 'Does the video caption maker support aspect ratios besides 9:16?',
        answer:
          'Yes. Preview and export in Original, 9:16 Vertical, 16:9 Landscape, or 1:1 Square formats.',
      },
    ],
    relatedSlugs: [
      '/instagram-reels-caption-generator',
      '/youtube-shorts-caption-generator',
      '/ai-caption-generator',
      '/free-auto-caption-generator',
    ],
    relatedBlogSlugs: [
      'how-to-add-stylish-captions-to-videos',
      'how-to-create-professional-video-subtitles',
    ],
  },
];

export const SEO_LANDING_PAGE_MAP: ReadonlyMap<string, SeoLandingPageConfig> = new Map(
  SEO_LANDING_PAGES.map((page) => [page.slug, page]),
);
