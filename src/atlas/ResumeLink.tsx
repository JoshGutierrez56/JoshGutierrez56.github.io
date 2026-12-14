import { Arrow } from "./Shared";

export const resumeUrl = "/assets/josh-gutierrez-public-resume.pdf";

export default function ResumeLink({ className = "a-text-link", compact = false }: {
  className?: string;
  compact?: boolean;
}) {
  return <a className={className} href={resumeUrl} target="_blank" rel="noreferrer" aria-label="Résumé (PDF, opens in a new tab)">
    Résumé{!compact && <> · PDF <Arrow /></>}
  </a>;
}
