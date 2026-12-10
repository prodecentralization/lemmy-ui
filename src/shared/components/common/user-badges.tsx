import classNames from "classnames";
import { Component } from "inferno";
import { I18NextService } from "../../services";
import { tippyMixin } from "../mixins/tippy-mixin";
import { MyUserInfo, Person, PersonActions } from "lemmy-js-client";
import { isWeekOld } from "@utils/date";
import { numToSI } from "@utils/helpers";
import { Icon } from "./icon";
import { BADGE_CLASSES, getBadgeClasses } from "@components/common/badges";

interface UserBadgesProps {
  isBanned?: boolean;
  isBannedFromCommunity?: boolean;
  isModerator?: boolean;
  isAdmin?: boolean;
  creator: Person;
  myUserInfo?: MyUserInfo;
  personActions?: PersonActions;
  classNames?: string;
  showCounts?: boolean;
}

export function RoleLabelPill({
  label,
  tooltip,
  classes,
}: {
  label: string;
  tooltip?: string;
  classes?: string;
}) {
  return (
    <span
      className={classes ?? BADGE_CLASSES}
      aria-label={tooltip}
      data-tippy-content={tooltip}
    >
      {label}
    </span>
  );
}

function RoleLabelIcon({
  icon,
  tooltip,
  classes,
}: {
  icon: string;
  tooltip?: string;
  classes?: string;
}) {
  return (
    <span aria-label={tooltip} data-tippy-content={tooltip}>
      <Icon icon={icon} classes={classes} />
    </span>
  );
}

@tippyMixin
export class UserBadges extends Component<UserBadgesProps> {
  render() {
    const {
      isBanned,
      isBannedFromCommunity,
      isModerator,
      isAdmin,
      creator,
      myUserInfo,
      personActions,
      classNames: customClassNames,
      showCounts = false,
    } = this.props;

    const isBot = creator?.bot_account;
    const isDeleted = creator?.deleted;
    const isNewAccount = !isWeekOld(new Date(creator.published_at));
    const localUserView = myUserInfo?.local_user_view;
    const showPersonVotes =
      localUserView?.local_user.show_person_votes &&
      localUserView.person?.id !== creator?.id &&
      (personActions?.upvotes !== 0 || personActions?.downvotes !== 0);
    const personNote = personActions?.note;

    const hasAnyBadge =
      isBanned ||
      isBannedFromCommunity ||
      isDeleted ||
      isModerator ||
      isAdmin ||
      isBot ||
      isNewAccount ||
      showCounts ||
      showPersonVotes ||
      Boolean(personNote);

    const bannedLabel = I18NextService.i18n.t("banned");
    const bannedCommunityLabel = I18NextService.i18n.t(
      "banned_from_community_badge",
    );
    const deletedLabel = I18NextService.i18n.t("user_deleted");
    const dangerBadgeClasses = getBadgeClasses("danger");

    if (!hasAnyBadge) {
      return null;
    }

    return (
      <span
        className={classNames(
          "d-inline-flex flex-wrap align-items-center gap-1",
          customClassNames,
        )}
      >
        {isBanned && (
          <RoleLabelPill
            label={bannedLabel}
            tooltip={bannedLabel}
            classes={dangerBadgeClasses}
          />
        )}
        {isBannedFromCommunity && (
          <RoleLabelPill
            label={bannedCommunityLabel}
            tooltip={bannedCommunityLabel}
            classes={dangerBadgeClasses}
          />
        )}
        {isDeleted && (
          <RoleLabelPill label={deletedLabel} tooltip={deletedLabel} />
        )}
        {isModerator && (
          <RoleLabelIcon
            icon="shield"
            tooltip={I18NextService.i18n.t("mod")}
            classes="text-primary"
          />
        )}
        {isAdmin && (
          <RoleLabelIcon
            icon="shield"
            tooltip={I18NextService.i18n.t("admin")}
            classes="text-danger"
          />
        )}
        {isBot && (
          <RoleLabelPill
            label={I18NextService.i18n.t("bot_account").toLowerCase()}
            tooltip={I18NextService.i18n.t("bot_account")}
          />
        )}
        {showPersonVotes && (
          <RoleLabelPill
            label={personVotesLabel(personActions)}
            tooltip={I18NextService.i18n.t("vote_totals_for_user")}
          />
        )}
        {personNote && (
          <RoleLabelPill
            label={personNote}
            tooltip={I18NextService.i18n.t("note_for_user")}
            classes={classNames(BADGE_CLASSES, "text-wrap text-start")}
          />
        )}
        {isNewAccount && (
          <RoleLabelPill
            label={"🌱"}
            tooltip={I18NextService.i18n.t("new_account_label")}
          />
        )}
        {showCounts && (
          <>
            <RoleLabelPill
              label={I18NextService.i18n.t("number_of_posts", {
                count: Number(creator.post_count),
                formattedCount: numToSI(creator.post_count),
              })}
            />
            <RoleLabelPill
              label={I18NextService.i18n.t("number_of_comments", {
                count: Number(creator.comment_count),
                formattedCount: numToSI(creator.comment_count),
              })}
            />
          </>
        )}
      </span>
    );
  }
}

function personVotesLabel(personActions?: PersonActions): string {
  const upvotes = personActions?.upvotes ?? 0;
  const downvotes = personActions?.downvotes ?? 0;
  return `+${upvotes} -${downvotes}`;
}
