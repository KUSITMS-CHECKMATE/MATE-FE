import { useEffect, useRef } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BottomTabBar } from "@/shared/ui/BottomTabBar";
import { AvailableTestSection, ClosedTestSection, RewardCarousel } from "@/features/discovery/ui";
import { REWARD_CAROUSEL_IMAGES } from "@/features/discovery/model";
import { useAvailableTests, useCompletedTestsPreview } from "@/features/discovery/api";
import { trackEvent } from "@/shared/lib/analytics";
import { ROUTES } from "@/shared/constants/routes";

export const Route = createFileRoute("/discovery/")({
  // 공유 링크(intoss://mate/discovery?sharedTestId=N)로 진입하면 발견 탭 위에 상세를 쌓는다.
  validateSearch: (search: Record<string, unknown>): { sharedTestId?: number } => {
    const sharedTestId = Number(search.sharedTestId);
    return Number.isInteger(sharedTestId) && sharedTestId > 0 ? { sharedTestId } : {};
  },
  component: HomePage,
});

function HomePage() {
  const navigate = useNavigate();
  const { sharedTestId } = Route.useSearch();
  const available = useAvailableTests();
  const completed = useCompletedTestsPreview();
  const { data } = available;

  // 포커스 복귀 등으로 인한 리페치 시 view_item_list가 중복 발생하지 않도록 최초 1회만 전송한다.
  const trackedRef = useRef(false);
  useEffect(() => {
    if (data && !trackedRef.current) {
      trackEvent("view_item_list", { list_name: "discovery" });
      trackedRef.current = true;
    }
  }, [data]);

  // 딥링크로 상세에 바로 들어오면 뒤로 갈 기록이 없어 토스 뒤로가기가 동작하지 않는다.
  // 발견 탭을 기록에 남긴 뒤(파라미터 제거) 상세를 push해 뒤로가기 시 발견 탭으로 돌아오게 한다.
  const handledSharedRef = useRef(false);
  useEffect(() => {
    if (!sharedTestId || handledSharedRef.current) return;
    handledSharedRef.current = true;
    navigate({ to: ROUTES.DISCOVERY, search: {}, replace: true })
      .then(() => navigate({ to: ROUTES.DISCOVERY_DETAIL, params: { testId: String(sharedTestId) } }))
      .catch((error: unknown) => console.error("shared link navigation error", error));
  }, [sharedTestId, navigate]);

  const goToDetail = (testId: number) =>
    navigate({ to: ROUTES.DISCOVERY_DETAIL, params: { testId: String(testId) } });

  return (
    <div className="flex flex-col pb-44">
      <div className="pt-6 flex flex-col gap-2">
        <RewardCarousel images={REWARD_CAROUSEL_IMAGES} />
        <AvailableTestSection
          tests={available.tests}
          isLoading={available.isLoading}
          isError={available.isError}
          hasMore={available.hasNextPage}
          onRetry={() => available.refetch()}
          onLoadMore={() => {
            if (!available.isFetchingNextPage) available.fetchNextPage();
          }}
          onSelect={goToDetail}
        />
        <ClosedTestSection
          tests={completed.tests}
          hasMore={completed.hasMore}
          onSelect={goToDetail}
          onMore={() => navigate({ to: ROUTES.DISCOVERY_COMPLETED })}
        />
      </div>
      <BottomTabBar activeTab="discover" />
    </div>
  );
}
