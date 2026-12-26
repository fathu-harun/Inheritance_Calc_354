import type { FaraidReference } from "../data/references";

interface ReferenceDetailsProps {
  reference: FaraidReference;
}

export function ReferenceDetails({ reference }: ReferenceDetailsProps) {
  return (
    <div className="reference-details">
      <div className="reference-hukum-line" dir="rtl">
        <span dir="auto">{reference.hukum || "—"}</span>
        {reference.sourceUrl ? (
          <a href={reference.sourceUrl} dir="auto">
            {reference.source}
          </a>
        ) : (
          <span dir="auto">{reference.source || "—"}</span>
        )}
      </div>
      <p>{reference.keteranganHukum || "—"}</p>
    </div>
  );
}
