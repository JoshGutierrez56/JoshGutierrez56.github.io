import { Arrow } from "./Shared";

export const resumeUrl = "/assets/josh-gutierrez-resume.pdf";

export default function ResumeLink({ className = "a-text-link", compact = false }: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <a className={className} href={resumeUrl} target="_blank" rel="noreferrer">
      Résumé{!compact && <> · PDF <Arrow /></>}
      <span className="a-contact-sr">{compact ? ' (PDF, opens in a new tab)' : ' (opens in a new tab)'}</span>
    </a>
  );
}
