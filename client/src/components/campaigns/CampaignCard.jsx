import { Link } from 'react-router-dom';
import { StatusBadge } from '../common/index.js';
import { ProgressBar } from '../common/Misc.jsx';
import { formatDate, formatMoney } from '../../utils/format.js';

export function CampaignCard({ campaign }) {
  return (
    <Link to={`/crowdfunding/${campaign.id}`} className="fb-card flex h-full flex-col p-5 transition hover:border-brand/40 hover:shadow-lg">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-base font-semibold text-navy">{campaign.title}</h3>
        <StatusBadge status={campaign.status} />
      </div>
      <p className="mt-1 text-xs text-muted">
        {campaign.category} · {campaign.organizer?.organizationName}
      </p>
      <p className="mt-3 line-clamp-3 text-sm text-muted">{campaign.summary}</p>

      <div className="mt-auto pt-4">
        <ProgressBar
          value={campaign.progressPercent}
          label={`${formatMoney(campaign.raisedAmount, { compact: true })} of ${formatMoney(campaign.targetAmount, { compact: true })}`}
        />
        <div className="mt-2 flex justify-between text-xs text-muted">
          <span>{campaign.daysLeft > 0 ? `${campaign.daysLeft} days left` : 'Deadline passed'}</span>
          <span> ends {formatDate(campaign.deadline)}</span>
        </div>
      </div>
    </Link>
  );
}

export default CampaignCard;
