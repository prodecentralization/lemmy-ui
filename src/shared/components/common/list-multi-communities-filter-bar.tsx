import {
  GetSiteResponse,
  MultiCommunityListingType,
  MultiCommunitySortType,
  PersonId,
} from "lemmy-js-client";
import { showLocal } from "@utils/app";
import { MultiCommunitiesSortDropdown } from "./sort-dropdown";
import { MultiCommunityListingTypeDropdown } from "./multi-community-listing-type-dropdown";
import { Interval, TimeIntervalFilter } from "./time-interval-filter";
import { Choice } from "@utils/types";
import { FilterChipCheckbox } from "./filter-chip-checkbox";
import { FilterChipSelect } from "./filter-chip-select";
import { I18NextService } from "@services/I18NextService";
import { Button } from "@components/ui/button";
import { Input } from "@components/ui/input";

type SearchProps = {
  searchTerm: string | undefined;
  loading: boolean;
  titleOnly: boolean;
  creatorSearchOptions: Choice[];
  selectedCreatorId: PersonId | undefined;
  onSearchTermChange: (val: string) => void;
  onTitleOnlyChange: (titleOnly: boolean) => void;
  onCreatorSearch: (val: string) => Promise<void>;
  onCreatorSelect: (choice?: Choice) => void;
  onSearch: () => Promise<void>;
};

type ListMultiCommunitiesFilterBarProps = {
  listingType: MultiCommunityListingType;
  sort: MultiCommunitySortType;
  time: Interval;
  siteRes: GetSiteResponse;
  // If this is passed, its a search type
  search?: SearchProps;
  onListingTypeChange: (listingType: MultiCommunityListingType) => void;
  onSortChange: (sort: MultiCommunitySortType) => void;
  onTimeIntervalChange: (interval: Interval) => void;
};
export function ListMultiCommunitiesFilterBar({
  listingType,
  sort,
  time,
  search,
  siteRes,
  onListingTypeChange,
  onSortChange,
  onTimeIntervalChange,
}: ListMultiCommunitiesFilterBarProps) {
  const hideTimeSelect = sort === "new" || sort === "old";

  return (
    <>
      <div className="col">
        <MultiCommunitiesSortDropdown
          currentOption={sort}
          onSelect={onSortChange}
          showLabel
        />
      </div>
      <div className="col">
        <MultiCommunityListingTypeDropdown
          currentOption={listingType}
          showLocal={showLocal(siteRes)}
          showSubscribed
          onSelect={onListingTypeChange}
        />
      </div>
      {!hideTimeSelect && (
        <div className="col">
          <TimeIntervalFilter interval={time} onChange={onTimeIntervalChange} />
        </div>
      )}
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
          <div className="col">
            <FilterChipSelect
              label={"all_creators"}
              showSingleDeselect
              multiple={false}
              allOptions={search.creatorSearchOptions}
              selectedOptions={
                search.selectedCreatorId
                  ? [search.selectedCreatorId.toString()]
                  : []
              }
              onSearch={search.onCreatorSearch}
              onSelect={val => search.onCreatorSelect(val.at(0))}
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
