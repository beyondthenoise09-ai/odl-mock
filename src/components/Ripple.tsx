"use client";

import React from "react";
import Link, { type LinkProps } from "next/link";

export function triggerWaterRipple(e: React.PointerEvent<HTMLElement>) {
  if (typeof window !== "undefined") {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
  }
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height, 44);
  const circle = document.createElement("span");
  circle.className = "odl-ripple-circle";
  circle.style.width = `${size}px`;
  circle.style.height = `${size}px`;
  circle.style.left = `${e.clientX - rect.left - size / 2}px`;
  circle.style.top = `${e.clientY - rect.top - size / 2}px`;
  el.appendChild(circle);
  window.setTimeout(() => {
    circle.remove();
  }, 620);
}

export function RippleButton({
  children,
  className = "",
  onPointerDown,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      onPointerDown={(e) => {
        triggerWaterRipple(e);
        onPointerDown?.(e);
      }}
      className={`ripple-host min-h-[44px] ${className}`}
    >
      {children}
    </button>
  );
}

export function RippleLink({
  children,
  className = "",
  onPointerDown,
  ...props
}: LinkProps & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <Link
      {...props}
      onPointerDown={(e) => {
        triggerWaterRipple(e);
        onPointerDown?.(e);
      }}
      className={`ripple-host ${className}`}
    >
      {children}
    </Link>
  );
}
