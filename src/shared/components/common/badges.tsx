import { numToSI } from "@utils/helpers";
import { Community, LocalSite, MultiCommunity } from "lemmy-js-client";
import { I18NextService } from "../../services";
import classNames from "classnames";

type CommunityBadgesProps = {
  community: Community;
  className?: string;
};

export type BadgeColor =
  "neutral" | "light" | "primary" | "info" | "success" | "warning" | "danger";
const BADGE_BASE_CLASSES = "badge rounded-pill fw-normal";
const BADGE_NEUTRAL_COLOR_CLASSES =
  "bg-body-secondary text-body-secondary border border-secondary-subtle";
export const BADGE_CLASSES = classNames(
  BADGE_BASE_CLASSES,
  BADGE_NEUTRAL_COLOR_CLASSES,
);

export function CommunityBadges({
  community,
  className,
}: CommunityBadgesProps) {
  return (
    <div className={classNames("badges d-flex flex-wrap gap-1", className)}>
      <LocalSiteCommunityCommonBadges subject={community} />
      <MultiCommunityCommunityCommonBadges subject={community} />
    </div>
  );
}

type MultiCommunityBadgesProps = {
  multiCommunity: MultiCommunity;
  className?: string;
};

export function MultiCommunityBadges({
  multiCommunity,
  className,
}: MultiCommunityBadgesProps) {
  return (
    <div className={classNames("badges d-flex flex-wrap gap-1", className)}>
      <MultiCommunityCommunityCommonBadges subject={multiCommunity} />
      <span className={BADGE_CLASSES}>
        {I18NextService.i18n.t("number_of_communities", {
          count: Number(multiCommunity.communities),
          formattedCount: numToSI(multiCommunity.communities),
        })}
      </span>
    </div>
  );
}

type LocalSiteBadgesProps = {
  localSite: LocalSite;
  className?: string;
};

export function LocalSiteBadges({
  localSite,
  className,
}: LocalSiteBadgesProps) {
  return (
    <div className={classNames("badges d-flex flex-wrap gap-1", className)}>
      <LocalSiteCommunityCommonBadges subject={localSite} />
      <>
        <span className={BADGE_CLASSES}>
          {I18NextService.i18n.t("number_of_users", {
            count: Number(localSite.local_users),
            formattedCount: numToSI(localSite.local_users),
          })}
        </span>
        <span className={BADGE_CLASSES}>
          {I18NextService.i18n.t("number_of_communities", {
            count: Number(localSite.local_communities),
            formattedCount: numToSI(localSite.local_communities),
          })}
        </span>
      </>
    </div>
  );
}

type LocalSiteCommunityCommonBadgesProps = {
  subject: LocalSite | Community;
};

function LocalSiteCommunityCommonBadges({
  subject,
}: LocalSiteCommunityCommonBadgesProps) {
  const posts = "posts" in subject ? subject.posts : subject.local_posts;
  const comments =
    "comments" in subject ? subject.comments : subject.local_comments;
  return (
    <>
      <span className={BADGE_CLASSES}>
        {I18NextService.i18n.t("number_of_users", {
          count: Number(subject.users_active_day),
          formattedCount: numToSI(subject.users_active_day),
        })}{" "}
        / {I18NextService.i18n.t("day")}
      </span>
      <span className={BADGE_CLASSES}>
        {I18NextService.i18n.t("number_of_users", {
          count: Number(subject.users_active_week),
          formattedCount: numToSI(subject.users_active_week),
        })}{" "}
        / {I18NextService.i18n.t("week")}
      </span>
      <span className={BADGE_CLASSES}>
        {I18NextService.i18n.t("number_of_users", {
          count: Number(subject.users_active_month),
          formattedCount: numToSI(subject.users_active_month),
        })}{" "}
        / {I18NextService.i18n.t("month")}
      </span>
      <span className={BADGE_CLASSES}>
        {I18NextService.i18n.t("number_of_users", {
          count: Number(subject.users_active_half_year),
          formattedCount: numToSI(subject.users_active_half_year),
        })}{" "}
        /{" "}
        {I18NextService.i18n.t("number_of_months", {
          count: 6,
          formattedCount: 6,
        })}
      </span>
      <span className={BADGE_CLASSES}>
        {I18NextService.i18n.t("number_of_posts", {
          count: Number(posts),
          formattedCount: numToSI(posts),
        })}
      </span>
      <span className={BADGE_CLASSES}>
        {I18NextService.i18n.t("number_of_comments", {
          count: Number(comments),
          formattedCount: numToSI(comments),
        })}
      </span>
    </>
  );
}

type MultiCommunityCommunityCommonBadgesProps = {
  subject: MultiCommunity | Community;
};

function MultiCommunityCommunityCommonBadges({
  subject,
}: MultiCommunityCommunityCommonBadgesProps) {
  return (
    <>
      <span className={BADGE_CLASSES}>
        {I18NextService.i18n.t("number_of_local_subscribers", {
          count: Number(subject.subscribers_local),
          formattedCount: numToSI(subject.subscribers_local),
        })}
      </span>
      <span className={BADGE_CLASSES}>
        {I18NextService.i18n.t("number_of_subscribers", {
          count: Number(subject.subscribers),
          formattedCount: numToSI(subject.subscribers),
        })}
      </span>
    </>
  );
}

export function getBadgeClasses(color: BadgeColor = "neutral"): string {
  switch (color) {
    case "primary":
      return `${BADGE_BASE_CLASSES} bg-primary-subtle text-primary-emphasis`;
    case "info":
      return `${BADGE_BASE_CLASSES} bg-info-subtle text-info-emphasis`;
    case "success":
      return `${BADGE_BASE_CLASSES} bg-success-subtle text-success-emphasis`;
    case "warning":
      return `${BADGE_BASE_CLASSES} bg-warning-subtle text-warning-emphasis`;
    case "danger":
      return `${BADGE_BASE_CLASSES} bg-danger-subtle text-danger-emphasis`;
    case "neutral":
    case "light":
    default:
      return BADGE_CLASSES;
  }
}
