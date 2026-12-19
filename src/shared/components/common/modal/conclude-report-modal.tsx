import { Component, FormEvent, RefObject, createRef } from "inferno";
import { I18NextService } from "../../../services/I18NextService";
import { Spinner } from "../icon";
import { randomStr } from "@utils/helpers";
import type { Modal } from "bootstrap";
import classNames from "classnames";
import { modalMixin } from "../../mixins/modal-mixin";
import { Button } from "@components/ui/button.tsx";
import { Input } from "@components/ui/input.tsx";

interface ConcludeReportModalProps {
  isResolved: boolean;
  conclusion?: string;
  onSubmit: (conclusion?: string) => void;
  onCancel: () => void;
  show: boolean;
  loading: boolean;
}

interface ConcludeReportModalState {
  conclusion?: string;
}

@modalMixin
export default class ConcludeReportModal extends Component<
  ConcludeReportModalProps,
  ConcludeReportModalState
> {
  modalDivRef: RefObject<HTMLDivElement>;
  private conclusionRef: RefObject<HTMLInputElement>;
  modal?: Modal;
  state: ConcludeReportModalState = {
    conclusion: this.props.conclusion ?? undefined,
  };

  constructor(props: ConcludeReportModalProps, context: object) {
    super(props, context);
    this.modalDivRef = createRef();
    this.conclusionRef = createRef();
  }

  render() {
    const { conclusion } = this.state;
    const { isResolved, loading } = this.props;
    const conclusionId = `conclusion-${randomStr()}`;
    const formId = `conclusion-form-${randomStr()}`;

    return (
      <div
        className="modal fade"
        data-bs-backdrop="static"
        id="concludeReportModal"
        tabIndex={-1}
        aria-hidden
        aria-labelledby="#concludeReportModalTitle"
        ref={this.modalDivRef}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <header className="modal-header">
              <h3 className="modal-title" id="concludeReportModalTitle">
                {I18NextService.i18n.t(
                  isResolved ? "unresolve_report" : "resolve_report",
                )}
              </h3>
            </header>
            <div
              className={classNames("modal-body text-body", {
                "text-center": loading,
              })}
            >
              {loading ? (
                <>
                  <Spinner large />
                </>
              ) : (
                <form
                  onSubmit={e => handleSubmit(this, e)}
                  className="p-3 w-100 container"
                  id={formId}
                >
                  <div className="row mb-3">
                    <div className="col-12">
                      <label htmlFor={conclusionId}>
                        {I18NextService.i18n.t("conclusion")}
                      </label>
                      <Input
                        id={conclusionId}
                        className="my-2 my-lg-0"
                        required={false}
                        value={conclusion}
                        onInput={e => handleConclusionChange(this, e)}
                        inputRef={this.conclusionRef}
                      />
                    </div>
                  </div>
                </form>
              )}
            </div>
            <footer className="modal-footer">
              <Button
                type="submit"
                variant={isResolved ? "warning" : "success"}
                className="me-3"
                form={formId}
                disabled={loading}
                text={I18NextService.i18n.t(
                  isResolved ? "unresolve_report" : "resolve_report",
                )}
              />
              <Button
                variant="light"
                onClick={() => handleCancel(this)}
                disabled={loading}
                text={I18NextService.i18n.t("cancel")}
              />
            </footer>
          </div>
        </div>
      </div>
    );
  }

  handleShow() {
    this.conclusionRef.current?.focus();
  }
}

function handleConclusionChange(
  i: ConcludeReportModal,
  e: FormEvent<HTMLInputElement>,
) {
  i.setState({ conclusion: e.currentTarget.value });
}

function handleSubmit(i: ConcludeReportModal, e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  const trimmedConclusion = i.state.conclusion?.trim();
  // This will still send an empty string instead of None to the backend
  // so that it overrides the value, this is intended
  i.props.onSubmit(trimmedConclusion);
}

function handleCancel(i: ConcludeReportModal) {
  i.props.onCancel();
  i.setState({ conclusion: i.props.conclusion ?? undefined });
}
