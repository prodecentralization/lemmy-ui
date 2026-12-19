import { getQueryString, validInstanceTLD } from "@utils/helpers";
import classNames from "classnames";
import { NoOptionI18nKeys } from "i18next";
import { Component, FormEvent, MouseEventHandler, createRef } from "inferno";
import {
  CommunityFollowerState,
  CommunityVisibility,
  DbUrl,
} from "lemmy-js-client";
import { I18NextService } from "../../services";
import { VERSION } from "../../version";
import { Icon, Spinner } from "./icon";
import { toast } from "@utils/app";
import { modalMixin } from "../mixins/modal-mixin";
import {
  Button,
  BUTTON_BASE_CLASSES,
  BUTTON_VARIANT_CLASSES,
  ButtonVariant,
} from "@components/ui/button";
import { Input } from "@components/ui/input";
import { Label } from "@components/ui/label";

interface SubscribeButtonProps {
  followState: CommunityFollowerState | undefined;
  // This can be undefined, because multi-communities don't have visibility
  visibility: CommunityVisibility | undefined;
  apId: DbUrl;
  onFollow: MouseEventHandler;
  onUnFollow: MouseEventHandler;
  loading?: boolean;
  modalId?: string;
  className?: string;
  showRemoteFetch: boolean;
}

interface RemoteFetchModalProps {
  apId: string;
  show?: boolean;
  modalId: string;
}

interface RemoteFetchModalState {
  instanceText: string;
}

export function SubscribeButton({
  followState,
  visibility,
  apId,
  onFollow,
  onUnFollow,
  loading = false,
  modalId = "remoteFetchModal",
  className,
  showRemoteFetch,
}: SubscribeButtonProps) {
  const buttonTitle = I18NextService.i18n.t(
    followStateKey(followState, visibility),
  );

  if (showRemoteFetch) {
    return (
      <>
        <Button
          variant={getButtonVariant(followState)}
          className={classNames("text-nowrap", className)}
          data-bs-toggle="modal"
          data-bs-target={`#${modalId}`}
          text={buttonTitle}
        />
        <RemoteFetchModal apId={apId} modalId={modalId} />
      </>
    );
  }

  return (
    <button
      type="button"
      className={classNames(
        getButtonClass(followState),
        className,
        "position-relative",
      )}
      disabled={loading}
      aria-busy={loading || undefined}
      onClick={!followState ? onFollow : onUnFollow}
    >
      <span className={classNames({ invisible: loading })}>
        {followState === "accepted" && (
          <Icon icon="check" classes="icon-inline me-1" />
        )}
        {buttonTitle}
      </span>
      {loading && (
        <span className="position-absolute top-50 start-50 translate-middle d-inline-flex">
          <Spinner />
        </span>
      )}
    </button>
  );
}

function followStateKey(
  followState?: CommunityFollowerState,
  visibility?: CommunityVisibility,
): NoOptionI18nKeys {
  switch (followState) {
    case undefined: {
      if (visibility === "private" || visibility === "local_only_private") {
        return "request_to_join";
      } else {
        return "subscribe";
      }
    }
    case "accepted": {
      return "joined";
    }
    case "pending":
    case "approval_required":
    default: {
      return "subscribe_pending";
    }
  }
}

function handleInput(i: RemoteFetchModal, event: FormEvent<HTMLInputElement>) {
  i.setState({ instanceText: event.target.value });
}

function submitRemoteFollow(
  i: RemoteFetchModal,
  event: FormEvent<HTMLFormElement>,
) {
  event.preventDefault();

  let instanceText = i.state.instanceText.trim();

  if (!validInstanceTLD(instanceText)) {
    toast(
      I18NextService.i18n.t("remote_follow_invalid_instance", {
        instance: instanceText,
      }),
      "danger",
    );
    return;
  }

  const protocolRegex = /^https?:\/\//;
  if (instanceText.replace(protocolRegex, "") === window.location.host) {
    toast(I18NextService.i18n.t("remote_follow_local_instance"), "danger");
    return;
  }

  if (!protocolRegex.test(instanceText)) {
    instanceText = `http${VERSION !== "dev" ? "s" : ""}://${instanceText}`;
  }

  window.location.href = `${instanceText}/activitypub/externalInteraction${getQueryString(
    { uri: i.props.apId },
  )}`;
}

@modalMixin
class RemoteFetchModal extends Component<
  RemoteFetchModalProps,
  RemoteFetchModalState
> {
  state: RemoteFetchModalState = {
    instanceText: "",
  };

  modalDivRef = createRef<HTMLDivElement>();
  inputRef = createRef<HTMLInputElement>();

  handleShow() {
    this.inputRef.current?.focus();
  }

  render() {
    const { modalId } = this.props;
    const titleId = `${modalId}Title`;
    const formId = `${modalId}-form`;
    const inputId = `${modalId}-instance`;

    return (
      <div
        className="modal fade"
        id={modalId}
        tabIndex={-1}
        aria-hidden
        aria-labelledby={titleId}
        ref={this.modalDivRef}
      >
        <div className="modal-dialog modal-dialog-centered modal-fullscreen-sm-down">
          <div className="modal-content">
            <header className="modal-header">
              <h3 className="modal-title" id={titleId}>
                {I18NextService.i18n.t("remote_follow_modal_title")}
              </h3>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              />
            </header>

            <form
              id={formId}
              className="modal-body d-flex flex-column justify-content-center"
              onSubmit={e => submitRemoteFollow(this, e)}
            >
              <Label
                htmlFor={inputId}
                text={I18NextService.i18n.t("remote_follow_prompt")}
              />
              <Input
                id={inputId}
                name="instance"
                value={this.state.instanceText}
                onInput={e => handleInput(this, e)}
                required
                enterKeyHint="go"
                inputMode="url"
                inputRef={this.inputRef}
              />
            </form>
            <footer className="modal-footer">
              <Button
                variant="danger"
                data-bs-dismiss="modal"
                text={I18NextService.i18n.t("cancel")}
              />
              <Button
                type="submit"
                variant="success"
                form={formId}
                text={I18NextService.i18n.t("fetch_community")}
              />
            </footer>
          </div>
        </div>
      </div>
    );
  }
}

function getButtonVariant(followState?: CommunityFollowerState): ButtonVariant {
  if (!followState) {
    return "secondary";
  } else if (followState === "accepted") {
    return "light";
  } else {
    return "warning";
  }
}

function getButtonClass(followState?: CommunityFollowerState): string {
  return classNames(
    BUTTON_BASE_CLASSES,
    BUTTON_VARIANT_CLASSES[getButtonVariant(followState)],
    "border-light-subtle text-nowrap",
  );
}
