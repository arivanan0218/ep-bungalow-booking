"use client";

import { useEffect, useRef, useState } from "react";

interface InfiniteScrollProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  itemsPerPage?: number;
  loadingComponent?: React.ReactNode;
  endMessage?: React.ReactNode;
  className?: string;
}

export function InfiniteScroll<T>({
  items,
  renderItem,
  itemsPerPage = 20,
  loadingComponent,
  endMessage,
  className = "",
}: InfiniteScrollProps<T>) {
  const [displayedItems, setDisplayedItems] = useState<T[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observerTarget = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const startIndex = 0;
    const endIndex = itemsPerPage;
    setDisplayedItems(items.slice(startIndex, endIndex));
    setHasMore(items.length > itemsPerPage);
  }, [items, itemsPerPage]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, page]);

  const loadMore = () => {
    const nextPage = page + 1;
    const startIndex = 0;
    const endIndex = nextPage * itemsPerPage;
    const newItems = items.slice(startIndex, endIndex);
    
    setDisplayedItems(newItems);
    setPage(nextPage);
    setHasMore(endIndex < items.length);
  };

  return (
    <div className={className}>
      {displayedItems.map((item, index) => renderItem(item, index))}
      
      {hasMore && (
        <div ref={observerTarget} className="py-4">
          {loadingComponent || (
            <div className="flex justify-center">
              <div className="text-gray-500">Loading more...</div>
            </div>
          )}
        </div>
      )}
      
      {!hasMore && endMessage && (
        <div className="py-4 text-center text-gray-500">
          {endMessage}
        </div>
      )}
    </div>
  );
}
