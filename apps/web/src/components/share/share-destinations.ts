export type ShareDestinationId =
  | "whatsapp"
  | "x"
  | "telegram"
  | "reddit"
  | "facebook"
  | "email";

export type ShareDestinationInput = {
  title: string;
  text: string;
  url: string;
};

export type ShareDestination = {
  id: ShareDestinationId;
  href: string;
};

export const SHARE_DESTINATION_IDS: readonly ShareDestinationId[] = [
  "whatsapp",
  "x",
  "telegram",
  "reddit",
  "facebook",
  "email",
];

const encoded = (value: string) => encodeURIComponent(value);

export const shareDestinationHref = (
  id: ShareDestinationId,
  input: ShareDestinationInput,
): string => {
  const text = input.text.trim();
  const message = text ? `${text}\n${input.url}` : input.url;
  switch (id) {
    case "whatsapp":
      return `https://wa.me/?text=${encoded(message)}`;
    case "x":
      return `https://x.com/intent/post?text=${encoded(input.text)}&url=${encoded(input.url)}`;
    case "telegram":
      return `https://t.me/share/url?url=${encoded(input.url)}&text=${encoded(input.text)}`;
    case "reddit":
      return `https://www.reddit.com/submit?url=${encoded(input.url)}&title=${encoded(input.title)}`;
    case "facebook":
      return `https://www.facebook.com/sharer/sharer.php?u=${encoded(input.url)}`;
    case "email":
      return `mailto:?subject=${encoded(input.title)}&body=${encoded(message)}`;
  }
};

export const buildShareDestinations = (input: ShareDestinationInput): ShareDestination[] =>
  SHARE_DESTINATION_IDS.map((id) => ({ id, href: shareDestinationHref(id, input) }));
