// Customer reviews on the product page: approved reviews, and a form to write
// one. New reviews wait for approval in Admin → Reviews before they show.
// A buyer who gives the mobile number they ordered with gets a
// "Verified buyer" badge.
import { useEffect, useState } from "react";
import { BadgeCheck, MessageSquarePlus, Star } from "lucide-react";

import "../Style/ProductReviews.css";
import { api } from "../shopApi";

const Stars = ({ value, size = 16 }) => (
  <span className="pr-stars" aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((star) => (
      <Star key={star} size={size} fill={star <= Math.round(value) ? "#FFBD00" : "none"} stroke="#FFBD00" />
    ))}
  </span>
);

const formatDate = (value) => {
  try {
    return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return "";
  }
};

function ReviewForm({ slug, onDone }) {
  const [form, setForm] = useState({ name: "", city: "", phone: "", rating: 0, text: "", website: "" });
  const [state, setState] = useState({ busy: false, error: "" });
  const update = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    if (!form.rating) {
      setState({ busy: false, error: "Please choose a star rating." });
      return;
    }
    setState({ busy: true, error: "" });
    try {
      const { message } = await api(`/products/${slug}/reviews`, { body: form });
      onDone(message);
    } catch (error) {
      setState({ busy: false, error: error.message });
    }
  };

  return (
    <form className="pr-form" onSubmit={submit}>
      <div className="pr-form-rating">
        <span>Your rating</span>
        <div role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              type="button"
              key={star}
              role="radio"
              aria-checked={form.rating === star}
              aria-label={`${star} star${star > 1 ? "s" : ""}`}
              onClick={() => setForm({ ...form, rating: star })}
            >
              <Star size={28} fill={star <= form.rating ? "#FFBD00" : "none"} stroke="#FFBD00" />
            </button>
          ))}
        </div>
      </div>

      <div className="pr-form-grid">
        <input required minLength={2} maxLength={60} placeholder="Your name" value={form.name} onChange={update("name")} />
        <input maxLength={60} placeholder="City (optional)" value={form.city} onChange={update("city")} />
        <input
          type="tel"
          inputMode="numeric"
          maxLength={14}
          placeholder="Mobile used for your order (optional, never shown)"
          value={form.phone}
          onChange={update("phone")}
          className="pr-wide"
        />
        <textarea
          required
          minLength={10}
          maxLength={1500}
          rows={4}
          placeholder="How is the product? What did your little one think?"
          value={form.text}
          onChange={update("text")}
          className="pr-wide"
        />
        {/* Bots fill this in; people never see it. */}
        <input className="pr-honeypot" tabIndex={-1} autoComplete="off" value={form.website} onChange={update("website")} aria-hidden="true" />
      </div>

      {state.error && <p className="pr-error">{state.error}</p>}

      <button type="submit" className="pr-submit" disabled={state.busy}>
        {state.busy ? "Sending…" : "Submit review"}
      </button>
    </form>
  );
}

export default function ProductReviews({ product }) {
  const [data, setData] = useState({ summary: { count: 0, average: 0 }, reviews: [], loaded: false });
  const [writing, setWriting] = useState(false);
  const [thanks, setThanks] = useState("");

  useEffect(() => {
    let active = true;
    api(`/products/${product.slug}/reviews`)
      .then((result) => active && setData({ ...result, loaded: true }))
      .catch(() => active && setData((old) => ({ ...old, loaded: true })));
    return () => {
      active = false;
    };
  }, [product.slug]);

  const { summary, reviews } = data;

  return (
    <section className="pr-section" id="reviews">
      <div className="pr-header">
        <div>
          <h2>Customer Reviews</h2>
          <span className="pd-underline"></span>
          {summary.count > 0 ? (
            <div className="pr-summary">
              <strong>{summary.average}</strong>
              <Stars value={summary.average} size={20} />
              <span>
                Based on {summary.count} review{summary.count > 1 ? "s" : ""}
              </span>
            </div>
          ) : (
            data.loaded && <p className="pr-empty">No reviews yet. Bought this? Be the first to tell other parents what you think.</p>
          )}
        </div>

        {!writing && !thanks && (
          <button type="button" className="pr-write" onClick={() => setWriting(true)}>
            <MessageSquarePlus size={18} /> Write a review
          </button>
        )}
      </div>

      {thanks && <p className="pr-thanks">{thanks}</p>}

      {writing && !thanks && (
        <ReviewForm
          slug={product.slug}
          onDone={(message) => {
            setThanks(message || "Thanks for your review!");
            setWriting(false);
          }}
        />
      )}

      {reviews.length > 0 && (
        <ul className="pr-list">
          {reviews.map((review) => (
            <li key={review.id} className="pr-card">
              <div className="pr-card-top">
                <Stars value={review.rating} />
                <span className="pr-date">{formatDate(review.createdAt)}</span>
              </div>
              <p className="pr-text">{review.text}</p>
              {review.photos?.length > 0 && (
                <div className="pr-photos">
                  {review.photos.map((src) => (
                    <a key={src} href={src} target="_blank" rel="noopener noreferrer">
                      <img src={src} alt={`Photo from ${review.name}`} loading="lazy" />
                    </a>
                  ))}
                </div>
              )}
              <div className="pr-author">
                <strong>{review.name}</strong>
                {review.city && <span>, {review.city}</span>}
                {review.verified && (
                  <span className="pr-verified">
                    <BadgeCheck size={15} /> Verified buyer
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
