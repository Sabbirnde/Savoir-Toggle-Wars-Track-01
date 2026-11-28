import { useId, type SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

export function ChatGptMark({ size = 16, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <path
        fill="#10a37f"
        d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"
      />
    </svg>
  );
}

export function GeminiMark({ size = 16, ...props }: IconProps) {
  const gradId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id={gradId} x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1c7dff" />
          <stop offset="50%" stopColor="#8b6ef3" />
          <stop offset="100%" stopColor="#e56b7d" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${gradId})`}
        d="M12 0C12.35 6.45 17.55 11.65 24 12C17.55 12.35 12.35 17.55 12 24C11.65 17.55 6.45 12.35 0 12C6.45 11.65 11.65 6.45 12 0Z"
      />
    </svg>
  );
}

export function GoogleGMark({ size = 16, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

export function AiOverviewsMark({ size = 16, ...props }: IconProps) {
  const gradId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id={gradId} x1="2" y1="20" x2="22" y2="4" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4285F4" />
          <stop offset="35%" stopColor="#34A853" />
          <stop offset="70%" stopColor="#FBBC05" />
          <stop offset="100%" stopColor="#EA4335" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${gradId})`}
        d="M9.5 2.5C9.8 6.9 13.1 10.2 17.5 10.5C13.1 10.8 9.8 14.1 9.5 18.5C9.2 14.1 5.9 10.8 1.5 10.5C5.9 10.2 9.2 6.9 9.5 2.5Z"
      />
      <path
        fill="#4285F4"
        d="M19.2 13.2C19.35 15.1 20.85 16.6 22.75 16.75C20.85 16.9 19.35 18.4 19.2 20.3C19.05 18.4 17.55 16.9 15.65 16.75C17.55 16.6 19.05 15.1 19.2 13.2Z"
      />
      <rect x="3" y="20.5" width="11" height="2" rx="1" fill="#34A853" />
    </svg>
  );
}

export function AiModeMark({ size = 16, ...props }: IconProps) {
  const gradId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id={gradId} x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EA4335" />
          <stop offset="33%" stopColor="#FBBC05" />
          <stop offset="66%" stopColor="#34A853" />
          <stop offset="100%" stopColor="#4285F4" />
        </linearGradient>
      </defs>
      <circle cx="10.8" cy="10.8" r="7.2" stroke={`url(#${gradId})`} strokeWidth="2.4" />
      <path
        d="M16.2 16.2L21 21"
        stroke="#4285F4"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        fill={`url(#${gradId})`}
        d="M10.8 6.8C11.05 9 12.6 10.55 14.8 10.8C12.6 11.05 11.05 12.6 10.8 14.8C10.55 12.6 9 11.05 6.8 10.8C9 10.55 10.55 9 10.8 6.8Z"
      />
    </svg>
  );
}

export function PerplexityMark({ size = 16, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M12 2v20M5.2 6.8L12 12l6.8-5.2M5.2 17.2L12 12l6.8 5.2M6.5 2.8L12 7.4l5.5-4.6v4.4H6.5V2.8ZM5.2 6.8v10.4M18.8 6.8v10.4"
        stroke="#22b8cf"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ClaudeMark({ size = 16, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <g fill="#d97757">
        <path d="M12 1.2l1.25 8.1 5.75-5.8-4.55 6.85 8.2-1.45-7.45 3.6 7.45 3.6-8.2-1.45 4.55 6.85-5.75-5.8L12 22.8l-1.25-8.1-5.75 5.8 4.55-6.85-8.2 1.45 7.45-3.6-7.45-3.6 8.2 1.45L5 3.5l5.75 5.8L12 1.2z" />
      </g>
    </svg>
  );
}

export function CopilotMark({ size = 16, ...props }: IconProps) {
  const gradA = useId();
  const gradB = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id={gradA} x1="2" y1="6" x2="14" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
        <linearGradient id={gradB} x1="10" y1="5" x2="22" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${gradA})`}
        d="M7.6 5.2c2.5 0 4.1 1.7 4.7 4.4l.7 3.1c.5 2.1 1.6 3.3 3.4 3.3h2.1c1.7 0 3.2-1.3 3.5-3 .3-2-1.1-3.8-3.1-3.8-.9 0-1.7.4-2.3 1l-.9-3.9C17 4.9 18.6 4.2 20.3 4.5 22.6 5 24.1 7.2 23.9 9.7c-.2 4.8-3.2 9.1-7.8 9.1-2.6 0-4.4-1.5-5.2-4.6l-.8-3.2C9.6 8.9 8.5 7.8 6.9 7.8c-1.7 0-3 1.4-2.9 3.1 0 1.4 1 2.6 2.3 2.8l.8 3.6C4 17.5 1.1 14.9 1 11.4.9 7.9 3.9 5.2 7.6 5.2Z"
      />
      <path
        fill={`url(#${gradB})`}
        opacity="0.85"
        d="M16.4 18.8c-2.5 0-4.1-1.7-4.7-4.4l-.7-3.1c-.5-2.1-1.6-3.3-3.4-3.3H5.5c-1.7 0-3.2 1.3-3.5 3-.3 2 1.1 3.8 3.1 3.8.9 0 1.7-.4 2.3-1l.9 3.9c-1.3 1.4-2.9 2.1-4.6 1.8C1.4 19 0 16.8.1 14.3.3 9.5 3.3 5.2 7.9 5.2c2.6 0 4.4 1.5 5.2 4.6l.8 3.2c.5 2.1 1.6 3.2 3.2 3.2 1.7 0 3-1.4 2.9-3.1 0-1.4-1-2.6-2.3-2.8l-.8-3.6c3.1-.2 6 2.4 6.1 5.9.1 3.5-2.9 6.2-6.6 6.2Z"
      />
    </svg>
  );
}

export function BingMark({ size = 16, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <path
        fill="#008373"
        d="M5 2v16.5L9.5 21l9.5-5.5v-4.8L11.8 8l1.7 4.2 3.2 1.5-7.2 4.2V4.2L5 2Z"
      />
    </svg>
  );
}

export function BotFallbackMark({ size = 16, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <rect x="4" y="6.5" width="16" height="12" rx="3.5" stroke="#94a3b8" strokeWidth="1.7" />
      <path d="M12 3v3.5M9 12.5h.01M15 12.5h.01" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function EngineLogo({
  name,
  size = 16,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const key = name.toLowerCase();
  if (key.includes("chatgpt") || key.includes("gpt") || key.includes("oai")) {
    return <ChatGptMark size={size} className={className} />;
  }
  if (key.includes("gemini")) {
    return <GeminiMark size={size} className={className} />;
  }
  if (key.includes("overview")) {
    return <AiOverviewsMark size={size} className={className} />;
  }
  if (key.includes("googlebot") || key.includes("extended")) {
    return <GoogleGMark size={size} className={className} />;
  }
  if (key.includes("ai mode")) {
    return <AiModeMark size={size} className={className} />;
  }
  if (key.includes("perplexity")) {
    return <PerplexityMark size={size} className={className} />;
  }
  if (key.includes("claude")) {
    return <ClaudeMark size={size} className={className} />;
  }
  if (key.includes("copilot")) {
    return <CopilotMark size={size} className={className} />;
  }
  if (key.includes("bing")) {
    return <BingMark size={size} className={className} />;
  }
  return <BotFallbackMark size={size} className={className} />;
}
