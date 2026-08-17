import { DietMarkerGuidance } from '@/types';
import StatusDot from '../report/StatusDot';

interface DietCardProps {
  guidance: DietMarkerGuidance;
}

/**
 * DietCard Component
 *
 * Displays diet guidance for a single flagged marker.
 * Includes foods, cautions, personalization notes, and disclaimer.
 */
export default function DietCard({ guidance }: DietCardProps) {
  return (
    <article className="diet-card" aria-label={`Diet guidance for ${guidance.marker}`}>
      <div className="diet-card__header">
        <div className="diet-card__marker-info">
          <h3 className="diet-card__marker-name font-display">{guidance.marker}</h3>
          <StatusDot flag={guidance.flag} showLabel />
        </div>
      </div>

      <p className="diet-card__context">{guidance.context}</p>

      {guidance.foods.length > 0 && (
        <div className="diet-card__section">
          <h4 className="diet-card__section-title">Foods to consider</h4>
          <ul className="diet-card__list">
            {guidance.foods.map((food, i) => (
              <li key={i} className="diet-card__list-item">{food}</li>
            ))}
          </ul>
        </div>
      )}

      {guidance.cautions.length > 0 && (
        <div className="diet-card__section">
          <h4 className="diet-card__section-title diet-card__section-title--caution">Cautions</h4>
          <ul className="diet-card__list diet-card__list--caution">
            {guidance.cautions.map((caution, i) => (
              <li key={i} className="diet-card__list-item">{caution}</li>
            ))}
          </ul>
        </div>
      )}

      {guidance.personalization_notes.length > 0 && (
        <div className="diet-card__section">
          <h4 className="diet-card__section-title">Personalization</h4>
          <ul className="diet-card__list">
            {guidance.personalization_notes.map((note, i) => (
              <li key={i} className="diet-card__list-item">{note}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="diet-card__disclaimer">
        <p>{guidance.disclaimer}</p>
      </div>
    </article>
  );
}
