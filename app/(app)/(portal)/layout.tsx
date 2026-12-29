import { StudioNav } from "../../components/studio-nav";

export default function StudioPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="sg-portal-shell">
      <StudioNav />
      {children}
    </div>
  );
}
