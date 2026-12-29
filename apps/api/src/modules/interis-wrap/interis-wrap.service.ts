import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { InterisWrapReadService } from "./services/interis-wrap-read.service";

export class InterisWrapService {
  static async read(
    username: string,
    year: number,
    locale: Locale = DEFAULT_LOCALE,
  ) {
    return InterisWrapReadService.read(username, year, locale);
  }
}
