import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

import "../Style/InfoPage.css";
import { BUSINESS } from "../data/business";
import { POLICIES, POLICY_LAST_UPDATED, policyContext } from "../data/policies";
import { useStoreConfig } from "../storeConfig";

const RELATED = [
  { path: "/faq", label: "FAQs" },
  { path: "/shipping-policy", label: "Shipping" },
  { path: "/returns", label: "Returns & Refunds" },
  { path: "/cancellation-policy", label: "Cancellation" },
  { path: "/privacy-policy", label: "Privacy" },
  { path: "/terms", label: "Terms" },
  { path: "/contact", label: "Contact Us" },
];

// Shared banner used by the policy, Contact and "page not found" pages.
export function InfoBanner({ title, intro }) {
  return (
    <section className="info-banner">
      <div className="info-banner-inner">
        <nav className="info-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={14} />
          <span>{title}</span>
        </nav>
        <h1>{title}</h1>
        {intro && <p>{intro}</p>}
      </div>
    </section>
  );
}

// Shipping, Returns, Cancellation, Privacy, Terms and FAQ pages.
export default function InfoPage({ page }) {
  const config = useStoreConfig();
  const policy = POLICIES[page];
  const sections = policy.sections(policyContext(config, BUSINESS));
  const isFaq = page === "faq";

  return (
    <main className="info-page">
      <InfoBanner title={policy.title} intro={policy.intro} />

      <div className="info-body">
        <article className={`info-card${isFaq ? " info-faq" : ""}`}>
          {isFaq
            ? sections.map((section) => (
                <details key={section.heading}>
                  <summary>{section.heading}</summary>
                  {section.paragraphs?.map((text) => <p key={text}>{text}</p>)}
                </details>
              ))
            : sections.map((section) => (
                <section className="info-section" key={section.heading}>
                  <h2>{section.heading}</h2>
                  {section.paragraphs?.map((text) => <p key={text}>{text}</p>)}
                  {section.list?.length > 0 && (
                    <ul>
                      {section.list.map((text) => (
                        <li key={text}>{text}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
        </article>

        {!isFaq && <p className="info-updated">Last updated: {POLICY_LAST_UPDATED}</p>}

        <nav className="info-related" aria-label="More help">
          {RELATED.filter((item) => item.path !== `/${page}`).map((item) => (
            <Link key={item.path} to={item.path}>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </main>
  );
}
