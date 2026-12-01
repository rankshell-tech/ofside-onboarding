import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AppLinkInstantRedirect from '@/components/AppLinkInstantRedirect';
import OpenInAppGate from '@/components/OpenInAppGate';
import { appLinkMetaToNextMetadata } from '@/lib/appLinkMeta';
import { APP_LINK_ORIGIN } from '@/lib/mobileAppLinks';

type PageProps = {
  params: Promise<{ postId: string }>;
};

function isPostId(value: string): boolean {
  return /^[a-f0-9]{24}$/i.test(value);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { postId } = await params;
  if (!isPostId(postId)) return { title: 'Post not found' };

  const appPath = `/feed/${postId}`;
  const canonicalWebUrl = `${APP_LINK_ORIGIN}${appPath}`;

  return appLinkMetaToNextMetadata(
    { appPath, searchParams: new URLSearchParams() },
    canonicalWebUrl,
    'A post on Ofside',
    'Open the Ofside app to see this post.'
  );
}

export default async function FeedPostOpenPage({ params }: PageProps) {
  const { postId } = await params;
  if (!isPostId(postId)) notFound();

  const target = { appPath: `/feed/${postId}`, searchParams: new URLSearchParams() };

  return (
    <>
      <AppLinkInstantRedirect target={target} />
      <OpenInAppGate
        target={target}
        title="A post on Ofside"
        description="Open the Ofside app to see this post."
      />
    </>
  );
}
