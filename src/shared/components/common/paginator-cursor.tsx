import { Component } from "inferno";
import { I18NextService } from "../../services";
import { PaginationCursor } from "lemmy-js-client";
import { RequestState } from "@services/HttpService";
import classNames from "classnames";
import { Button } from "@components/ui/button";

interface PaginatedResource {
  next_page?: PaginationCursor;
  prev_page?: PaginationCursor;
}

interface PaginatorCursorProps {
  current: PaginationCursor | undefined;
  resource: RequestState<PaginatedResource>;
  onPageChange: (cursor?: PaginationCursor) => void;
}

function handleNext(i: PaginatorCursor) {
  if (i.nextPage) {
    i.props.onPageChange(i.nextPage);
  }
}

function handlePrev(i: PaginatorCursor) {
  if (i.prevPage) {
    i.props.onPageChange(i.prevPage);
  }
}

function handleFirstPage(i: PaginatorCursor) {
  i.props.onPageChange(undefined);
}

export class PaginatorCursor extends Component<PaginatorCursorProps, never> {
  get nextPage(): PaginationCursor | undefined {
    return this.props.resource.state === "success"
      ? this.props.resource.data.next_page
      : undefined;
  }

  get prevPage(): PaginationCursor | undefined {
    return this.props.resource.state === "success"
      ? this.props.current
        ? this.props.resource.data.prev_page
        : undefined
      : undefined;
  }

  render() {
    const isLoading = this.props.resource.state === "loading";
    const showBackToFirstPage =
      !isLoading &&
      this.props.resource.state !== "empty" &&
      !this.prevPage &&
      !this.nextPage &&
      !!this.props.current;

    return (
      <div className="paginator my-2">
        <Button
          variant="light"
          disabled={isLoading || !this.prevPage}
          onClick={() => handlePrev(this)}
          text={I18NextService.i18n.t("prev")}
        />
        <Button
          variant="light"
          className={classNames({
            "ms-2": this.prevPage,
          })}
          disabled={isLoading || !this.nextPage}
          onClick={() => handleNext(this)}
          text={I18NextService.i18n.t("next")}
        />
        {showBackToFirstPage && (
          <Button
            variant="light"
            className="ms-2"
            onClick={() => handleFirstPage(this)}
            text={I18NextService.i18n.t("back_to_first_page")}
          />
        )}
      </div>
    );
  }
}
