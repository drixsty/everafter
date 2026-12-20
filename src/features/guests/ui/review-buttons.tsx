import { useTranslations } from "next-intl";
import { buttonClasses } from "@/shared/ui/button";
import { reviewGuestAction } from "../actions/review-guest-action";

export function ReviewButtons({ guestId }: { readonly guestId: string }) {
  const t = useTranslations("admin.rsvp");
  return (
    <form action={reviewGuestAction} className="flex gap-2">
      <input type="hidden" name="guestId" value={guestId} />
      <button name="decision" value="approved" className={buttonClasses("ndop", "min-h-9 px-3")}>
        {t("approve")}
      </button>
      <button name="decision" value="declined" className={buttonClasses("ghost", "min-h-9 px-3")}>
        {t("decline")}
      </button>
    </form>
  );
}
