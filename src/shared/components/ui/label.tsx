import classNames from "classnames";
import { Badge, BadgeVariant } from "@components/ui/badge";
import { Icon, IconType } from "@components/common/icon";

export type LabelVariant = "default" | "col" | "hidden";

const LABEL_VARIANT_CLASSES: Record<LabelVariant, string> = {
  default: "form-label small mb-1",
  col: "col-form-label small",
};

type LabelProps = Omit<JSX.IntrinsicElements["label"], "children"> & {
  text: string;
  variant?: LabelVariant;
  icon?: IconType;
  infoText?: string;
  badgeText?: string;
  badgeVariant?: BadgeVariant;
};

export function Label({
  text,
  variant = "default",
  icon,
  infoText,
  badgeText,
  badgeVariant = "secondary",
  className,
  ...rest
}: LabelProps) {
  const hasAddon = !!(icon || infoText || badgeText);
  return (
    <label
      {...rest}
      className={classNames(LABEL_VARIANT_CLASSES[variant], className, {
        "d-inline-flex align-items-center gap-1": hasAddon,
      })}
    >
      {icon && <Icon icon={icon} inline />}
      {text}
      {infoText && (
        <span className="hint--bottom" data-hint={infoText}>
          <Icon icon="info" inline />
        </span>
      )}
      {badgeText && <Badge text={badgeText} variant={badgeVariant} />}
    </label>
  );
}
