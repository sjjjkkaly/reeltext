export interface NavLinkItem {
  label: string;
  to: string;
}

export const HEADER_NAV_LINKS: readonly NavLinkItem[] = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Blog', to: '/blog' },
  { label: 'Guides', to: '/guides' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'About', to: '/about' },
];

export const FOOTER_SEO_TOOL_LINKS: readonly NavLinkItem[] = [
  { label: 'AI Caption Generator', to: '/ai-caption-generator' },
  { label: 'Free Auto Caption Generator', to: '/free-auto-caption-generator' },
  { label: 'Hindi Subtitle Generator', to: '/hindi-subtitle-generator' },
  { label: 'Hinglish Caption Generator', to: '/hinglish-caption-generator' },
  { label: 'English Subtitle Generator', to: '/english-subtitle-generator' },
  { label: 'Instagram Reels Caption Generator', to: '/instagram-reels-caption-generator' },
  { label: 'YouTube Shorts Caption Generator', to: '/youtube-shorts-caption-generator' },
  { label: 'Video to Text Generator', to: '/video-to-text-generator' },
  { label: 'Automatic Subtitle Generator', to: '/automatic-subtitle-generator' },
  { label: 'Video Caption Maker', to: '/video-caption-maker' },
];

export const FOOTER_LINKS: readonly NavLinkItem[] = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms & Conditions', to: '/terms-and-conditions' },
  { label: 'Disclaimer', to: '/disclaimer' },
];
