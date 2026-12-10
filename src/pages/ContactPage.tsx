import { useState, type FormEvent } from 'react';
import { Mail, Globe, CheckCircle2 } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { BRAND } from '@/config/brand';
import { buildBreadcrumbSchema } from '@/config/seo';

const BREADCRUMBS = [
  { label: 'Home', to: '/' },
  { label: 'Contact Us', to: '/contact' },
];

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`ReelText Inquiry from ${name || 'Creator'}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:${BRAND.contactEmail}?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  return (
    <AppLayout
      title="Contact Us | ReelText – By Saiyam Jain"
      description="Contact Saiyam Jain for feedback, bug reports, or creator support on ReelText free AI video captioning platform."
      canonicalPath="/contact"
      schemaGraph={[buildBreadcrumbSchema(BREADCRUMBS)]}
    >
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <Breadcrumbs items={BREADCRUMBS} />
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">Contact ReelText</h1>
        <p className="mt-3 text-base text-[#D4D4D8]">
          Questions, feedback, or feature ideas? Reach out directly to Saiyam Jain.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-[0.9fr_1.1fr]">
          <Card className="space-y-5 p-6">
            <h2 className="text-lg font-bold text-white">Direct Channels</h2>
            <div className="space-y-3 text-sm text-[#D4D4D8]">
              <p className="flex items-center gap-2.5">
                <Mail className="size-4 text-[#A78BFA]" aria-hidden="true" />
                <a href={`mailto:${BRAND.contactEmail}`} className="underline underline-offset-4 hover:text-white">
                  {BRAND.contactEmail}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Globe className="size-4 text-[#A78BFA]" aria-hidden="true" />
                <a
                  href={BRAND.mainDomain}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 hover:text-white"
                >
                  {BRAND.mainDomainDisplay}
                </a>
              </p>
            </div>
          </Card>

          <Card className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="contact-name" className="block text-sm font-medium text-[#D4D4D8]">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#A78BFA]/25 bg-[#08060D] px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-sm font-medium text-[#D4D4D8]">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#A78BFA]/25 bg-[#08060D] px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-sm font-medium text-[#D4D4D8]">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#A78BFA]/25 bg-[#08060D] px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <Button type="submit" className="w-full">
                Open Email Draft
              </Button>

              {submitted && (
                <p role="status" className="flex items-center gap-2 text-xs text-[#C4B5FD]">
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  <span>Your email client should open with a pre-filled draft to {BRAND.contactEmail}.</span>
                </p>
              )}
            </form>
          </Card>
        </div>
      </section>
    </AppLayout>
  );
}
