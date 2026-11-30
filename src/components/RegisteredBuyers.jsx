import { useEffect, useState } from "react";
import { api } from "../api";

function registrationDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export function RegisteredBuyers({ refreshKey = 0, canDelete = false }) {
  const [buyers, setBuyers] = useState([]);
  const [meta, setMeta] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 25,
    total: 0,
  });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [deletingBuyerId, setDeletingBuyerId] = useState(null);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const response = await api.get("/crm/buyers", {
          params: {
            ...(search.trim() ? { search: search.trim() } : {}),
            page,
            per_page: 25,
          },
        });
        if (!active) return;
        setBuyers(response.data?.data || []);
        setMeta(response.data?.meta || {
          current_page: 1,
          last_page: 1,
          per_page: 25,
          total: 0,
        });
      } catch (requestError) {
        if (!active) return;
        setError(
          requestError.response?.data?.message ||
            "Unable to load registered buyer accounts.",
        );
      } finally {
        if (active) setLoading(false);
      }
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search, page, refreshKey, reload]);

  const changeSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const deleteBuyer = async (buyer) => {
    if (!window.confirm(`Permanently delete ${buyer.name || "this buyer"}'s account? Existing inquiry records will be retained without a link to this account. This cannot be undone.`)) return;

    setDeletingBuyerId(buyer.id);
    setError("");
    try {
      await api.delete(`/crm/buyers/${buyer.id}`);
      setBuyers((current) => current.filter((item) => item.id !== buyer.id));
      setMeta((current) => ({ ...current, total: Math.max(0, current.total - 1) }));
      if (buyers.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        setReload((current) => current + 1);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to delete this buyer account.");
    } finally {
      setDeletingBuyerId(null);
    }
  };

  return (
    <section className="panel-card directory-panel registered-buyers-panel">
      <div className="panel-heading">
        <div>
          <div className="eyebrow">Customer accounts</div>
          <h2>Registered buyers</h2>
        </div>
        <div className="directory-actions">
          <span className="registered-buyers-total">
            <strong>{meta.total}</strong>
            <small>buyer accounts</small>
          </span>
          <button
            className="filter-button"
            type="button"
            onClick={() => setReload((current) => current + 1)}
            disabled={loading}
          >
            Refresh
          </button>
        </div>
      </div>
      <p className="directory-help">
        Buyer accounts created through registration, with contact details and
        marketplace inquiry counts.
      </p>
      <label className="directory-search">
        <span
          className="registered-buyers-search-icon"
          aria-hidden="true"
        >
          ⌕
        </span>
        <input
          aria-label="Search registered buyers"
          value={search}
          onChange={(event) => changeSearch(event.target.value)}
          placeholder="Search name, email, or phone"
        />
        {search && (
          <button
            className="registered-buyers-clear"
            type="button"
            aria-label="Clear buyer search"
            onClick={() => changeSearch("")}
          >
            Clear
          </button>
        )}
      </label>

      {error ? (
        <div className="directory-error" role="alert">
          <p>{error}</p>
          <button
            className="primary-button"
            type="button"
            onClick={() => setReload((current) => current + 1)}
          >
            Try again
          </button>
        </div>
      ) : loading ? (
        <div className="state-message" role="status">Loading registered buyers…</div>
      ) : buyers.length === 0 ? (
        <div className="state-message">
          {search.trim()
            ? "No registered buyers match this search."
            : "No registered buyer accounts yet."}
        </div>
      ) : (
        <>
          <div className="data-table-wrap">
            <table
              className="data-table registered-buyers-table"
              aria-label="Registered buyer accounts"
            >
              <thead>
                <tr>
                  <th scope="col">Buyer</th>
                  <th scope="col">Email</th>
                  <th scope="col">Phone</th>
                  <th scope="col">Registered</th>
                  <th scope="col">Inquiries</th>
                  <th scope="col">Status</th>
                  {canDelete && <th scope="col">Action</th>}
                </tr>
              </thead>
              <tbody>
                {buyers.map((buyer) => (
                  <tr key={buyer.id}>
                    <td>
                      <div className="registered-buyer-identity">
                        <span
                          className="registered-buyer-avatar"
                          aria-hidden="true"
                        >
                          {(buyer.name || "B").trim().charAt(0).toUpperCase() || "B"}
                        </span>
                        <div>
                          <strong>{buyer.name || "Unnamed buyer"}</strong>
                          <small>Registered account</small>
                        </div>
                      </div>
                    </td>
                    <td>{buyer.email || "—"}</td>
                    <td>{buyer.phone || "—"}</td>
                    <td>{registrationDate(buyer.registered_at)}</td>
                    <td>
                      <span className="registered-buyer-inquiries">
                        {buyer.inquiries_count ?? 0}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`status-label ${buyer.status === "active" ? "won" : "lost"}`}
                      >
                        {buyer.status || "active"}
                      </span>
                    </td>
                    {canDelete && (
                      <td>
                        <button
                          className="danger-button"
                          type="button"
                          disabled={deletingBuyerId !== null}
                          onClick={() => deleteBuyer(buyer)}
                        >
                          {deletingBuyerId === buyer.id ? "Deleting…" : "Delete"}
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="registered-buyers-pagination">
            <span>
              Page {meta.current_page} of {meta.last_page}
            </span>
            <div>
              <button
                className="filter-button"
                type="button"
                disabled={loading || page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                Previous
              </button>
              <button
                className="filter-button"
                type="button"
                disabled={loading || page >= meta.last_page}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
