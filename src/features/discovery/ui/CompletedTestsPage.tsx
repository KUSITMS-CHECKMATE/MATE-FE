import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { graniteEvent } from "@apps-in-toss/web-framework";
import { Asset, Result, Skeleton, Spacing } from "@toss/tds-mobile";
import { ClosedTestGrid } from "./ClosedTestGrid";
import { CreateTestBanner } from "./CreateTestBanner";
import { SectionHeader } from "./SectionHeader";
import { useCompletedTests } from "../api";
import { useInfiniteScroll } from "@/shared/hooks/useInfiniteScroll";
import { ROUTES } from "@/shared/constants/routes";
import { trackEvent } from "@/shared/lib/analytics";

const SKELETON_COUNT = 4;

export function CompletedTestsPage() {
  const navigate = useNavigate();
  const { tests, isLoading, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } = useCompletedTests();

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;
    try {
      unsubscribe = graniteEvent.addEventListener("backEvent", {
        onEvent: () => {
          window.history.back();
        },
        onError: (error) => {
          console.error("backEvent error", error);
        },
      });
    } catch {
      console.warn("backEvent listener not supported in browser");
    }
    return () => {
      unsubscribe?.();
    };
  }, []);

  const sentinelRef = useInfiniteScroll<HTMLDivElement>({
    hasNextPage,
    isFetchingNextPage,
    onLoadMore: () => fetchNextPage(),
  });

  const goToDetail = (testId: number) =>
    navigate({ to: ROUTES.DISCOVERY_DETAIL, params: { testId: String(testId) } });

  // 테스트 탭의 "테스트 만들기"와 동일하게 새 테스트 생성 퍼널로 진입한다.
  const goToCreate = () => {
    trackEvent("create_test_start", {});
    navigate({ to: ROUTES.TEST_CREATE, search: { draftId: undefined, payment: false, resume: false } });
  };

  return (
    <div className="flex flex-col pb-6">
      <Spacing size={36} />
      <SectionHeader
        title={"종료됐지만\n이런 테스트도 있었어요"}
        description="다양한 서비스 구경해요"
        iconSrc="https://static.toss.im/2d-icons/color/png/4x/icon-alltab-finance-grey.png"
      />

      {isLoading ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 px-6 pt-3">
          {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
            <Skeleton key={i} custom={["card"]} repeatLastItemCount={0} height={200} background="greyOpacity100" />
          ))}
        </div>
      ) : isError ? (
        <Result
          title="테스트 목록을 불러오지 못했어요"
          description="잠시 후 다시 시도해 주세요"
          figure={
            <Asset.Lottie
              frameShape={Asset.frameShape.CleanW60}
              src="https://static.toss.im/lotties-common/error-spot.json"
              aria-hidden={true}
            />
          }
          button={
            <Result.Button color="dark" variant="weak" onClick={() => refetch()}>
              다시 시도하기
            </Result.Button>
          }
        />
      ) : tests.length === 0 ? (
        <Result
          title="종료된 테스트가 없어요"
          figure={
            <Asset.Lottie
              frameShape={Asset.frameShape.CleanW60}
              src="https://static.toss.im/lotties-common/empty-spot.json"
              aria-hidden={true}
            />
          }
        />
      ) : (
        <>
          <ClosedTestGrid tests={tests} onSelect={goToDetail} />
          <div ref={sentinelRef} aria-hidden={true} />
          {isFetchingNextPage && (
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 px-6 pt-3">
              {Array.from({ length: 2 }).map((_, i) => (
                <Skeleton key={i} custom={["card"]} repeatLastItemCount={0} height={200} background="greyOpacity100" />
              ))}
            </div>
          )}
        </>
      )}

      {!hasNextPage && (
        <>
          <Spacing size={16} />
          <CreateTestBanner onCreate={goToCreate} />
        </>
      )}
    </div>
  );
}
