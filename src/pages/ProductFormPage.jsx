import { useEffect, useState } from "react";
import { ArrowLeft, Pencil, Save } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getProduct, saveProduct } from "../api/productApi.js";
import { ApiError } from "../api/http.js";
import PageHeader from "../components/PageHeader.jsx";
import { useToast } from "../context/ToastContext.jsx";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false,
  }).format(date);
}

export default function ProductFormPage({ token, onSignOut }) {
  const { id } = useParams();
  const isCreate = !id;
  const navigate = useNavigate();
  const { notifyResponse, pushToast } = useToast();
  const [product, setProduct] = useState({ productName: "", description: "", price: "" });
  const [loading, setLoading] = useState(!isCreate);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isCreate) return;
    let active = true;
    getProduct(id, token, notifyResponse)
      .then((response) => {
        if (active) {
          const detail = response?.data || { productName: "", description: "", price: "" };
          setProduct(detail);
        }
      })
      .catch((requestError) => {
        if (!active) return;
        if (requestError instanceof ApiError && requestError.status === 401) onSignOut();
        setError(requestError.message || "Unable to load this product.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, isCreate, notifyResponse, onSignOut, token]);

  function updateField(event) {
    const { name, value } = event.target;
    setProduct((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!product.productName.trim()) {
      pushToast("error", "Product Name is required.");
      return;
    }
    if (product.price === "" || Number(product.price) <= 0) {
      pushToast("error", "Price must be greater than zero.");
      return;
    }

    setBusy(true);
    const payload = {
      ...(isCreate ? {} : { id: Number(id) }),
      productName: product.productName.trim(),
      description: product.description || "",
      price: Number(product.price),
    };
    try {
      await saveProduct(payload, token, notifyResponse);
      navigate("/", { replace: true });
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) onSignOut();
    } finally {
      setBusy(false);
    }
  }

  const metadataCreated = [product.createdBy, product.createdAt && formatDate(product.createdAt)].filter(Boolean).join(", ") || "—";
  const metadataUpdated = [product.updatedBy, product.updatedAt && formatDate(product.updatedAt)].filter(Boolean).join(", ") || "—";

  return (
    <div className="app-frame">
      <PageHeader onSignOut={onSignOut} back />
      <main className="workspace form-workspace">
        <Link to="/" className="mobile-back"><ArrowLeft size={16} /> All products</Link>
        <div className="page-intro form-intro">
          <div>
            <span className="eyebrow">{isCreate ? "NEW ENTRY" : "PRODUCT RECORD"}</span>
            <h1>{isCreate ? "Create Product" : "Product Details"}</h1>
            <p>{isCreate ? "Add a new item to your product catalog." : "Review product information and make changes."}</p>
          </div>
          <button className="button button--primary" type="submit" form="product-form" disabled={loading || busy || Boolean(error)}><Save size={16} />{busy ? "Saving…" : isCreate ? "Submit" : "Update"}</button>
        </div>

        <form className="panel product-form" id="product-form" onSubmit={handleSubmit}>
          {error && <div className="inline-error" role="alert">{error} <button type="button" className="text-button" onClick={() => navigate("/")}>Back to products</button></div>}
          {loading ? <div className="form-loading"><span className="spinner" /> Loading product details…</div> : (
            <>
              <div className="form-section-heading">
                <div><span className="section-icon"><Pencil size={17} /></span><div><h2>Product information</h2><p>Fields marked with <span className="required-mark">*</span> are required.</p></div></div>
                <span className="record-status record-status--editing"><span />Editing</span>
              </div>
              <div className="form-fields">
                <label className="form-field" htmlFor="productName">
                  <span>Product Name <span className="required-mark">*</span></span>
                  <input id="productName" name="productName" placeholder="Enter a product name" value={product.productName || ""} onChange={updateField} required />
                </label>
                <label className="form-field" htmlFor="description">
                  <span>Description</span>
                  <textarea id="description" name="description" placeholder="Add a short description" rows="4" value={product.description || ""} onChange={updateField} />
                </label>
                <label className="form-field" htmlFor="price">
                  <span>Price <span className="required-mark">*</span></span>
                  <div className="price-input">
                    <span>Rp</span>
                    <input id="price" name="price" type="number" min="0.01" step="any" placeholder="0" value={product.price ?? ""} onChange={updateField} required />
                  </div>
                  <small>Enter the price in Indonesian Rupiah.</small>
                </label>
              </div>

              <div className="metadata-grid">
                <div className="metadata-item"><span>Created</span><strong>{metadataCreated}</strong></div>
                <div className="metadata-item"><span>Updated</span><strong>{metadataUpdated}</strong></div>
              </div>
            </>
          )}
        </form>
      </main>
    </div>
  );
}
