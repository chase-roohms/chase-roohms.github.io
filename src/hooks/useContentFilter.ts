import { useMemo, useState } from 'react';
import { useLocation, useSearchParams, type Location } from 'react-router-dom';

interface FilterableItem {
  topics?: string[];
  tech?: string[];
  title: string;
  description: string;
  date?: string;
  fullDate?: string;
}

export function useContentFilter<T extends FilterableItem>(items: T[]) {
  const location = useLocation();
  const [urlParams, setSearchParams] = useSearchParams();
  // Router navigation is deferred, but controlled inputs need the new value
  // immediately. Use the draft only until navigation (including Back) commits.
  const [draft, setDraft] = useState<{ from: Location; value: URLSearchParams }>();
  const searchParams = draft?.from === location ? draft.value : urlParams;
  const selectedTopic = searchParams.get('topic') || 'All';
  const searchQuery = searchParams.get('search') || '';
  const isFiltering = searchQuery !== '' || selectedTopic !== 'All';

  // Get all unique topics sorted by occurrence count and recency
  const allTopics = useMemo(() => {
    const topicData = new Map<string, { count: number; mostRecentDate: Date }>();
    
    items.forEach(item => {
      const itemTopics = item.topics || item.tech || [];
      const itemDate = new Date(item.date || item.fullDate || 0);
      
      itemTopics.forEach(topic => {
        const existing = topicData.get(topic);
        if (existing) {
          existing.count++;
          if (itemDate > existing.mostRecentDate) {
            existing.mostRecentDate = itemDate;
          }
        } else {
          topicData.set(topic, { count: 1, mostRecentDate: itemDate });
        }
      });
    });

    const sortedTopics = Array.from(topicData.entries())
      .sort(([, a], [, b]) => {
        // Sort by count first (descending)
        if (b.count !== a.count) {
          return b.count - a.count;
        }
        // Then by most recent date (descending)
        return b.mostRecentDate.getTime() - a.mostRecentDate.getTime();
      })
      .map(([topic]) => topic);

    return ['All', ...sortedTopics];
  }, [items]);

  // Filter items by selected topic and search query
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const itemTopics = item.topics || item.tech || [];
      const matchesTopic = selectedTopic === 'All' || itemTopics.includes(selectedTopic);
      const matchesSearch = searchQuery === '' ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        itemTopics.some(topic => topic.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesTopic && matchesSearch;
    });
  }, [items, selectedTopic, searchQuery]);

  function updateFilters(search: string, topic: string, replace = false) {
    const params = new URLSearchParams(searchParams);
    // Changing the results should restart both project lists.
    params.delete('page');
    params.delete('personalPage');
    if (search) params.set('search', search);
    else params.delete('search');
    if (topic !== 'All') params.set('topic', topic);
    else params.delete('topic');
    setDraft({ from: location, value: params });
    setSearchParams(params, { replace });
  }

  function filterFromCard(topic: string) {
    // Keep visitors oriented when the card they just used leaves the results.
    updateFilters(searchQuery, topic);
    document.getElementById('topic-select')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  return {
    searchQuery,
    selectedTopic,
    allTopics,
    isFiltering,
    filteredItems,
    handleSearchChange: (value: string) => updateFilters(value, selectedTopic, true),
    handleTopicChange: (topic: string) => updateFilters(searchQuery, topic),
    resetFilters: () => updateFilters('', 'All'),
    filterFromCard,
  };
}
