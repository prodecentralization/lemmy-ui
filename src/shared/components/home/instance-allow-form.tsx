import { Component, FormEvent, InfernoMouseEvent } from "inferno";
import { AdminAllowInstanceParams } from "lemmy-js-client";
import { I18NextService } from "../../services";
import { randomStr, validInstanceTLD } from "@utils/helpers";
import { Prompt } from "inferno-router";
import { Button } from "@components/ui/button";
import { Input } from "@components/ui/input";

type AllowForm = {
  instance?: string;
  reason?: string;
};

interface Props {
  onCreate: (form: AdminAllowInstanceParams) => void;
}

interface State {
  form: AllowForm;
  bypassNavWarning: boolean;
}

export class InstanceAllowForm extends Component<Props, State> {
  state: State = {
    form: {},
    bypassNavWarning: true,
  };

  render() {
    const form = this.state.form;
    const id = randomStr();

    return (
      <div className="instance-allow-form">
        <Prompt
          message={I18NextService.i18n.t("block_leaving")}
          when={this.formValid() && !this.state.bypassNavWarning}
        />
        <form className="row row-cols-md-auto g-3 mb-3 align-items-center">
          <div className="col-12">
            <label className="visually-hidden" htmlFor={`domain-${id}`}>
              {I18NextService.i18n.t("domain")}
            </label>
            <Input
              id={`domain-${id}`}
              placeholder="instance.tld"
              value={form.instance}
              onInput={event => this.handleDomainTextChange(this, event)}
            />
          </div>
          <div className="col-12">
            <label className="visually-hidden" htmlFor={`reason-${id}`}>
              {I18NextService.i18n.t("reason")}
            </label>{" "}
            <Input
              id={`reason-${id}`}
              placeholder={I18NextService.i18n.t("reason")}
              value={form.reason}
              onInput={event => this.handleReasonChange(this, event)}
            />
          </div>
          <div className="col-12">
            <Button
              type="submit"
              variant="light"
              disabled={!this.formValid()}
              onClick={event => this.handleSubmit(this, event)}
              text={I18NextService.i18n.t("create")}
            />
          </div>
        </form>
      </div>
    );
  }

  formValid(): boolean {
    const form = this.state.form;
    return !!(
      form.instance &&
      validInstanceTLD(form.instance ?? "") &&
      form.reason
    );
  }

  handleDomainTextChange(
    i: InstanceAllowForm,
    event: FormEvent<HTMLInputElement>,
  ) {
    i.setState({
      form: { ...i.state.form, instance: event.target.value },
      bypassNavWarning: false,
    });
  }

  handleReasonChange(i: InstanceAllowForm, event: FormEvent<HTMLInputElement>) {
    i.setState({
      form: { ...i.state.form, reason: event.target.value },
      bypassNavWarning: false,
    });
  }

  handleSubmit(
    i: InstanceAllowForm,
    event: InfernoMouseEvent<HTMLButtonElement>,
  ) {
    event.preventDefault();

    const form = i.state.form;

    if (form.instance && validInstanceTLD(form.instance ?? "") && form.reason) {
      i.props.onCreate({
        instance: form.instance,
        allow: true,
        reason: form.reason,
      });
    }
  }
}
