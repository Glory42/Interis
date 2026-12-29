import { Mail } from "lucide-react";
import type { ShareDestinationId } from "./share-destinations";

type IconProps = {
  id: ShareDestinationId;
  className?: string;
};

export const ShareDestinationIcon = ({ id, className = "size-4" }: IconProps) => {
  if (id === "email") return <Mail aria-hidden className={className} />;
  const common = {
    "aria-hidden": true,
    viewBox: "0 0 24 24",
    className,
  } as const;
  switch (id) {
    case "whatsapp":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.5 11.6a8.5 8.5 0 0 1-12.4 7.4L3 20.5l1.6-4.8A8.5 8.5 0 1 1 20.5 11.6Z" />
          <path d="M8.7 8.4c.2-.5.5-.5.7-.5h.5c.2 0 .4 0 .6.5l.8 2c.1.3 0 .5-.1.7l-.4.5c-.1.2-.2.3 0 .6.3.6.8 1.2 1.3 1.6.6.5 1.1.7 1.4.8.2.1.4.1.6-.1l.6-.7c.2-.2.4-.2.6-.1l1.9.9c.3.1.4.3.4.5v.4c0 .4-.2.8-.5 1.1-.4.4-.9.5-1.4.5-1.2 0-2.9-.6-4.4-1.9-1.6-1.3-2.7-3-2.9-4.2-.1-.8 0-1.5.3-2.1Z" />
        </svg>
      );
    case "x":
      return (
        <svg {...common} fill="currentColor">
          <path d="M18.7 3H21l-6.8 7.8L22.3 21h-6.2l-4.8-6.3L5.7 21H3.4l7.3-8.4L2.7 3h6.4l4.3 5.7L18.7 3Zm-1.1 16.1h1.3L7.1 4.5H5.7l11.9 14.6Z" />
        </svg>
      );
    case "telegram":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21.5 2.5 10.8 13.2" />
          <path d="M21.5 2.5 15 20.5l-4.2-7.3-7.3-4.2L21.5 2.5Z" />
        </svg>
      );
    case "reddit":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="13" r="7.5" />
          <path d="M12 5.5 13 2l3 1" />
          <circle cx="9.2" cy="12.3" r="1" fill="currentColor" stroke="none" />
          <circle cx="14.8" cy="12.3" r="1" fill="currentColor" stroke="none" />
          <path d="M9.3 15.8c1.5 1 3.9 1 5.4 0" />
        </svg>
      );
    case "facebook":
      return (
        <svg {...common} fill="currentColor">
          <path d="M14 8.5h3V5h-3c-2.8 0-5 2.2-5 5v2.5H6v3.5h3V21h3.5v-5H16l.8-3.5h-4.3V10c0-.8.6-1.5 1.5-1.5Z" />
        </svg>
      );
  }
};
