import { getPortfolioSummary } from "@/lib/portfolio-summary";
import { textResponse } from "@/lib/text-response";

export const dynamic = "force-static";

export function GET() {
  return textResponse(getPortfolioSummary());
}
