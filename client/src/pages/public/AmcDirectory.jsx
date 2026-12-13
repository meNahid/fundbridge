import { useCallback, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { publicService } from '../../services/publicService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { SkyBandHeader } from '../../components/common/SkyBandHeader.jsx';
import { Loader, ErrorState } from '../../components/common/Feedback.jsx';
import { formatMoney } from '../../utils/format.js';

export default function AmcDirectory() {
  const navigate = useNavigate();
  const load = useCallback(() => publicService.amcs(), []);
  const { data, loading, error, reload } = useFetch(load);
  const amcs = data || [];
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return amcs;
    return amcs.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        (a.shortCode || '').toLowerCase().includes(q) ||
        (a.custodian || '').toLowerCase().includes(q),
    );
  }, [amcs, query]);

  return (
    <div className="bg-light-50 pb-24">
      <SkyBandHeader
        title="Asset Management Companies"
        description="The fund managers behind every mutual fund on FundBridge. Pick one to see the funds it runs."
        actions={
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-light-700" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search AMC..."
              aria-label="Search Asset Management Companies"
              className="w-full rounded-xl border border-light-300 bg-white/95 py-2.5 pl-10 pr-4 text-sm text-dark-900 shadow-xs placeholder:text-light-700 focus:border-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-300/40"
            />
          </div>
        }
      />

      <section className="fb-container mt-2">
        {loading && <Loader label="Loading asset management companies..." />}
        {error && <ErrorState error={error} onRetry={reload} />}

        {!loading && !error && (
          <>
            {/* Mobile List matching bini.com.bd/amc */}
            <ul className="flex flex-col gap-3 md:hidden">
              {filtered.map((amc) => (
                <li key={amc.id}>
                  <Link
                    to={`/amc/${amc.id}`}
                    className="flex items-center gap-3 rounded-2xl border border-light-300 bg-white p-4 transition-colors hover:bg-light-50 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none"
                  >
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-light-300 bg-white p-1">
                      <span
                        className="flex size-full items-center justify-center rounded-md text-[10px] font-bold tracking-tight text-white"
                        style={{ backgroundColor: amc.accentColor || '#248da2' }}
                      >
                        {(amc.shortCode || amc.name.slice(0, 3)).toUpperCase()}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-dark-900">{amc.name}</p>
                      <p className="mt-0.5 text-xs text-light-900">
                        Founded {amc.establishedYear || '—'} · {amc.fundCount} {amc.fundCount === 1 ? 'fund' : 'funds'}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
              {filtered.length === 0 && (
                <li className="rounded-2xl border border-light-300 bg-white p-6 text-center text-sm text-light-900">
                  No Asset Management Companies match “{query}”.
                </li>
              )}
            </ul>

            {/* Desktop Table matching bini.com.bd/amc */}
            <div
              role="region"
              aria-label="Asset management companies"
              className="hidden overflow-x-auto rounded-2xl border border-light-300 bg-white md:block"
            >
              <table className="w-full border-collapse text-left text-sm">
                <caption className="sr-only">
                  Every asset management company with funds on FundBridge, and the year each one was founded.
                </caption>
                <thead className="bg-light-100">
                  <tr className="border-b border-light-300">
                    <th scope="col" className="px-5 py-4 text-sm font-medium whitespace-nowrap text-dark-700 text-left">
                      Name
                    </th>
                    <th scope="col" className="px-4 py-4 text-sm font-medium whitespace-nowrap text-dark-700 text-left">
                      Custodian Bank
                    </th>
                    <th scope="col" className="px-4 py-4 text-sm font-medium whitespace-nowrap text-dark-700 text-right">
                      Funds
                    </th>
                    <th scope="col" className="px-4 py-4 text-sm font-medium whitespace-nowrap text-dark-700 text-right">
                      Total AUM
                    </th>
                    <th scope="col" className="px-5 py-4 text-sm font-medium whitespace-nowrap text-dark-700 text-right">
                      Founded
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((amc) => (
                    <tr
                      key={amc.id}
                      onClick={() => navigate(`/amc/${amc.id}`)}
                      className="cursor-pointer border-b border-light-200 last:border-b-0 transition-colors hover:bg-light-50"
                    >
                      <td className="min-w-64 px-5 py-4 align-middle">
                        <Link
                          to={`/amc/${amc.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-3 rounded focus-visible:outline-none"
                        >
                          <div className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-light-300 bg-white p-1">
                            <span
                              className="flex size-full items-center justify-center rounded-md text-[10px] font-bold tracking-tight text-white"
                              style={{ backgroundColor: amc.accentColor || '#248da2' }}
                            >
                              {(amc.shortCode || amc.name.slice(0, 3)).toUpperCase()}
                            </span>
                          </div>
                          <span className="font-medium text-dark-900">{amc.name}</span>
                        </Link>
                      </td>
                      <td className="px-4 py-4 align-middle text-xs text-light-900">
                        {amc.custodian || 'BSEC Approved Custodian'}
                      </td>
                      <td className="tabular px-4 py-4 text-right align-middle font-medium text-dark-900">
                        {amc.fundCount}
                      </td>
                      <td className="tabular px-4 py-4 text-right align-middle font-medium text-dark-900">
                        {amc.totalAum ? formatMoney(amc.totalAum, { compact: true }) : '—'}
                      </td>
                      <td className="tabular px-5 py-4 text-right align-middle text-dark-700">
                        {amc.establishedYear || '—'}
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-sm text-light-900">
                        No Asset Management Companies match “{query}”.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
