import { setIsoData, WithHead } from "@utils/app";
import { capitalizeFirstLetter, validEmail } from "@utils/helpers";
import { Component, FormEvent, InfernoMouseEvent } from "inferno";
import { I18NextService } from "@services/I18NextService";
import { HttpService } from "@services/HttpService";
import { toast } from "@utils/app";
import { htmlTags } from "../../common/html-tags";
import { simpleScrollMixin } from "../../mixins/scroll-mixin";
import { RouteComponentProps, RouterContext } from "inferno-router";
import { displayNameMinLength } from "@utils/config";
import { Button } from "@components/ui/button";
import { Input } from "@components/ui/input";
import { Label } from "@components/ui/label";

interface State {
  form: {
    email: string;
    loading: boolean;
  };
}

type RouteProps = RouteComponentProps<Record<string, never>> & WithHead;

@simpleScrollMixin
export class LoginReset extends Component<RouteProps, State> {
  private isoData = setIsoData(this.context);

  state: State = {
    form: {
      email: "",
      loading: false,
    },
  };

  get documentTitle(): string {
    return `${capitalizeFirstLetter(
      I18NextService.i18n.t("forgot_password"),
    )} - ${this.isoData.siteRes?.site_view.site.name}`;
  }

  render() {
    htmlTags({
      head: this.props.head,
      title: this.documentTitle,
      context: this.context as RouterContext,
    });
    return (
      <div className="container-lg">
        <div className="col-12 col-lg-6 col-md-8 m-auto">
          {this.loginResetForm()}
        </div>
      </div>
    );
  }

  loginResetForm() {
    return (
      <form onSubmit={event => this.handlePasswordReset(this, event)}>
        <h1 className="h4 mb-4">
          {capitalizeFirstLetter(I18NextService.i18n.t("forgot_password"))}
        </h1>

        <div className="form-group row">
          <Label
            variant="col"
            text={I18NextService.i18n.t("no_password_reset")}
          />
        </div>

        <div className="form-group row mt-2">
          <Label
            variant="col"
            className="col-sm-2"
            htmlFor="login-reset-email"
            text={I18NextService.i18n.t("email")}
          />

          <div className="col-sm-10">
            <Input
              id="login-reset-email"
              value={this.state.form.email}
              onInput={event => this.handleEmailInputChange(this, event)}
              autoComplete="email"
              required
              minLength={displayNameMinLength}
            />
          </div>
        </div>

        <div className="form-group row mt-3">
          <div className="col-sm-10">
            <Button
              onClick={event => this.handlePasswordReset(this, event)}
              variant="light"
              disabled={!validEmail(this.state.form.email)}
              loading={this.state.form.loading}
              text={I18NextService.i18n.t("reset_password")}
            />
          </div>
        </div>
      </form>
    );
  }

  handleEmailInputChange(i: LoginReset, event: FormEvent<HTMLInputElement>) {
    i.setState(s => ((s.form.email = event.target.value.trim()), s));
  }

  async handlePasswordReset(
    i: LoginReset,
    event: InfernoMouseEvent<HTMLButtonElement> | FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const email = i.state.form.email;

    if (email && validEmail(email)) {
      i.setState(s => ((s.form.loading = true), s));

      const res = await HttpService.client.resetPassword({ email });

      if (res.state === "success") {
        toast(I18NextService.i18n.t("reset_password_mail_sent"));
        const context = i.context as RouterContext;
        context.router.history.push("/login");
      }

      i.setState(s => ((s.form.loading = false), s));
    }
  }
}
