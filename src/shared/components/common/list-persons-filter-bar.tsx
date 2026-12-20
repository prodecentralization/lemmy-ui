import {
  GetSiteResponse,
  PersonListingType,
  PersonSortType,
} from "lemmy-js-client";
import { showLocal } from "@utils/app";
import { PersonSortDropdown } from "./sort-dropdown";
import { PersonListingTypeDropdown } from "./person-listing-type-dropdown";
import { FilterChipCheckbox } from "./filter-chip-checkbox";
import { I18NextService } from "@services/I18NextService";
import { Button } from "@components/ui/button";
import { Input } from "@components/ui/input";

type SearchProps = {
  searchTerm: string | undefined;
  loading: boolean;
  titleOnly: boolean;
  onSearchTermChange: (val: string) => void;
  onTitleOnlyChange: (titleOnly: boolean) => void;
  onSearch: () => Promise<void>;
};

type ListPersonsFilterBarProps = {
  listingType: PersonListingType;
  sort: PersonSortType;
  siteRes: GetSiteResponse;
  // If this is passed, its a search type
  search?: SearchProps;
  onListingTypeChange: (listingType: PersonListingType) => void;
  onSortChange: (sort: PersonSortType) => void;
};
export function ListPersonsFilterBar({
  listingType,
  sort,
  siteRes,
  search,
  onListingTypeChange,
  onSortChange,
}: ListPersonsFilterBarProps) {
  return (
    <>
      <div className="col">
        <PersonSortDropdown
          currentOption={sort}
          onSelect={onSortChange}
          showLabel
        />
      </div>
      <div className="col">
        <PersonListingTypeDropdown
          currentOption={listingType}
          showLocal={showLocal(siteRes)}
          onSelect={onListingTypeChange}
        />
      </div>
      {/* The search-related things */}
      {search && (
        <>
          <div className="col">
            <FilterChipCheckbox
              option={"title_only"}
              isChecked={search.titleOnly}
              onCheck={search.onTitleOnlyChange}
            />
          </div>
          <form
            className="col"
            onSubmit={async e => {
              e.preventDefault();
              await search.onSearch();
            }}
          >
            <div className="input-group">
              <Input
                defaultValue={search.searchTerm ?? ""}
                placeholder={`${I18NextService.i18n.t("search")}...`}
                aria-label={I18NextService.i18n.t("search")}
                required
                minLength={1}
                onInput={e => search.onSearchTermChange(e.target.value)}
              />
              <Button
                type="submit"
                variant="light"
                className="btn-outline-secondary"
                aria-label={I18NextService.i18n.t("search")}
                loading={search.loading}
                icon="search"
              />
            </div>
          </form>
        </>
      )}
    </>
  );
}
