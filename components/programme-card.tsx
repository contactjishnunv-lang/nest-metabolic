import Image from "next/image";
import {
  Activity,
  Bone,
  Brain,
  ChevronDown,
  CircleUserRound,
  FlaskConical,
  Mars,
  Scale,
  Venus,
  type LucideIcon,
} from "lucide-react";
import type { Programme } from "@/lib/programmes";

const programmeIcons: Record<Programme["icon"], LucideIcon> = {
  activity: Activity,
  thyroid: FlaskConical,
  metabolic: Scale,
  women: Venus,
  bone: Bone,
  pituitary: Brain,
  male: Mars,
};

export function ProgrammeCard({ programme, index }: { programme: Programme; index: number }) {
  const Icon = programmeIcons[programme.icon] ?? CircleUserRound;

  return (
    <article
      className={`programme-card${programme.featured ? " programme-card--featured" : ""}${programme.image ? " programme-card--visual" : ""}`}
      aria-labelledby={`${programme.id}-title`}
    >
      {programme.image ? (
        <div className="programme-card-image">
          <Image
            src={programme.image.src}
            alt={programme.image.alt}
            fill
            sizes={programme.featured ? "(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 62vw" : "(max-width: 760px) 100vw, 33vw"}
            loading="lazy"
            style={{ objectPosition: programme.image.position }}
          />
          <span className="programme-card-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
        </div>
      ) : (
        <div className="programme-card-symbol" aria-hidden="true">
          <span>{String(index + 1).padStart(2, "0")}</span>
          <Icon />
        </div>
      )}

      <div className="programme-card-body">
        <div className="programme-card-heading">
          <span className="programme-status">Coming Soon</span>
          <Icon className="programme-card-icon" aria-hidden="true" />
        </div>
        <h2 id={`${programme.id}-title`}>{programme.name}</h2>
        <p className="programme-strapline">{programme.strapline}</p>
        <p className="programme-description">{programme.description}</p>

        <details className="programme-details">
          <summary>
            <span>Explore Programme</span>
            <ChevronDown aria-hidden="true" />
          </summary>
          <div className="programme-details-content">
            {programme.currentCareNote && <p className="programme-current-care">{programme.currentCareNote}</p>}
            <p className="programme-details-label">Planned areas of care</p>
            <ul>
              {programme.services.map((service) => <li key={service}>{service}</li>)}
            </ul>
            <p className="programme-unavailable">This programme is in development and cannot currently be booked.</p>
          </div>
        </details>
      </div>
    </article>
  );
}
