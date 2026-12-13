import { useCallback, useEffect, useState } from 'react';
import { campaignService } from '../../services/campaignService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button, ButtonLink } from '../../components/common/Button.jsx';
import { Input, Select } from '../../components/common/Input.jsx';
import { Loader, ErrorState, EmptyState, SimulatedNote } from '../../components/common/index.js';
import { Pagination } from '../../components/common/Misc.jsx';
import CampaignCard from '../../components/campaigns/CampaignCard.jsx';

const PAGE_SIZE = 9;

export default function CampaignList() {
  const [filters, setFilters] = useState({ search: '', category: '', status: '', sort: 'newest' });
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);

  const load = useCallback(() => campaignService.list({ ...filters, page, limit: PAGE_SIZE }), [filters, page]);
  const campaigns = useFetch(load, [filters, page]);
  const categories = useFetch(useCallback(() => campaignService.categories(), []));

  useEffect(() => setPage(1), [filters]);

  return (
    <div className="fb-container py-10">
      <PageHeader
        eyebrow="Crowdfunding marketplace"
        title="Campaigns under review and open for support"
        description="Every campaign is submitted by a verified organizer and approved by an administrator before it appears here. Contributions are simulated."
        actions={<ButtonLink to="/register" variant="secondary">Join as organizer</ButtonLink>}
      />

      <div className="fb-card mb-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            setFilters((f) => ({ ...f, search: searchInput.trim() }));
          }}
        >
          <Input aria-label="Search campaigns" placeholder="Search campaigns" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} className="flex-1" />
          <Button type="submit" variant="secondary">Search</Button>
        </form>
        <Select aria-label="Category" value={filters.category} onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}>
          <option value="">All categories</option>
          {(categories.data || []).map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </Select>
        <Select aria-label="Status" value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}>
          <option value="">All public statuses</option>
          <option value="OPEN">Open</option>
          <option value="FUNDED">Funded</option>
          <option value="COMPLETED">Completed</option>
          <option value="UNSUCCESSFUL">Unsuccessful</option>
        </Select>
        <Select aria-label="Sort" value={filters.sort} onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}>
          <option value="newest">Newest first</option>
          <option value="endingSoon">Ending soon</option>
        </Select>
      </div>

      <SimulatedNote>Campaign amounts, progress and contributions are simulated.

      </SimulatedNote>

      <div className="mt-4">
        {campaigns.loading && <Loader label="Loading campaigns…" />}
        {campaigns.error && <ErrorState error={campaigns.error} onRetry={campaigns.reload} />}
        {!campaigns.loading && !campaigns.error && campaigns.data && (
          campaigns.data.items.length ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {campaigns.data.items.map((campaign) => (
                  <CampaignCard key={campaign.id} campaign={campaign} />
                ))}
              </div>
              <Pagination meta={campaigns.data.meta} onPage={setPage} />
            </>
          ) : (
            <EmptyState
              title="No campaigns match these filters"
              description="Approved campaigns appear here. Try another category or clear the filters."
              action={<Button variant="secondary" onClick={() => { setFilters({ search: '', category: '', status: '', sort: 'newest' }); setSearchInput(''); }}>Reset filters</Button>}
            />
          )
        )}
      </div>
    </div>
  );
}
