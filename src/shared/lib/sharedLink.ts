import { Environment } from "@apps-in-toss/web-framework";

export const SHARED_TEST_ID_PARAM = "sharedTestId";

const toTestId = (value: unknown): number | undefined => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : undefined;
};

// 진입 URL에서 공유된 테스트 ID를 찾는다. 앱인토스가 쿼리를 넘기는 형태가 환경마다 달라 모두 확인한다.
// - intoss://mate/discovery?sharedTestId=1                    (일반 쿼리)
// - intoss-private://mate/discovery?_deploymentId=..&queryParams={"sharedTestId":1} (테스트 스킴: 인코딩된 JSON)
// - ...?deep_link_value=<인코딩된 intoss:// 링크>              (구버전 토스앱 공유 링크)
function parseSharedTestId(rawUrl: string, depth = 0): number | undefined {
  if (!rawUrl || depth > 2) return undefined;

  let params: URLSearchParams;
  try {
    params = new URL(rawUrl).searchParams;
  } catch {
    return undefined;
  }

  const direct = toTestId(params.get(SHARED_TEST_ID_PARAM));
  if (direct) return direct;

  const queryParams = params.get("queryParams");
  if (queryParams) {
    try {
      const parsed: unknown = JSON.parse(queryParams);
      if (parsed && typeof parsed === "object" && SHARED_TEST_ID_PARAM in parsed) {
        const id = toTestId((parsed as Record<string, unknown>)[SHARED_TEST_ID_PARAM]);
        if (id) return id;
      }
    } catch {
      // JSON이 아니면 무시
    }
  }

  const deepLinkValue = params.get("deep_link_value");
  if (deepLinkValue) return parseSharedTestId(deepLinkValue, depth + 1);

  return undefined;
}

function readInitialURL(): string {
  try {
    return Environment.initialURL ?? "";
  } catch {
    // 브라우저(토스 앱 밖)에서는 네이티브 브릿지가 없다.
    return "";
  }
}

let captured: number | undefined;
let consumed = false;

/**
 * 앱 부팅 시(라우터가 주소를 바꾸기 전) 한 번 호출해 공유된 테스트 ID를 잡아 둔다.
 * 토스 진입 스킴(Environment.initialURL)을 우선 보고, 없으면 현재 웹뷰 주소를 본다.
 */
export function captureSharedTestId() {
  const initialURL = readInitialURL();
  if (initialURL) console.info("[sharedLink] initialURL", initialURL);
  captured = parseSharedTestId(initialURL) ?? parseSharedTestId(window.location.href);
}

/** 잡아 둔 공유 테스트 ID를 한 번만 돌려준다. (이후 호출은 undefined) */
export function consumeSharedTestId(): number | undefined {
  if (consumed) return undefined;
  consumed = true;
  return captured;
}
