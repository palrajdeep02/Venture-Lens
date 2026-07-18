import React from "react";

export function Footer() {
  return (
    <footer className="w-full border-t border-border bg-[#0C1520]/80 py-6 px-4 backdrop-blur-md">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono text-secondary">
        <div>
          <span>VENTURE LENS</span>
          <span className="mx-2">|</span>
          <span>SYSTEM STATE: ACTIVE</span>
        </div>
        <div className="flex items-center gap-6">
          <span>Developer: Palraj</span>
          <a
            href="https://github.com/palra"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors focus:outline-none focus:underline"
            aria-label="GitHub Profile"
          >
            GitHub
          </a>
          <a
            href="https://linkedin.com/in/palraj"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors focus:outline-none focus:underline"
            aria-label="LinkedIn Profile"
          >
            LinkedIn
          </a>
        </div>
      </div>
    </footer>
  );
}
