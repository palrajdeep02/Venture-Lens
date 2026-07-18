import React from "react";
import { Globe, Users } from "lucide-react";

// Inline SVG for Github
function GithubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

// Inline SVG for Linkedin
function LinkedinIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="w-full border-t border-white/5 bg-[#0C061A]/85 py-6 px-4 backdrop-blur-md">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono text-secondary">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#10B981]"></span>
          <span>VENTURE LENS</span>
          <span className="text-muted-foreground/30">|</span>
          <span className="text-muted-foreground/60">SYS: ACTIVE</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-6">
          <span className="flex items-center gap-1.5 text-muted-foreground/80">
            <Users className="h-3.5 w-3.5 text-primary" />
            <span>Developer: <strong className="text-foreground font-semibold">Rajdeep Pal</strong></span>
          </span>
          <a
            href="https://github.com/palrajdeep02"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors focus:outline-none focus:underline flex items-center gap-1.5"
            aria-label="GitHub Profile"
          >
            <GithubIcon className="h-3.5 w-3.5" />
            <span>GitHub</span>
          </a>
          <a
            href="https://www.linkedin.com/in/rajdeep-pal-55450728a"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors focus:outline-none focus:underline flex items-center gap-1.5"
            aria-label="LinkedIn Profile"
          >
            <LinkedinIcon className="h-3.5 w-3.5" />
            <span>LinkedIn</span>
          </a>
          <a
            href="https://venture-lens-six.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors focus:outline-none focus:underline flex items-center gap-1.5"
            aria-label="Venture Lens Website"
          >
            <Globe className="h-3.5 w-3.5 text-secondary" />
            <span>Website</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
