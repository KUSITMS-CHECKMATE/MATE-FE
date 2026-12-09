import { useEffect, useRef } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BottomTabBar } from "@/shared/ui/BottomTabBar";
import { AvailableTestSection, ClosedTestSection, RewardCarousel } from "@/features/discovery/ui";
import { REWARD_CAROUSEL_IMAGES } from "@/features/discovery/model";
import { useAvailableTests, useCompletedTestsPreview } from "@/features/discovery/api";
import { trackEvent } from "@/shared/lib/analytics";
import { ROUTES } from "@/shared/constants/routes";
import { consumeSharedTestId } from "@/shared/lib/sharedLink";

export const Route = createFileRoute("/discovery/")({
  component: HomePage,
});

function HomePage() {
  const navigate = useNavigate();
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

  // 공유 링크로 들어오면 상세로 바로 열지 않고 발견 탭 위에 상세를 쌓는다.
  // (상세가 첫 화면이면 뒤로 갈 기록이 없어 토스 뒤로가기가 동작하지 않는다)
  // 발견 탭은 쿼리를 지운 주소로 replace해 뒤로 돌아왔을 때 다시 상세로 튀지 않게 한다.
  useEffect(() => {
    const sharedTestId = consumeSharedTestId();
    if (!sharedTestId) return;
    navigate({ to: ROUTES.DISCOVERY, replace: true })
      .then(() => navigate({ to: ROUTES.DISCOVERY_DETAIL, params: { testId: String(sharedTestId) } }))
      .catch((error: unknown) => console.error("shared link navigation error", error));
  }, [navigate]);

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
