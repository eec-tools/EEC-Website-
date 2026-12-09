import React from "react";

export default function PortalShell({ children, testid }) {
  return (
    <div className="relative overflow-hidden isolate" data-testid={testid}>
      <div
        className="pointer-events-none absolute top-0 right-0 w-[60vw] h-[480px] -z-10"
        style={{
          background:
            "radial-gradient(60% 80% at 100% 0%, rgba(45, 108, 223,0.06) 0%, rgba(45, 108, 223,0.02) 50%, transparent 80%)",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 left-0 w-[55vw] h-[420px] -z-10"
        style={{
          background:
            "radial-gradient(60% 80% at 0% 100%, rgba(200, 160, 74,0.05) 0%, rgba(200, 160, 74,0.015) 50%, transparent 80%)",
        }}
        aria-hidden="true"
      />
      <img
        src="/ship-wheel.svg"
        alt=""
        aria-hidden="true"
        draggable="false"
        loading="lazy"
        decoding="async"
        width="200"
        height="200"
        className="pointer-events-none select-none absolute -bottom-24 -right-24 w-[420px] md:w-[560px] lg:w-[720px] opacity-[0.045] -z-10"
        style={{ color: "#102C2B" }}
      />
      <img
        src="/ship-wheel.svg"
        alt=""
        aria-hidden="true"
        draggable="false"
        loading="lazy"
        decoding="async"
        width="200"
        height="200"
        className="pointer-events-none select-none hidden lg:block absolute top-16 -left-20 w-[260px] opacity-[0.035] -z-10"
      />
      <div className="relative">{children}</div>
    </div>
  );
}
