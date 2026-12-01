import React, { useState, useEffect } from "react"
import { useApp } from "../context/AppContext"
import { WAAK_CONFIG } from "../config"
import { api } from "../services/api"

export type PolicyRoute =
  | "/about-us"
  | "/about"
  | "/privacy-policy"
  | "/terms-of-service"
  | "/terms-and-conditions"
  | "/shipping-policy"
  | "/shipping-and-delivery"
  | "/returns-and-exchanges"
  | "/care-and-preservation"
  | "/contact"
  | "/contact-us"

interface PolicyViewProps {
  route: string
}

export default function PolicyView({ route }: PolicyViewProps) {
  const { navigateTo } = useApp()
  const [dynamicPage, setDynamicPage] = useState<any>(null)
  const [loadingPage, setLoadingPage] = useState<boolean>(false)

  const policyNavigation = [
    { path: "/about-us", label: "The Atelier Story" },
    { path: "/privacy-policy", label: "Privacy Policy" },
    { path: "/terms-of-service", label: "Terms of Service" },
    { path: "/shipping-policy", label: "Shipping Policy" },
    { path: "/returns-and-exchanges", label: "Returns & Exchanges" },
    { path: "/care-and-preservation", label: "Care & Preservation" },
    { path: "/contact", label: "Atelier & Contact" },
  ]

  // Check if route matches dynamic CMS page
  useEffect(() => {
    let slug = route.replace(/^\//, "").replace(/^pages\//, "")
    if (slug === "about") slug = "about-us"
    if (slug === "contact-us") slug = "contact"
    if (slug === "terms-and-conditions") slug = "terms-of-service"
    if (slug === "shipping-and-delivery") slug = "shipping-policy"

    setLoadingPage(true)
    setDynamicPage(null)
    api.cms.getPage(slug)
      .then((res) => {
        if (res?.page && res.page.is_published !== false) {
          setDynamicPage(res.page)
        }
      })
      .catch(() => {
        // Fallback to static view if CMS page not published
      })
      .finally(() => setLoadingPage(false))
  }, [route])

  const renderPendingPolicy = (topic: string) => (
    <article>
      <div style={{ marginBottom: "24px" }}>
        <span style={{ fontSize: "11px", letterSpacing: "0.2em", color: "var(--color-gold)", textTransform: "uppercase" }}>
          WAAK Atelier Governance
        </span>
        <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "34px", color: "var(--color-burgundy)", marginTop: "6px" }}>
          {topic}
        </h1>
      </div>
      <div
        style={{
          backgroundColor: "rgba(197, 162, 101, 0.1)",
          border: "1px solid var(--color-gold)",
          borderRadius: "var(--radius-sm)",
          padding: "24px",
          fontSize: "14px",
          lineHeight: "1.8",
          color: "var(--color-charcoal)",
        }}
      >
        <p style={{ margin: "0 0 12px", fontWeight: 600, color: "var(--color-burgundy)" }}>
          Pending Final Publication
        </p>
        <p style={{ margin: "0 0 16px" }}>
          The finalized {topic} is currently undergoing final corporate approval and will be published here once confirmed.
        </p>
        <p style={{ margin: 0, fontSize: "13px", color: "var(--color-charcoal-muted)" }}>
          For immediate assistance regarding sizing, dispatch timelines, or bespoke commissions, please contact our{" "}
          <button
            type="button"
            onClick={() => navigateTo("/contact")}
            style={{
              background: "none",
              border: "none",
              padding: 0,
              color: "var(--color-burgundy)",
              textDecoration: "underline",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Atelier Concierge
          </button>
          .
        </p>
      </div>
    </article>
  )

  const renderContent = () => {
    if (dynamicPage) {
      return (
        <article>
          <div style={{ marginBottom: "24px" }}>
            <span style={{ fontSize: "11px", letterSpacing: "0.2em", color: "var(--color-gold)", textTransform: "uppercase" }}>
              Editorial & Atelier Archive
            </span>
            <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "36px", color: "var(--color-burgundy)", marginTop: "6px" }}>
              {dynamicPage.title}
            </h1>
            {dynamicPage.excerpt && (
              <p style={{ fontSize: "14px", fontStyle: "italic", color: "var(--color-charcoal-muted)", marginTop: "8px", lineHeight: "1.6" }}>
                {dynamicPage.excerpt}
              </p>
            )}
          </div>
          <div style={{ fontSize: "14px", lineHeight: "1.9", color: "var(--color-charcoal)", whiteSpace: "pre-line" }}>
            {dynamicPage.content}
          </div>
        </article>
      )
    }

    if (loadingPage) {
      return (
        <div style={{ padding: "40px 0", textAlign: "center", color: "var(--color-charcoal-muted)" }}>
          Loading atelier document...
        </div>
      )
    }

    switch (route) {
      case "/about-us":
      case "/about":
        return (
          <article>
            <div style={{ marginBottom: "24px" }}>
              <span style={{ fontSize: "11px", letterSpacing: "0.2em", color: "var(--color-gold)", textTransform: "uppercase" }}>
                Heritage & Sovereign Craft
              </span>
              <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "36px", color: "var(--color-burgundy)", marginTop: "6px" }}>
                The Atelier Heritage
              </h1>
            </div>
            <p style={{ fontSize: "14px", lineHeight: "1.8", color: "var(--color-charcoal)", marginBottom: "16px" }}>
              WAAK is an haute occasionwear atelier rooted in Delhi, dedicated to the modern groom who commands quiet authority.
              Every garment is handcrafted in limited editions using pure mulberry raw silks, Banarasi brocades, and hand-embroidered zardozi.
            </p>
          </article>
        )
      case "/privacy-policy":
        return renderPendingPolicy("Privacy Policy")
      case "/terms-of-service":
      case "/terms-and-conditions":
        return renderPendingPolicy("Terms of Service")
      case "/shipping-policy":
      case "/shipping-and-delivery":
        return renderPendingPolicy("Shipping & Delivery Policy")
      case "/returns-and-exchanges":
        return renderPendingPolicy("Returns & Exchanges Policy")
      case "/care-and-preservation":
        return renderPendingPolicy("Care & Preservation Guide")

      case "/contact":
      case "/contact-us":
        return (
          <article>
            <div style={{ marginBottom: "24px" }}>
              <span style={{ fontSize: "11px", letterSpacing: "0.2em", color: "var(--color-gold)", textTransform: "uppercase" }}>
                Client Concierge
              </span>
              <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "36px", color: "var(--color-burgundy)", marginTop: "6px" }}>
                Flagship Atelier & Client Services
              </h1>
              <p style={{ fontSize: "13px", color: "var(--color-charcoal-muted)", marginTop: "4px" }}>
                Private Bridal & Groom Appointments
              </p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px", marginBottom: "32px" }}>
              <div style={{ border: "1px solid rgba(197, 162, 101, 0.3)", borderRadius: "var(--radius-sm)", padding: "24px", backgroundColor: "#fff" }}>
                <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "18px", color: "var(--color-burgundy)", marginBottom: "12px" }}>
                  Registered Business Office
                </h2>
                <div style={{ fontSize: "13px", lineHeight: "1.8", color: "var(--color-charcoal)" }}>
                  <p style={{ marginBottom: "8px" }}>
                    <strong>{WAAK_CONFIG.business.legalName || "ENGLISH CHANNEL COMPANY"}</strong><br />
                    <em>(Trading as {WAAK_CONFIG.business.tradeName || "WAAK Occasionwear"})</em><br />
                    37, Furniture Market, Gandhi Nagar<br />
                    Delhi – 110033 · India
                  </p>
                  <p style={{ marginTop: "8px", fontSize: "12px", color: "var(--color-charcoal)" }}>
                    <strong>GSTIN:</strong> <span style={{ fontFamily: "monospace", color: "var(--color-burgundy)" }}>{WAAK_CONFIG.business.gstin || "07AAGFE4560K1ZA"}</span>
                  </p>
                  <p style={{ fontSize: "11px", color: "var(--color-charcoal-muted)", marginTop: "6px", fontStyle: "italic" }}>
                    * Registered business entity coordinates provided by client (pending final tax registration certificate upload)
                  </p>
                </div>
              </div>

              <div style={{ border: "1px solid rgba(197, 162, 101, 0.3)", borderRadius: "var(--radius-sm)", padding: "24px", backgroundColor: "#fff" }}>
                <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "18px", color: "var(--color-burgundy)", marginBottom: "12px" }}>
                  Digital Concierge & WhatsApp
                </h2>
                <div style={{ fontSize: "13px", lineHeight: "1.8", color: "var(--color-charcoal)" }}>
                  <p style={{ marginBottom: "6px" }}>
                    <strong>Client WhatsApp Concierge:</strong><br />
                    <a href={WAAK_CONFIG.whatsapp.getUrl()} target="_blank" rel="noopener noreferrer" style={{ color: "var(--color-burgundy)", fontWeight: 600, textDecoration: "underline" }}>
                      {WAAK_CONFIG.whatsapp.display || "+91 98217 07031"}
                    </a>
                  </p>
                  <p style={{ marginBottom: "6px" }}>
                    <strong>Bespoke Styling Consultations:</strong><br />
                    <span style={{ color: "var(--color-burgundy)" }}>{WAAK_CONFIG.business.conciergeEmail || "concierge@waak.co.in"}</span>
                  </p>
                  <p style={{ marginBottom: "6px" }}>
                    <strong>Order Status & Dispatch Inquiries:</strong><br />
                    <span style={{ color: "var(--color-burgundy)" }}>{WAAK_CONFIG.business.ordersEmail || "orders@waak.co.in"}</span>
                  </p>
                  <p style={{ fontSize: "11.5px", color: "var(--color-charcoal-muted)", marginTop: "8px" }}>
                    Direct WhatsApp response hours: {WAAK_CONFIG.whatsapp.hours}
                  </p>
                </div>
              </div>
            </div>

            <section style={{ backgroundColor: "rgba(90, 18, 26, 0.03)", padding: "24px", borderRadius: "var(--radius-sm)", border: "1px solid rgba(90, 18, 26, 0.1)" }}>
              <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "18px", color: "var(--color-burgundy)", marginBottom: "8px" }}>
                Atelier Hours
              </h2>
              <p style={{ fontSize: "13px", lineHeight: "1.7", color: "var(--color-charcoal)" }}>
                Monday through Saturday: 11:00 AM – 7:30 PM IST<br />
                Sunday: Closed for artisan handcraft & loom maintenance.<br />
                Private evening styling appointments accommodated upon request.
              </p>
            </section>
          </article>
        )

      default:
        return null
    }
  }

  return (
    <div style={{ backgroundColor: "var(--color-cream-light, #FAF7F2)", minHeight: "80vh", padding: "40px 24px 80px" }}>
      <style>{`
        .policy-view-grid {
          display: grid;
          grid-template-columns: 260px 1fr;
          gap: 40px;
        }
        .policy-content-card {
          background-color: #fff;
          border: 1px solid rgba(197, 162, 101, 0.2);
          border-radius: var(--radius-sm);
          padding: 40px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
          overflow-x: hidden;
        }
        .policy-table-scroll {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          margin-bottom: 16px;
        }
        @media (max-width: 860px) {
          .policy-view-grid {
            grid-template-columns: 1fr;
            gap: 28px;
          }
          .policy-content-card {
            padding: 24px 18px;
          }
        }
        @media (max-width: 480px) {
          .policy-content-card {
            padding: 20px 14px;
          }
        }
      `}</style>
      <div style={{ maxWidth: "1080px", margin: "0 auto" }}>
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" style={{ marginBottom: "28px", fontSize: "12px", color: "var(--color-charcoal-muted)" }}>
          <button
            onClick={() => navigateTo("/")}
            style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0 }}
            className="editorial-underline"
          >
            Home
          </button>
          <span style={{ margin: "0 8px", color: "var(--color-gold)" }}>/</span>
          <span style={{ color: "var(--color-burgundy)", fontWeight: 500 }}>
            {policyNavigation.find((p) => p.path === route)?.label || "Policy"}
          </span>
        </nav>

        {/* Layout Grid: Sidebar Navigation + Main Policy Content */}
        <div className="policy-view-grid">
          {/* Quick Policy Navigation Sidebar */}
          <aside aria-label="Policy Navigation" style={{ alignSelf: "start" }}>
            <div
              style={{
                backgroundColor: "#fff",
                border: "1px solid rgba(197, 162, 101, 0.25)",
                borderRadius: "var(--radius-sm)",
                padding: "20px",
                position: "sticky",
                top: "100px",
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "var(--color-burgundy)",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  marginBottom: "16px",
                  paddingBottom: "10px",
                  borderBottom: "1px solid rgba(197, 162, 101, 0.2)",
                }}
              >
                Legal & Atelier Information
              </div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
                {policyNavigation.map((item) => {
                  const isActive = item.path === route
                  return (
                    <li key={item.path}>
                      <button
                        onClick={() => navigateTo(item.path)}
                        style={{
                          width: "100%",
                          textAlign: "left",
                          padding: "8px 12px",
                          borderRadius: "var(--radius-sm)",
                          fontSize: "13px",
                          fontWeight: isActive ? 600 : 400,
                          backgroundColor: isActive ? "rgba(90, 18, 26, 0.08)" : "transparent",
                          color: isActive ? "var(--color-burgundy)" : "var(--color-charcoal)",
                          border: "none",
                          borderLeft: isActive ? "3px solid var(--color-gold)" : "3px solid transparent",
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                        }}
                      >
                        {item.label}
                      </button>
                    </li>
                  )
                })}
              </ul>

              <div style={{ marginTop: "24px", paddingTop: "16px", borderTop: "1px solid rgba(0,0,0,0.06)" }}>
                <button
                  onClick={() => navigateTo("/")}
                  style={{
                    width: "100%",
                    padding: "10px",
                    backgroundColor: "var(--color-burgundy)",
                    color: "var(--color-cream)",
                    fontSize: "11px",
                    fontWeight: 600,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    border: "none",
                    borderRadius: "var(--radius-sm)",
                    cursor: "pointer",
                  }}
                >
                  ← Return to Boutique
                </button>
              </div>
            </div>
          </aside>

          {/* Policy Document Body */}
          <div className="policy-content-card">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  )
}
