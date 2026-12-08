import { useEffect, useRef } from "react";
import { Clipboard, Share, partner, tdsEvent } from "@apps-in-toss/web-framework";
import { useToast } from "@toss/tds-mobile";
import { SHARED_TEST_ID_PARAM } from "@/shared/lib/sharedLink";

const ACCESSORY_ID = "share";
const APP_SCHEME = "intoss://mate";

/**
 * 토스 상단 네비게이션 바에 공유 아이콘을 띄우고, 누르면 해당 테스트 상세 링크를 클립보드에 복사한다.
 * 링크는 토스 앱에서 바로 열리도록 Share.createLink(intoss:// 딥링크)로 만든다.
 * 상세로 바로 열면 뒤로 갈 기록이 없으므로, 발견 탭으로 열고 sharedTestId로 상세를 쌓게 한다. (shared/lib/sharedLink)
 */
export function useShareLinkAccessoryButton(testId: string) {
  const { openToast } = useToast();

  const copyLinkRef = useRef<() => Promise<void>>(async () => {});
  useEffect(() => {
    copyLinkRef.current = async () => {
      try {
        const link = await Share.createLink({ path: `${APP_SCHEME}/discovery?${SHARED_TEST_ID_PARAM}=${testId}` });
        await Clipboard.setText(link);
        openToast("링크를 복사했어요", { type: "bottom" });
      } catch (error) {
        console.error("share link copy error", error);
        openToast("링크를 복사하지 못했어요", {
          type: "bottom",
          lottie: "https://static.toss.im/lotties-common/error-yellow-spot.json",
        });
      }
    };
  }, [testId, openToast]);

  useEffect(() => {
    try {
      partner.addAccessoryButton({
        id: ACCESSORY_ID,
        title: "공유하기",
        icon: { name: "icon-share-mono" },
      });
    } catch {
      // 브라우저 환경에서는 무시
    }

    let cleanup: (() => void) | null = null;
    try {
      cleanup = tdsEvent.addEventListener("navigationAccessoryEvent", {
        onEvent: ({ id }) => {
          if (id === ACCESSORY_ID) void copyLinkRef.current();
        },
        onError: (error) => {
          console.error("navigationAccessoryEvent error", error);
        },
      });
    } catch {
      // 브라우저 환경에서는 무시
    }

    return () => {
      cleanup?.();
      partner.removeAccessoryButton().catch(() => {});
    };
  }, []);
}
