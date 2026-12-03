"use client";

import { useActionState } from "react";
import { Star } from "lucide-react";
import { useI18n } from "@/components/providers/locale-provider";
import { addReviewAction, type ReviewState } from "@/app/actions/reviews";

export function ReviewForm({ productId, slug }: { productId: string; slug: string }) {
  const { t } = useI18n();
  const [state, formAction, pending] = useActionState<ReviewState, FormData>(addReviewAction, {});

  return (
    <form action={formAction} className="rounded-3xl border border-line bg-cream p-5">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="slug" value={slug} />

      <h3 className="font-display text-lg font-bold text-ink">{t("writeReview")}</h3>
      <p className="mt-1 text-xs text-muted">{t("reviewPlaceholder")}</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="review-name">{t("yourName")}</label>
          <input id="review-name" name="name" required className="input" placeholder={t("yourName")} />
        </div>
        <div>
          <label className="label" htmlFor="review-rating">{t("rating")}</label>
          <select id="review-rating" name="rating" defaultValue="5" className="input">
            {[5, 4, 3, 2, 1].map((value) => (
              <option key={value} value={value}>
                {"★".repeat(value)} · {value}/5
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-3">
        <label className="label" htmlFor="review-comment">{t("reviews")}</label>
        <textarea id="review-comment" name="comment" required rows={3} className="input resize-none" placeholder={t("reviewPlaceholder")} />
      </div>

      {state.error && <p className="mt-3 rounded-xl bg-rose-100 px-3 py-2 text-xs font-medium text-rose">{state.error}</p>}
      {state.success && <p className="mt-3 rounded-xl bg-leaf-100 px-3 py-2 text-xs font-medium text-forest">{state.success}</p>}

      <button type="submit" disabled={pending} className="btn-primary mt-4 w-full sm:w-auto">
        <Star className="h-4 w-4" /> {pending ? t("loading") : t("submitReview")}
      </button>
    </form>
  );
}
