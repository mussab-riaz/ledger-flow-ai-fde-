
import { useEffect, useMemo, useState } from "react";
import {
  FileText,
  Upload,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock3,
  AlertTriangle,
  Search,
  Eye,
  ShieldCheck,
  Receipt,
  ArrowUpRight,
  LoaderCircle,
  FileCheck2,
  CircleDollarSign,
} from "lucide-react";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function formatMoney(amount, currency = "PKR") {
  if (amount === null || amount === undefined) return "—";

  try {
    return new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
}

function formatDate(date) {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }) {
  const labels = {
    pending: "Pending review",
    approved: "Approved",
    rejected: "Rejected",
    passed: "Validation passed",
    discrepancy: "Discrepancy",
    needs_review: "Needs review",
  };

  return (
    <span className={`status-badge ${status || "pending"}`}>
      <span className="status-dot" />
      {labels[status] || status || "Unknown"}
    </span>
  );
}

function App() {
  const [invoices, setInvoices] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [reviewing, setReviewing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [reviewNote, setReviewNote] = useState("");

  const selectedInvoice = invoices.find(
    (invoice) => invoice.id === selectedId
  );

  async function loadInvoices() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/invoices`);

      if (!response.ok) {
        throw new Error("Could not load invoices.");
      }

      const data = await response.json();

      setInvoices(data);

      if (data.length > 0) {
        setSelectedId((currentId) => {
          if (data.some((invoice) => invoice.id === currentId)) {
            return currentId;
          }

          return data[0].id;
        });
      } else {
        setSelectedId(null);
      }
    } catch (err) {
      setError(
        `${err.message} Make sure the FastAPI backend is running.`
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInvoices();
  }, []);

  const stats = useMemo(() => {
    return {
      total: invoices.length,
      pending: invoices.filter(
        (invoice) => invoice.review_status === "pending"
      ).length,
      approved: invoices.filter(
        (invoice) => invoice.review_status === "approved"
      ).length,
      rejected: invoices.filter(
        (invoice) => invoice.review_status === "rejected"
      ).length,
    };
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((invoice) => {
      const matchesFilter =
        filter === "all" || invoice.review_status === filter;

      const searchText = search.toLowerCase();

      const matchesSearch = [
        invoice.filename,
        invoice.invoice_data?.vendor,
        invoice.invoice_data?.invoice_number,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(searchText));

      return matchesFilter && matchesSearch;
    });
  }, [invoices, filter, search]);

  async function handleUpload(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please select a PDF file.");
      event.target.value = "";
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`${API_URL}/upload-invoice`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Invoice upload failed.");
      }

      setSuccess(
        `Invoice ${data.invoice_id} was processed and saved successfully.`
      );

      await loadInvoices();
      setSelectedId(data.invoice_id);
      setFilter("all");
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleReview(decision) {
    if (!selectedInvoice) return;

    const action = decision === "approve" ? "approve" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this invoice?`
    );

    if (!confirmed) return;

    setReviewing(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_URL}/invoices/${selectedInvoice.id}/review`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            decision,
            note:
              reviewNote.trim() ||
              (decision === "approve"
                ? "Invoice checked and approved"
                : "Invoice rejected after review"),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Review action failed.");
      }

      setSuccess(
        `Invoice #${data.invoice_id} was ${data.review_status}.`
      );

      setReviewNote("");
      await loadInvoices();
      setSelectedId(data.invoice_id);
    } catch (err) {
      setError(err.message);
    } finally {
      setReviewing(false);
    }
  }

  const invoiceData = selectedInvoice?.invoice_data || {};
  const validation = selectedInvoice?.validation || {};

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Receipt size={23} />
          </div>

          <div>
            <h2>LedgerFlow</h2>
            <p>Invoice Intelligence</p>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <button className="nav-item active">
          <FileText size={18} />
          Invoice Management
        </button>

        <button className="nav-item" onClick={() => setFilter("pending")}>
          <Clock3 size={18} />
          Pending Reviews
          {stats.pending > 0 && (
            <span className="nav-count">{stats.pending}</span>
          )}
        </button>

        <button className="nav-item" onClick={() => setFilter("approved")}>
          <CheckCircle2 size={18} />
          Approved Invoices
        </button>

        <button className="nav-item" onClick={() => setFilter("rejected")}>
          <XCircle size={18} />
          Rejected Invoices
        </button>

        <div className="sidebar-bottom">
          <div className="security-card">
            <ShieldCheck size={20} />
            <div>
              <strong>Review protection</strong>
              <p>Approval requires successful validation.</p>
            </div>
          </div>

          <div className="profile">
            <div className="avatar">IR</div>
            <div>
              <strong>Invoice Reviewer</strong>
              <p>Workspace account</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">Workspace / Invoice Management</p>
            <h1>Invoice Management</h1>
          </div>

          <div className="topbar-actions">
            <span className="system-status">
              <span className="online-dot" />
              System connected
            </span>

            <button
              className="icon-button"
              onClick={loadInvoices}
              title="Refresh invoices"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </header>

        {error && (
          <div className="alert error-alert">
            <AlertTriangle size={18} />
            <span>{error}</span>
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        {success && (
          <div className="alert success-alert">
            <CheckCircle2 size={18} />
            <span>{success}</span>
            <button onClick={() => setSuccess("")}>×</button>
          </div>
        )}

        <section className="welcome-row">
          <div>
            <h2>Overview</h2>
            <p>Monitor, validate and review incoming invoices.</p>
          </div>

          <label className={`upload-button ${uploading ? "disabled" : ""}`}>
            {uploading ? (
              <LoaderCircle size={18} className="spin" />
            ) : (
              <Upload size={18} />
            )}
            {uploading ? "Processing invoice..." : "Upload invoice"}
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleUpload}
              disabled={uploading}
              hidden
            />
          </label>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-top">
              <span>Total invoices</span>
              <div className="stat-icon blue">
                <FileText size={19} />
              </div>
            </div>
            <strong>{stats.total}</strong>
            <p>All processed invoices</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Pending review</span>
              <div className="stat-icon orange">
                <Clock3 size={19} />
              </div>
            </div>
            <strong>{stats.pending}</strong>
            <p>Awaiting a decision</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Approved</span>
              <div className="stat-icon green">
                <CheckCircle2 size={19} />
              </div>
            </div>
            <strong>{stats.approved}</strong>
            <p>Successfully approved</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Rejected</span>
              <div className="stat-icon red">
                <XCircle size={19} />
              </div>
            </div>
            <strong>{stats.rejected}</strong>
            <p>Rejected after review</p>
          </div>
        </section>

        <section className="content-grid">
          <div className="panel invoice-panel">
            <div className="panel-heading">
              <div>
                <h3>Invoice records</h3>
                <p>Browse and select an invoice to review.</p>
              </div>

              <span className="record-count">
                {filteredInvoices.length} records
              </span>
            </div>

            <div className="toolbar">
              <div className="search-box">
                <Search size={17} />
                <input
                  type="text"
                  placeholder="Search vendor or invoice..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="filter-select"
              >
                <option value="all">All statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            {loading ? (
              <div className="empty-state">
                <LoaderCircle className="spin" size={28} />
                <p>Loading invoices...</p>
              </div>
            ) : filteredInvoices.length === 0 ? (
              <div className="empty-state">
                <FileText size={34} />
                <h4>No invoices found</h4>
                <p>Upload a PDF invoice to get started.</p>
              </div>
            ) : (
              <div className="invoice-list">
                {filteredInvoices.map((invoice) => (
                  <button
                    key={invoice.id}
                    className={`invoice-row ${
                      selectedId === invoice.id ? "selected" : ""
                    }`}
                    onClick={() => {
                      setSelectedId(invoice.id);
                      setReviewNote("");
                    }}
                  >
                    <div className="invoice-file-icon">
                      <FileText size={20} />
                    </div>

                    <div className="invoice-row-main">
                      <strong>
                        {invoice.invoice_data?.vendor || invoice.filename}
                      </strong>
                      <span>
                        #{invoice.invoice_data?.invoice_number || invoice.id}
                        {" · "}
                        {formatDate(invoice.created_at)}
                      </span>
                    </div>

                    <div className="invoice-row-side">
                      <strong>
                        {formatMoney(
                          invoice.invoice_data?.total_amount,
                          invoice.invoice_data?.currency
                        )}
                      </strong>
                      <StatusBadge status={invoice.review_status} />
                    </div>

                    <ArrowUpRight className="row-arrow" size={16} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="panel detail-panel">
            {!selectedInvoice ? (
              <div className="empty-state detail-empty">
                <Eye size={34} />
                <h4>Select an invoice</h4>
                <p>Invoice details will appear here.</p>
              </div>
            ) : (
              <>
                <div className="panel-heading detail-heading">
                  <div>
                    <span className="eyebrow">INVOICE DETAILS</span>
                    <h3>Invoice #{invoiceData.invoice_number || selectedInvoice.id}</h3>
                    <p>{selectedInvoice.filename}</p>
                  </div>
                  <div className="detail-file-icon">
                    <FileCheck2 size={23} />
                  </div>
                </div>

                <div className="vendor-card">
                  <div className="vendor-avatar">
                    <Receipt size={21} />
                  </div>
                  <div>
                    <span>VENDOR</span>
                    <strong>{invoiceData.vendor || "Unknown vendor"}</strong>
                  </div>
                  <StatusBadge status={selectedInvoice.review_status} />
                </div>

                <div className="detail-section">
                  <h4>Invoice information</h4>

                  <div className="detail-grid">
                    <div>
                      <span>Invoice number</span>
                      <strong>{invoiceData.invoice_number || "—"}</strong>
                    </div>

                    <div>
                      <span>Invoice date</span>
                      <strong>{invoiceData.invoice_date || "—"}</strong>
                    </div>

                    <div>
                      <span>Due date</span>
                      <strong>{invoiceData.due_date || "—"}</strong>
                    </div>

                    <div>
                      <span>Currency</span>
                      <strong>{invoiceData.currency || "—"}</strong>
                    </div>
                  </div>
                </div>

                <div className="detail-section">
                  <h4>Financial breakdown</h4>

                  <div className="amount-row">
                    <span>Subtotal</span>
                    <strong>
                      {formatMoney(invoiceData.subtotal, invoiceData.currency)}
                    </strong>
                  </div>

                  <div className="amount-row">
                    <span>Tax</span>
                    <strong>
                      {formatMoney(invoiceData.tax, invoiceData.currency)}
                    </strong>
                  </div>

                  <div className="amount-row">
                    <span>Delivery charges</span>
                    <strong>
                      {formatMoney(
                        invoiceData.delivery_charges,
                        invoiceData.currency
                      )}
                    </strong>
                  </div>

                  <div className="amount-row total-row">
                    <span>Total amount</span>
                    <strong>
                      {formatMoney(
                        invoiceData.total_amount,
                        invoiceData.currency
                      )}
                    </strong>
                  </div>
                </div>

                <div className="validation-card">
                  <div className="validation-heading">
                    <div className="validation-icon">
                      {validation.status === "passed" ? (
                        <CheckCircle2 size={20} />
                      ) : (
                        <AlertTriangle size={20} />
                      )}
                    </div>

                    <div>
                      <strong>Automated validation</strong>
                      <p>{validation.message || "No validation information."}</p>
                    </div>
                  </div>

                  <StatusBadge status={validation.status} />

                  {validation.expected_total !== undefined && (
                    <div className="validation-values">
                      <div>
                        <span>Expected total</span>
                        <strong>
                          {formatMoney(
                            validation.expected_total,
                            invoiceData.currency
                          )}
                        </strong>
                      </div>

                      <div>
                        <span>Difference</span>
                        <strong>
                          {formatMoney(
                            validation.difference,
                            invoiceData.currency
                          )}
                        </strong>
                      </div>
                    </div>
                  )}

                  {validation.missing_fields?.length > 0 && (
                    <p className="missing-fields">
                      Missing: {validation.missing_fields.join(", ")}
                    </p>
                  )}
                </div>

                {selectedInvoice.review_note && (
                  <div className="review-note">
                    <strong>Review note</strong>
                    <p>{selectedInvoice.review_note}</p>
                  </div>
                )}

                {selectedInvoice.review_status === "pending" && (
                  <div className="review-actions">
                    <label htmlFor="review-note">Review note</label>
                    <textarea
                      id="review-note"
                      placeholder="Add a note about your decision..."
                      value={reviewNote}
                      onChange={(event) => setReviewNote(event.target.value)}
                      rows={2}
                    />

                    <div className="action-buttons">
                      <button
                        className="reject-button"
                        onClick={() => handleReview("reject")}
                        disabled={reviewing}
                      >
                        <XCircle size={17} />
                        Reject
                      </button>

                      <button
                        className="approve-button"
                        onClick={() => handleReview("approve")}
                        disabled={
                          reviewing || validation.status !== "passed"
                        }
                      >
                        {reviewing ? (
                          <LoaderCircle size={17} className="spin" />
                        ) : (
                          <CheckCircle2 size={17} />
                        )}
                        Approve invoice
                      </button>
                    </div>

                    {validation.status !== "passed" && (
                      <p className="approval-warning">
                        Approval is disabled because validation has not passed.
                      </p>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        <footer className="footer">
          <span>LedgerFlow · Invoice Review System</span>
          <span>
            <CircleDollarSign size={14} />
            AI extraction · Rule-based validation · Human approval
          </span>
        </footer>
      </main>
    </div>
  );
}

export default App;
