import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, CirclePlus, Eye, PackageOpen, Search, Trash2, X } from "lucide-react";
import { Link } from "react-router-dom";
import { deleteProduct, getProducts } from "../api/productApi.js";
import { ApiError } from "../api/http.js";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { useToast } from "../context/ToastContext.jsx";

const PAGE_SIZES = [5, 10, 25, 50, 100];

function formatPrice(value) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value || 0);
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false,
  }).format(date);
}

export default function ProductsPage({ token, onSignOut }) {
  const { notifyResponse, pushToast } = useToast();
  const [products, setProducts] = useState([]);
  const [totalData, setTotalData] = useState(0);
  const [totalPage, setTotalPage] = useState(0);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(5);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [priceStart, setPriceStart] = useState("");
  const [priceEnd, setPriceEnd] = useState("");
  const [priceRange, setPriceRange] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const searchTimer = useRef(null);
  const initialListToastShown = useRef(false);

  const loadProducts = useCallback(async (requestedPage = page) => {
    setLoading(true);
    setError("");
    const filters = { page: requestedPage, size };
    if (search.trim()) filters.search = search.trim();
    if (priceRange) {
      filters.priceFrom = Number(priceRange.from);
      filters.priceTo = Number(priceRange.to);
    }
    const notify = initialListToastShown.current ? undefined : notifyResponse;
    initialListToastShown.current = true;
    try {
      const response = await getProducts(filters, token, notify);
      const rows = Array.isArray(response?.data) ? response.data : [];
      const pageCount = Number(response?.totalPage) || 0;
      setProducts(rows);
      setTotalData(Number(response?.totalData) || 0);
      setTotalPage(pageCount);
      if (pageCount > 0 && requestedPage > pageCount) setPage(pageCount);
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) onSignOut();
      setError(requestError.message || "Unable to load products.");
    } finally {
      setLoading(false);
    }
  }, [notifyResponse, onSignOut, page, priceRange, search, size, token]);

  useEffect(() => {
    loadProducts(page);
  }, [loadProducts, page]);

  useEffect(() => () => window.clearTimeout(searchTimer.current), []);

  function handleSearchKeyUp() {
    window.clearTimeout(searchTimer.current);
    searchTimer.current = window.setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 1000);
  }
  
  function handlePriceKeyUp() {
    window.clearTimeout(searchTimer.current);
    const from = priceStart.trim();
    const to = priceEnd.trim();
    searchTimer.current = window.setTimeout(()=> {
      if (from && to) {
        if (Number(to) < Number(from)) {
          pushToast("error", "Price End must be greater than or equal to Price Start.");
          return;
        }
        setPriceRange({ from, to });
        setPage(1);
      } else if (!from && !to) {
        setPriceRange(null);
        setPage(1);
      }
    },1000);
  }

  function clearFilters() {
    window.clearTimeout(searchTimer.current);
    setSearchInput("");
    setSearch("");
    setPriceStart("");
    setPriceEnd("");
    setPriceRange(null);
    setPage(1);
  }

  async function confirmDelete() {
    if (!selectedProduct) return;
    setDeleting(true);
    try {
      await deleteProduct(selectedProduct.productId, token, notifyResponse);
      setSelectedProduct(null);
      const nextPage = products.length === 1 && page > 1 ? page - 1 : page;
      if (nextPage === page) {
        await loadProducts(nextPage);
      } else {
        setPage(nextPage);
      }
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) onSignOut();
    } finally {
      setDeleting(false);
    }
  }

  const firstItem = totalData === 0 ? 0 : (page - 1) * size + 1;
  const lastItem = Math.min(page * size, totalData);
  const hasFilters = Boolean(searchInput || priceStart || priceEnd || search || priceRange);
  const pageButtons = Array.from({ length: totalPage }, (_, index) => index + 1);

  return (
    <div className="app-frame">
      <PageHeader onSignOut={onSignOut} />
      <main className="workspace">
        <div className="page-intro">
          <div>
            <span className="eyebrow">CATALOG MANAGEMENT</span>
            <h1>Products <span className="title-count">{totalData}</span></h1>
            <p>Keep your catalog organized and up to date.</p>
          </div>
          <Link to="/products/new" className="button button--primary create-button"><CirclePlus size={18} /> Create Product</Link>
        </div>

        <section className="panel catalog-panel">
          <div className="filter-row">
            <label className="search-box">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search"
                aria-label="Search products"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                onKeyUp={handleSearchKeyUp}
              />
              {searchInput && <button className="clear-search" onClick={clearFilters} aria-label="Clear filters"><X size={15} /></button>}
            </label>
            <div className="price-filter" aria-label="Filter by price range">
              <input
                type="number"
                min="0"
                placeholder="Price Start"
                aria-label="Price Start"
                value={priceStart}
                onChange={(event) => setPriceStart(event.target.value)}
                onKeyUp={handlePriceKeyUp}
              />
              <span>to</span>
              <input
                type="number"
                min="0"
                placeholder="Price End"
                aria-label="Price End"
                value={priceEnd}
                onChange={(event) => setPriceEnd(event.target.value)}
                onKeyUp={handlePriceKeyUp}
              />
            </div>
            {hasFilters && <button className="text-button clear-filters" onClick={clearFilters}>Clear filters</button>}
          </div>

          {error && <div className="inline-error" role="alert">{error}</div>}
          <div className="table-wrap">
            <table className="product-table">
              <thead>
                <tr><th className="column-number">No</th><th>Product Name</th><th>Price</th><th>Created At</th><th className="column-actions">Action</th></tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="5"><div className="table-state"><span className="spinner" /> Loading products…</div></td></tr>
                ) : products.length ? products.map((product, index) => (
                  <tr key={product.productId}>
                    <td className="muted-cell">{firstItem + index}</td>
                    <td><span className="product-name">{product.productName}</span></td>
                    <td className="price-cell">{formatPrice(product.price)}</td>
                    <td className="muted-cell">{formatDate(product.createdAt)}</td>
                    <td>
                      <div className="row-actions">
                        <Link to={`/products/${product.productId}`} className="icon-button action-view" aria-label={`View ${product.productName}`} title="View details"><Eye size={17} /></Link>
                        <button className="icon-button action-delete" onClick={() => setSelectedProduct(product)} aria-label={`Delete ${product.productName}`} title="Delete product"><Trash2 size={17} /></button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan="5"><div className="empty-state"><span className="empty-state__icon"><PackageOpen size={23} /></span><strong>{error ? "Products unavailable" : "No products found"}</strong><span>{error ? "Check your connection and try again." : hasFilters ? "Try adjusting your filters." : "Create your first product to get started."}</span>{error && <button className="text-button" onClick={() => loadProducts(page)}>Try again</button>}</div></td></tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="table-footer">
            <div className="page-size-control">
              <label htmlFor="page-size">Rows</label>
              <select id="page-size" value={size} onChange={(event) => { setSize(Number(event.target.value)); setPage(1); }}>
                {PAGE_SIZES.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
              <span>per page</span>
            </div>
            <nav className="pagination" aria-label="Product pages">
              <button className="page-arrow" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1 || loading} aria-label="Previous page"><ChevronLeft size={17} /></button>
              {pageButtons.map((pageNumber) => (
                <button className={`page-number ${pageNumber === page ? "is-active" : ""}`} key={pageNumber} onClick={() => setPage(pageNumber)} aria-current={pageNumber === page ? "page" : undefined}>{pageNumber}</button>
              ))}
              <button className="page-arrow" onClick={() => setPage((current) => Math.min(totalPage, current + 1))} disabled={page >= totalPage || loading} aria-label="Next page"><ChevronRight size={17} /></button>
            </nav>
            <span className="result-count">Shown <strong>{firstItem}–{lastItem}</strong> of <strong>{totalData}</strong> data</span>
          </div>
        </section>
      </main>
      {selectedProduct && <ConfirmDialog productName={selectedProduct.productName} busy={deleting} onCancel={() => setSelectedProduct(null)} onConfirm={confirmDelete} />}
    </div>
  );
}
