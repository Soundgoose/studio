"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import styles from "./portal-nav.module.css";
import { projectId, dataset } from "../sanity/env";

export function PortalNav() {
  const pathname = usePathname();
  const currentPath = pathname || "/";

  const isOverview = currentPath === "/" || currentPath === "";
  const isContent = currentPath.startsWith("/content");
  const isWaitlist = currentPath.startsWith("/waitlist");
  const isBroadcasts = currentPath.startsWith("/broadcasts");
  const isTelemetry = currentPath.startsWith("/telemetry");

  return (
    <header className={styles.navHeader}>
      <div className={styles.leftSection}>
        <Link href="/" className={styles.brandLockup}>
          <Image
            src="/logo.png"
            alt="Sound Goose"
            width={110}
            height={32}
            style={{ width: "auto", height: "24px" }}
            priority
          />
          <span className={styles.portalBadge}>Studio Ops</span>
        </Link>

        <nav aria-label="Studio Operations Navigation">
          <ul className={styles.tabsList}>
            <li>
              <Link
                href="/"
                className={`${styles.tabLink} ${isOverview ? styles.tabActive : ""}`}
              >
                Overview
              </Link>
            </li>
            <li>
              <Link
                href="/admin"
                className={`${styles.tabLink} ${currentPath.startsWith("/admin") ? styles.tabActive : ""}`}
              >
                Payload CMS
              </Link>
            </li>
            <li>
              <Link
                href="/content"
                className={`${styles.tabLink} ${isContent ? styles.tabActive : ""}`}
              >
                Sanity (Legacy)
              </Link>
            </li>
            <li>
              <Link
                href="/waitlist"
                className={`${styles.tabLink} ${isWaitlist ? styles.tabActive : ""}`}
              >
                Waitlist &amp; CRM
              </Link>
            </li>
            <li>
              <Link
                href="/broadcasts"
                className={`${styles.tabLink} ${isBroadcasts ? styles.tabActive : ""}`}
              >
                Broadcasts
              </Link>
            </li>
            <li>
              <Link
                href="/telemetry"
                className={`${styles.tabLink} ${isTelemetry ? styles.tabActive : ""}`}
              >
                Telemetry
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className={styles.rightSection}>
        <div
          className={styles.statusPill}
          title={`Connected to Sanity project ${projectId} (${dataset})`}
        >
          <span className={styles.statusDot} />
          <span>
            Sanity: <strong>{projectId}</strong>
          </span>
        </div>
      </div>
    </header>
  );
}
