import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fundService } from '../../services/fundService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { SkyBandHeader } from '../../components/common/SkyBandHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Input, Select } from '../../components/common/Input.jsx';
import { Loader, ErrorState, EmptyState, Alert, SimulatedNote } from '../../components/common/Feedback.jsx';
import { Pagination } from '../../components/common/Misc.jsx';
import FundCard from '../../components/funds/FundCard.jsx';

const PAGE_SIZE = 9;

export default function FundList() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [filters, setFilters] = useState({ search: '', category: '', fundType: '', riskLevel: '', sort: 'name' });
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);

  const load = useCallback(
    () => fundService.list({ ...filters, page, limit: PAGE_SIZE }),
    [filters, page],
  );
  const funds = useFetch(load, [filters, page]);
  const options = useFetch(useCallback(() => fundService.filters(), []));

  useEffect(() => {
    setPage(1);
  }, [filters]);

  const toggleSelect = (id) => {
    setSelected((current) => {
      if (current.includes(id)) return current.filter((x) => x !== id);
      if (current.length >= 4) return current;
      return [...current, id];
    });
  };

  return (
    <div>
      <SkyBandHeader
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Mutual Funds' }]}
        badge="Mutual fund marketplace"
        title="Explore Mutual Funds"
        description="Search BSEC-regulated mutual funds, inspect historical NAV performance, and compare compatible metrics side-by-side."
        actions={
          <Button onClick={() => navigate(`/compare${selected.length ? `?ids=${selected.join(',')}` : ''}`)} disabled={selected.length < 2}>
            Compare selected ({selected.length}/4)
          </Button>
        }
      />

      <div className="fb-container py-8">
        <div className="fb-card mb-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <form
          className="flex gap-2 sm:col-span-2"
          onSubmit={(event) => {
            event.preventDefault();
            setFilters((f) => ({ ...f, search: searchInput.trim() }));
          }}
        >
          <Input
            aria-label="Search funds"
            placeholder="Search name, code or AMC"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            className="flex-1"
          />
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>
        <Select aria-label="Category" value={filters.category} onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}>
          <option value="">All categories</option>
          {(options.data?.categories || []).map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </Select>
        <Select aria-label="Fund type" value={filters.fundType} onChange={(e) => setFilters((f) => ({ ...f, fundType: e.target.value }))}>
          <option value="">All fund types</option>
          <option value="OPEN_END">Open end</option>
          <option value="CLOSED_END">Closed end</option>
        </Select>
        <Select aria-label="Sort by" value={filters.sort} onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}>
          <option value="name">Sort: name</option>
          <option value="aum">Sort: largest AUM</option>
          <option value="newest">Sort: newest</option>
        </Select>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <SimulatedNote>Historical NAV and metrics are sample data for this academic prototype.</SimulatedNote>
        {selected.length > 0 && (
          <button type="button" className="text-sm font-medium text-brand hover:underline" onClick={() => setSelected([])}>
            Clear selection
          </button>
        )}
      </div>

      {selected.length === 4 && <Alert className="mb-4" tone="warn">You can compare up to four funds. Remove one to select another.</Alert>}

      {funds.loading && <Loader label="Loading funds…" />}
      {funds.error && <ErrorState error={funds.error} onRetry={funds.reload} />}
      {!funds.loading && !funds.error && funds.data && (
        <>
          {funds.data.items.length === 0 ? (
            <EmptyState
              title="No funds match these filters"
              description="Try a different search term, category or fund type."
              action={<Button variant="secondary" onClick={() => { setFilters({ search: '', category: '', fundType: '', riskLevel: '', sort: 'name' }); setSearchInput(''); }}>Reset filters</Button>}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {funds.data.items.map((fund) => (
                <FundCard key={fund.id} fund={fund} selectable={isAuthenticated} selected={selected.includes(fund.id)} onSelect={toggleSelect} />
              ))}
            </div>
          )}
          <Pagination meta={funds.data.meta} onPage={setPage} />
        </>
      )}

      {!isAuthenticated && (
        <p className="mt-6 text-sm text-muted">Sign in as an investor to add funds to a watchlist or submit a simulated request.</p>
      )}
      {isAuthenticated && user.role !== 'INVESTOR' && (
        <p className="mt-6 text-sm text-muted">Comparison is open to every role. Simulated requests need an investor account.</p>
      )}
      </div>
    </div>
  );
}
