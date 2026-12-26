import type { WidenStrings } from "../types";
import type { enThemes } from "../en/themes";

export const trThemes = {
  descriptions: {
    rosePine: "Gerçek Rosé Pine paleti: eylemler için iris, filmler için gül, diziler için köpük.",
    nullLog: "Saf siyah AMOLED terminal: eylemler için yeşil fosfor, filmler için kehribar, diziler için turkuaz.",
    nitrate:
      "Eski nitrat film stoğu: kahverengi-siyah selüloit, kehribar projeksiyon ışığı, filmler için kırmızı-turuncu ve diziler için bakır yeşili.",
    thisIsCinema:
      "Gümüş perde noir: mürekkep siyahı, sıcak fildişi ve film şeridi grileri, beğeniler için tek bir kırmızı vurgu.",
    redRoom:
      "Gizli tatil baskısı: kadife kırmızısı, şeker kırmızısı ve çam yeşili; havada kar, her şeritte peri ışıkları.",
  },
} as const satisfies WidenStrings<typeof enThemes>;
