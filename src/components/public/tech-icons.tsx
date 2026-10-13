import React from "react";

export function TechIcon({ name, className = "w-6 h-6" }: { name: string; className?: string }) {
  const normalized = name.toLowerCase().trim();

  // Next.js
  if (normalized.includes("next")) {
    return (
      <svg className={className} viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="90" cy="90" r="90" fill="currentColor" className="text-foreground" />
        <path
          d="M149.508 157.438L69.1478 54H54V125.97H66.1136V69.3836L139.999 164.845C143.333 162.614 146.509 160.137 149.508 157.438Z"
          fill="var(--background)"
        />
        <rect x="115" y="54" width="12" height="72" fill="var(--background)" />
      </svg>
    );
  }

  // React
  if (normalized.includes("react")) {
    return (
      <svg className={className} viewBox="-11.5 -10.23174 23 20.46348" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="0" cy="0" r="2.05" fill="#61DAFB" />
        <g stroke="#61DAFB" strokeWidth="1" fill="none">
          <ellipse rx="11" ry="4.2" />
          <ellipse rx="11" ry="4.2" transform="rotate(60)" />
          <ellipse rx="11" ry="4.2" transform="rotate(120)" />
        </g>
      </svg>
    );
  }

  // TypeScript
  if (normalized.includes("typescript") || normalized === "ts") {
    return (
      <svg className={className} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
        <rect width="128" height="128" rx="16" fill="#3178C6" />
        <path
          d="M71.74 95.89V85.74H84.34V42H95.83V85.74H108.43V95.89H71.74ZM58.7 52.14H46.43V95.89H35.04V52.14H22.77V42H58.7V52.14Z"
          fill="white"
        />
      </svg>
    );
  }

  // JavaScript
  if (normalized.includes("javascript") || normalized === "js") {
    return (
      <svg className={className} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
        <rect width="128" height="128" rx="16" fill="#F7DF1E" />
        <path
          d="M67.312 95.89c3.155 5.568 7.375 8.784 15.65 8.784 7.625 0 12.78-3.792 12.78-9.037 0-6.326-5.06-8.604-13.54-12.275l-4.639-2.001c-13.37-5.74-22.18-13.06-22.18-28.78 0-14.33 11.02-25.13 28.32-25.13 12.28 0 20.97 4.55 26.87 14.88l-9.87 6.32c-3.155-5.56-6.525-7.795-17-7.795-6.525 0-10.74 3.626-10.74 8.017 0 5.483 3.37 7.761 11.43 11.22l4.639 2.001c15.65 6.666 24.58 13.88 24.58 29.83 0 17.13-13.37 26.97-31.57 26.97-17.51 0-28.32-8.52-33.53-18.73l10.87-6.28zM31.25 97.47c3.16 3.16 6.32 5.16 11.68 5.16 5.89 0 9.68-2.63 9.68-12.73V42h13.05v48.1c0 17.55-10.32 25.35-24.1 25.35-10.53 0-17.68-5.37-21.26-12.53l10.95-5.45z"
          fill="#000"
        />
      </svg>
    );
  }

  // Node.js
  if (normalized.includes("node")) {
    return (
      <svg className={className} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M64 8.3L8.8 40.2v63.7L64 135.7l55.2-31.9V40.2L64 8.3zm0 18.6l39 22.5-39 22.5-39-22.5 39-22.5zM22.8 52.8l35.2 20.3v40.6L22.8 93.4V52.8zm47.2 60.9V73.1l35.2-20.3v40.6l-35.2 20.3z"
          fill="#539E43"
        />
      </svg>
    );
  }

  // Express.js
  if (normalized.includes("express")) {
    return (
      <svg className={className} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M24 64c0-22.091 17.909-40 40-40s40 17.909 40 40-17.909 40-40 40-40-17.909-40-40z"
          fill="currentColor"
          className="text-muted/40"
        />
        <text
          x="64"
          y="72"
          fontSize="24"
          fontWeight="bold"
          textAnchor="middle"
          fill="currentColor"
          className="text-foreground"
          fontFamily="system-ui, sans-serif"
        >
          ex
        </text>
      </svg>
    );
  }

  // Nest.js
  if (normalized.includes("nest")) {
    return (
      <svg className={className} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M117.8 43.1C108.6 20.6 86.4 7.6 63.8 8.1 36.3 8.7 13.9 28.5 10.4 55.7c-3.8 29.5 14.8 56.4 43.4 63.1 30.6 7.2 61.2-11.4 67.8-42.3.8-3.7.6-7.5-.2-11.2-.4-1.8-1.5-2.7-3.1-2.2-1.6.5-2.2 1.8-2.6 3.5-5 21.6-22.7 37.7-44.8 39.5-25.1 2-46.7-14.9-51.4-39.7-4.9-25.8 11.2-49.8 36.8-54.8 23.4-4.5 45.4 9.1 53 31.9 1.4 4.3 2.1 8.8 2.3 13.3.1 2.3 1.2 3.6 3.2 3.6 2.1 0 3-1.4 2.8-3.7-.4-4.7-1.3-9.4-2.8-13.9z"
          fill="#E0234E"
        />
        <path
          d="M68.5 39.4c-13.8 0-25 11.2-25 25s11.2 25 25 25 25-11.2 25-25-11.2-25-25-25zm0 43.6c-10.3 0-18.6-8.3-18.6-18.6S58.2 45.8 68.5 45.8 87.1 54.1 87.1 64.4 78.8 83 68.5 83z"
          fill="#E0234E"
        />
      </svg>
    );
  }

  // PostgreSQL
  if (normalized.includes("postgres")) {
    return (
      <svg className={className} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M98.6 62.4c-.6-1.5-1.5-2.9-2.6-4-3.5-3.6-8.7-5.1-13.5-4.1-1.3.3-2.6.7-3.8 1.4-1.2-3.8-3.4-7.2-6.5-9.8-5.3-4.4-12.2-6.4-19.1-5.7-4.1.4-8 1.8-11.5 4-4.8 3.1-8.4 7.6-10.4 12.9-2.7 7.2-2.7 15.2 0 22.4 1.8 4.7 4.9 8.7 9 11.6 4.6 3.2 10.2 4.9 15.8 4.9h.8c6.4-.3 12.6-2.9 17.2-7.3 2.8-2.7 4.9-6.1 6.1-9.9 2.5.3 5-.2 7.3-1.4 2.6-1.4 4.6-3.7 5.6-6.5 1-2.8.9-5.9-.4-8.5z"
          fill="#336791"
        />
        <path
          d="M64 20C39.7 20 20 39.7 20 64s19.7 44 44 44 44-19.7 44-44S88.3 20 64 20zm24.8 48.7c-.8 2.2-2.4 4-4.5 5.1-1.8 1-3.8 1.4-5.8 1.1-.9 2.9-2.5 5.5-4.7 7.6-3.7 3.5-8.6 5.6-13.7 5.8h-.6c-4.5 0-9-1.4-12.7-3.9-3.3-2.3-5.8-5.5-7.2-9.3-2.2-5.8-2.2-12.2 0-18 1.6-4.2 4.5-7.8 8.3-10.3 2.8-1.8 6-2.9 9.3-3.2 5.5-.6 11 1 15.2 4.5 2.5 2.1 4.2 4.8 5.2 7.8 1-.5 2-.8 3-.1 3.8-.8 8 .4 10.8 3.3.9.9 1.6 2 2.1 3.2 1 2.1 1.1 4.5.1 6.5z"
          fill="#336791"
        />
      </svg>
    );
  }

  // MongoDB
  if (normalized.includes("mongo")) {
    return (
      <svg className={className} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M65.7 13.2c-1.3-1.6-3.5-1.6-4.8 0-9.2 11.2-31.5 41.5-31.5 69.8 0 24.3 15.5 43.1 33.6 44.9v-114.7zm-2.8 114.7c18.1-1.8 33.6-20.6 33.6-44.9 0-28.3-22.3-58.6-31.5-69.8-1.3-1.6-3.5-1.6-4.8 0L62.9 127.9z"
          fill="#47A248"
        />
      </svg>
    );
  }

  // Mongoose
  if (normalized.includes("mongoose")) {
    return (
      <svg className={className} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M96 32c-6.6 0-12 5.4-12 12v40c0 6.6 5.4 12 12 12s12-5.4 12-12V44c0-6.6-5.4-12-12-12zm-32 8c-6.6 0-12 5.4-12 12v32c0 6.6 5.4 12 12 12s12-5.4 12-12V52c0-6.6-5.4-12-12-12zm-32 8c-6.6 0-12 5.4-12 12v24c0 6.6 5.4 12 12 12s12-5.4 12-12V60c0-6.6-5.4-12-12-12z"
          fill="#880000"
        />
      </svg>
    );
  }

  // Tailwind CSS
  if (normalized.includes("tailwind")) {
    return (
      <svg className={className} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M37.5 43.5c4-16 16-24 36-24 24 0 31 16 39.5 24 6 5.5 13 8.5 21 8.5-4 16-16 24-36 24-24 0-31-16-39.5-24-6-5.5-13-8.5-21-8.5zm-36 36c4-16 16-24 36-24 24 0 31 16 39.5 24 6 5.5 13 8.5 21 8.5-4 16-16 24-36 24-24 0-31-16-39.5-24-6-5.5-13-8.5-21-8.5z"
          fill="#06B6D4"
        />
      </svg>
    );
  }

  // HTML / HTML5
  if (normalized.includes("html")) {
    return (
      <svg className={className} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
        <path d="M19.4 114.7L9.8 7.3h108.4l-9.6 107.4-44.6 12.3-44.6-12.3z" fill="#E44D26" />
        <path d="M64 117.8l36.5-10.1 8-89.9H64v100z" fill="#F16529" />
        <path
          d="M64 48.6H43.9l-1.4-15.6H64V21.1H27.1l4.1 45.4H64v-17.9zm0 35.8l-.2.1-17.4-4.7-1.1-12.5H33.4l2.2 24.5 28.4 7.9v-15.3z"
          fill="#EBEBEB"
        />
        <path
          d="M64 66.5h18.2l-1.7 18.9-16.5 4.5v15.3l28.3-7.9 3.9-43.7H64v12.9zm0-33.5v11.9h34.6l1-11.9H64z"
          fill="#fff"
        />
      </svg>
    );
  }

  // CSS / CSS3
  if (normalized.includes("css")) {
    return (
      <svg className={className} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
        <path d="M19.4 114.7L9.8 7.3h108.4l-9.6 107.4-44.6 12.3-44.6-12.3z" fill="#1572B6" />
        <path d="M64 117.8l36.5-10.1 8-89.9H64v100z" fill="#33A9DC" />
        <path
          d="M64 48.6H43.9l-1.4-15.6H64V21.1H27.1l4.1 45.4H64v-17.9zm0 35.8l-.2.1-17.4-4.7-1.1-12.5H33.4l2.2 24.5 28.4 7.9v-15.3z"
          fill="#EBEBEB"
        />
        <path
          d="M64 66.5h18.2l-1.7 18.9-16.5 4.5v15.3l28.3-7.9 3.9-43.7H64v12.9zm0-33.5v11.9h34.6l1-11.9H64z"
          fill="#fff"
        />
      </svg>
    );
  }

  // Docker
  if (normalized.includes("docker")) {
    return (
      <svg className={className} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M120.3 54.3c-2.3-1.7-7.4-2.5-11.4-.4-1.2-7.5-6.8-12.7-14.8-13.8l-2.4-.3-.8 2.3c-3 8.7-.9 16.5 4.7 22.3-3.6 2-8.5 2.6-14.5 2.6H10.1C7.8 67 6 68.8 6 71.1c1.5 23.3 19 41.5 45.8 41.5 35.7 0 58.7-20.2 68.9-48.7 6.1-.5 10.9-4.8 11.8-4.9.4-.2.7-.4.9-.7.7-1 .3-3.2-3.1-4zM24.2 46.1h10.9v10.9H24.2V46.1zm13.6 0h10.9v10.9H37.8V46.1zm13.6 0h10.9v10.9H51.4V46.1zm13.6 0h10.9v10.9H65V46.1zm-38.6 13.6h10.9v10.9H26.4V59.7zm13.6 0h10.9v10.9H40V59.7zm13.6 0h10.9v10.9H53.6V59.7zm13.6 0h10.9v10.9H67.2V59.7z"
          fill="#2496ED"
        />
      </svg>
    );
  }

  // Git
  if (normalized === "git" || normalized.includes("git ")) {
    return (
      <svg className={className} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M124.7 57.3L70.7 3.3c-4.4-4.4-11.6-4.4-16 0L3.3 54.7c-4.4 4.4-4.4 11.6 0 16l54 54c4.4 4.4 11.6 4.4 16 0l51.4-51.4c4.4-4.4 4.4-11.6 0-16zM69.8 77.2V63.6c-5.4 1.1-8.7 3.9-10.4 6.8-1.5 2.6-1.7 4.9-1.7 5.1-.3 4.3-3.9 7.6-8.2 7.6-4.6 0-8.3-3.7-8.3-8.3 0-4.3 3.3-7.9 7.6-8.3v-1.1c0-6.7 4.1-13.4 11-17 3.8-2 8.3-2.9 13.1-2.9v-7.8l17.7 13.9-17.7 13.9v-7.4c-4.2 0-8 .9-10.8 2.5-4.4 2.5-6.9 6.8-7 11.7 1.8-1 4.1-1.6 6.5-1.6 7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2-7.3 0-13.2-5.9-13.2-13.2 0-.8.1-1.7.3-2.5-2.2-.4-3.9-2.3-3.9-4.7 0-2.6 2.1-4.8 4.8-4.8 1.1 0 2.2.4 3 1.1.8-.7 1.9-1.1 3.1-1.1 2.3 0 4.2 1.6 4.6 3.8 2 .1 3.9.7 5.4 1.7 1.9 1.3 3.2 3.1 4 5.3h10.4z"
          fill="#F05032"
        />
      </svg>
    );
  }

  // GitHub
  if (normalized.includes("github")) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
        />
      </svg>
    );
  }

  // Linux
  if (normalized.includes("linux")) {
    return (
      <svg className={className} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M93.3 84.7c-1.3-4.2-3.8-7.9-7.1-10.7-2.3-2-5-3.5-7.9-4.5 1.1-2.9 1.7-6 1.7-9.3 0-14.7-10.4-26.7-24-26.7-13.6 0-24 12-24 26.7 0 3.3.6 6.4 1.7 9.3-2.9 1-5.6 2.5-7.9 4.5-3.3 2.8-5.8 6.5-7.1 10.7-1.8 5.7-1.4 11.9 1.1 17.2 2.5 5.3 6.9 9.3 12.3 11.3 5.4 2 11.3 1.7 16.5-.8 2.3-1.1 4.3-2.6 6-4.4 2.2 1.8 4.7 3.2 7.4 4.2 4.9 1.8 10.2 2 15.2.6 5-1.4 9.4-4.5 12.4-8.7 3-4.2 4.4-9.3 3.9-14.5-.4-4.2-2.1-8.2-5.2-11.2z"
          fill="#FCC624"
        />
        <circle cx="50" cy="56" r="4" fill="#000" />
        <circle cx="66" cy="56" r="4" fill="#000" />
        <ellipse cx="58" cy="65" rx="7" ry="4" fill="#E67E22" />
      </svg>
    );
  }

  // VS Code
  if (normalized.includes("vs code") || normalized.includes("vscode")) {
    return (
      <svg className={className} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M97.3 12.2c-2.3-.9-5-.4-6.8 1.2L42.2 55.7 20.4 39.1c-2.1-1.6-5.1-1.6-7.2.1L3.5 46.9c-2.3 1.8-2.6 5.1-.8 7.3l19.5 24.3-19.5 24.3c-1.8 2.2-1.5 5.5.8 7.3l9.7 7.7c2.1 1.7 5.1 1.7 7.2.1l21.8-16.6 48.3 42.3c1.8 1.6 4.5 2.1 6.8 1.2 2.3-.9 3.8-3.1 3.8-5.6V17.8c0-2.5-1.5-4.7-3.8-5.6zM88.7 93.3L48.2 64l40.5-29.3v58.6z"
          fill="#007ACC"
        />
      </svg>
    );
  }

  // Vercel
  if (normalized.includes("vercel")) {
    return (
      <svg className={className} viewBox="0 0 1155 1000" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
        <path d="M577.346 0L1154.69 1000H0L577.346 0Z" />
      </svg>
    );
  }

  // Cloudflare
  if (normalized.includes("cloudflare")) {
    return (
      <svg className={className} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M93.3 53.6c-1.9-10.8-11.2-18.9-22.3-18.9-8.4 0-15.8 4.7-19.7 11.7-2.7-.9-5.6-1.3-8.6-1.3-13.6 0-24.8 10.4-26 23.6-7.6 1.4-13.2 7.9-13.2 15.9 0 9 7.3 16.3 16.3 16.3h71.8c9 0 16.3-7.3 16.3-16.3 0-7.3-4.8-13.5-11.6-15.6-.1-5.1-1.1-10.2-3-15.4z"
          fill="#F38020"
        />
      </svg>
    );
  }

  // NeonDB
  if (normalized.includes("neon")) {
    return (
      <svg className={className} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
        <rect width="128" height="128" rx="24" fill="#00E599" />
        <path d="M38 34h16l24 38V34h14v60H78L52 54v40H38V34z" fill="#0D1117" />
      </svg>
    );
  }

  // Firebase
  if (normalized.includes("firebase")) {
    return (
      <svg className={className} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M27.8 89.2l12.4-76.3c.6-3.8 5.6-4.9 7.8-1.7L62.7 34l-34.9 55.2zm72.4 0L87.8 11.2c-.6-3.8-5.6-4.9-7.8-1.7L17.6 89.2l41.6 23.3c3.1 1.7 6.8 1.7 9.9 0l31.1-23.3z"
          fill="#FFCA28"
        />
        <path
          d="M62.7 34l12.4 15.6 10.7-20.4c1.7-3.3 6.6-2.8 7.6.8L100.2 89.2 62.7 34z"
          fill="#FFA000"
        />
        <path
          d="M17.6 89.2l41.6 23.3c3.1 1.7 6.8 1.7 9.9 0l41.1-23.3L64 45.8 17.6 89.2z"
          fill="#F57C00"
        />
      </svg>
    );
  }

  // Drizzle ORM
  if (normalized.includes("drizzle")) {
    return (
      <svg className={className} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
        <circle cx="64" cy="64" r="54" fill="#C5F74F" />
        <path d="M42 42h44v14H42zM42 62h32v14H42zM42 82h22v14H42z" fill="#151515" />
      </svg>
    );
  }

  // REST API / API
  if (normalized.includes("api")) {
    return (
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect width="20" height="8" x="2" y="2" rx="2" ry="2" />
        <rect width="20" height="8" x="2" y="14" rx="2" ry="2" />
        <line x1="6" x2="6.01" y1="6" y2="6" />
        <line x1="6" x2="6.01" y1="18" y2="18" />
      </svg>
    );
  }

  // Default fallback icon
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}
