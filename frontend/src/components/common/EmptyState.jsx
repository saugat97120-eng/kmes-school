import { Inbox } from "lucide-react";
import Button from "./Button";

export default function EmptyState({
  icon: Icon = Inbox,
  title = "No content available",
  description = "There is currently nothing to display here.",
  actionLabel,
  onAction,
  actionTo,
  className = "",
}) {
  return (
    <div
      className={`rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center sm:py-16 ${className}`}
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-gold shadow-xs border border-slate-200">
        <Icon size={26} className="text-navy" />
      </div>
      <h3 className="mt-4 font-display text-lg font-bold text-navy sm:text-xl">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
        {description}
      </p>
      {(actionLabel && (onAction || actionTo)) && (
        <div className="mt-6 flex justify-center">
          <Button
            size="sm"
            variant="navy"
            onClick={onAction}
            to={actionTo}
          >
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
