import { useEffect, useRef } from "react";

interface Options {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
  /** 바닥에 닿기 전 미리 불러올 여유 거리 */
  rootMargin?: string;
}

// 목록 끝에 둔 sentinel이 화면에 들어오면 다음 페이지를 요청한다.
export function useInfiniteScroll<T extends Element>({
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
  rootMargin = "200px",
}: Options) {
  const sentinelRef = useRef<T>(null);
  const onLoadMoreRef = useRef(onLoadMore);

  useEffect(() => {
    onLoadMoreRef.current = onLoadMore;
  }, [onLoadMore]);

  useEffect(() => {
    const target = sentinelRef.current;
    if (!target || !hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) onLoadMoreRef.current();
      },
      { rootMargin },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, rootMargin]);

  return sentinelRef;
}
