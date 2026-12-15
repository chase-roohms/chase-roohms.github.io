import { useRef } from 'react';
import { FiChevronDown, FiSearch, FiX } from 'react-icons/fi';
import type { useContentFilter } from '../hooks/useContentFilter';

interface ContentFiltersProps {
  itemType: 'project' | 'post';
  filters: ReturnType<typeof useContentFilter>;
}

export function ContentFilters({ itemType, filters }: ContentFiltersProps) {
  const { searchQuery, selectedTopic, allTopics, handleSearchChange, handleTopicChange } = filters;
  const search = useRef<HTMLInputElement>(null);

  return (
    <div role="search" aria-label={itemType === 'project' ? 'Projects' : 'Blog'} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_13rem] lg:w-[32rem]">
      <div className="relative">
        <FiSearch aria-hidden="true" className="field-icon left-4" />
        <input
          id="search"
          ref={search}
          className="field pl-11 pr-10"
          type="search"
          aria-label={`Search ${itemType}s`}
          placeholder={`Search ${itemType}s…`}
          value={searchQuery}
          onChange={e => handleSearchChange(e.target.value)}
        />
        {searchQuery && (
          <button
            type="button"
            className="icon-button absolute right-0.5 top-1/2 -translate-y-1/2 text-gray-400"
            onClick={() => {
              handleSearchChange('');
              search.current?.focus();
            }}
            aria-label="Clear search"
          >
            <FiX aria-hidden="true" size={18} />
          </button>
        )}
      </div>
      <div className="relative">
        <select
          id="topic-select"
          className="field cursor-pointer appearance-none truncate pr-10"
          aria-label="Filter by topic"
          value={selectedTopic}
          onChange={e => handleTopicChange(e.target.value)}
        >
          {!allTopics.includes(selectedTopic) && <option>{selectedTopic}</option>}
          {allTopics.map(topic => (
            <option key={topic} value={topic}>{topic === 'All' ? 'All topics' : topic}</option>
          ))}
        </select>
        <FiChevronDown aria-hidden="true" className="field-icon right-4" />
      </div>
    </div>
  );
}

export function FilterSummary({ itemType, filters }: ContentFiltersProps) {
  const { searchQuery, selectedTopic, isFiltering, filteredItems, resetFilters } = filters;
  const count = filteredItems.length;
  const noun = itemType + (count === 1 ? '' : 's');

  return (
    <div role="status" aria-atomic="true">
      {isFiltering && (
        <div className={`flex flex-wrap items-center gap-x-5 gap-y-2 text-gray-300 ${count ? 'mt-6' : 'flex-col py-16 text-center'}`}>
          {count === 0 && <FiSearch className="mb-4 text-gray-500" size={32} aria-hidden="true" />}
          <p className="break-words [overflow-wrap:anywhere]">
            <strong className="font-semibold text-gray-100">{count || 'No'} {noun} found</strong>
            {searchQuery && ` for “${searchQuery}”`}
            {selectedTopic !== 'All' && ` in ${selectedTopic}`}
          </p>
          <button type="button" className="text-link text-primary-400" onClick={() => {
            resetFilters();
            document.getElementById('search')?.focus();
          }}>
            <FiX aria-hidden="true" /> Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
