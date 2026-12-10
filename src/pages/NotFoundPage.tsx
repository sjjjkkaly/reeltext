import { Link } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export default function NotFoundPage() {
  return (
    <AppLayout
      title="404 – Page Not Found | ReelText"
      description="The requested ReelText page could not be found. Return to the Free AI Auto Caption Generator homepage, specialized tools, or blog."
      canonicalPath="/404"
      robots="noindex, nofollow"
      pageType="not-found"
    >
      <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <Card className="p-8 text-center sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
            Error 404
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
            Page Not Found
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#D4D4D8]">
            The URL you visited does not exist or has moved. Start generating captions right away or
            explore our caption guides and tools below.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink to="/">Go to Homepage</ButtonLink>
            <ButtonLink to="/dashboard" variant="secondary">
              Open Caption Studio
            </ButtonLink>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-4 text-xs font-medium text-[#C4B5FD]">
            <Link to="/ai-caption-generator" className="underline underline-offset-4 hover:text-white">
              AI Caption Generator
            </Link>
            <Link to="/hindi-subtitle-generator" className="underline underline-offset-4 hover:text-white">
              Hindi Subtitle Generator
            </Link>
            <Link to="/hinglish-caption-generator" className="underline underline-offset-4 hover:text-white">
              Hinglish Caption Generator
            </Link>
            <Link to="/blog" className="underline underline-offset-4 hover:text-white">
              Blog Articles
            </Link>
          </div>
        </Card>
      </section>
    </AppLayout>
  );
}
