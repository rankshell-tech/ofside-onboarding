import type { Metadata } from 'next';
import AppLinkInstantRedirect from '@/components/AppLinkInstantRedirect';
import OpenInAppGate from '@/components/OpenInAppGate';
import { appLinkMetaToNextMetadata } from '@/lib/appLinkMeta';

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function toSearchParams(raw: Record<string, string | string[] | undefined>): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(raw)) {
    if (value == null) continue;
    params.set(key, Array.isArray(value) ? value[0] : value);
  }
  return params;
}

/** View-only tournament links: https://ofside.in/tournament/view?token=… */
export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const qs = toSearchParams(await searchParams);
  const token = qs.get('token')?.trim() ?? '';
  const appParams = new URLSearchParams();
  if (token) appParams.set('token', token);
  const canonicalWebUrl = `https://ofside.in/tournament/view${qs.toString() ? `?${qs.toString()}` : ''}`;

  return appLinkMetaToNextMetadata(
    { appPath: '/tournament/view', searchParams: appParams },
    canonicalWebUrl,
    'Tournament standings on Ofside',
    'See the matches, points table, and leaderboard in the Ofside app.',
  );
}

export default async function TournamentViewOpenPage({ searchParams }: PageProps) {
  const qs = toSearchParams(await searchParams);
  const token = qs.get('token')?.trim() ?? '';
  const appParams = new URLSearchParams();
  if (token) appParams.set('token', token);
  const target = { appPath: '/tournament/view', searchParams: appParams };

  return (
    <>
      <AppLinkInstantRedirect target={target} />
      <OpenInAppGate
        target={target}
        title="Tournament standings on Ofside"
        description="See the matches, points table, and leaderboard in the Ofside app. Install the app if you do not have it yet."
      />
    </>
  );
}
