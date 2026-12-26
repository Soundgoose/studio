import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  getGatewayConfig,
  sanitizeNextPath,
  verifySessionToken,
} from "../../lib/gateway";
import { AccessClient } from "./access-form";

export const metadata: Metadata = {
  title: "Team Access | Soundgoose",
  description: "Enter the passcode to continue to Soundgoose.",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

interface AccessPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function AccessPage({ searchParams }: AccessPageProps) {
  const params = await searchParams;
  const nextPath = sanitizeNextPath(params.next);
  const config = getGatewayConfig();

  if (!config.enabled) {
    redirect(nextPath);
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(config.cookieName)?.value;
  if (await verifySessionToken(token, config.signingSecret)) {
    redirect(nextPath);
  }

  return <AccessClient title={config.title} nextPath={nextPath} />;
}
