import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { YearReviewReadService } from "./services/year-review-read.service";

export class YearReviewService {
  static async read(
    username: string,
    year: number,
    locale: Locale = DEFAULT_LOCALE,
  ) {
    return YearReviewReadService.read(username, year, locale);
  }
}
