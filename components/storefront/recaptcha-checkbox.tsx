"use client";

import Script from "next/script";
import * as React from "react";

type RecaptchaCheckboxProps = {
  onChange: (token: string) => void;
};

declare global {
  interface Window {
    grecaptcha?: {
      ready: (callback: () => void) => void;
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback": () => void;
        },
      ) => number;
      reset: (widgetId?: number) => void;
    };
  }
}

export function RecaptchaCheckbox({ onChange }: RecaptchaCheckboxProps) {
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const widgetIdRef = React.useRef<number | null>(null);

  const fitWidget = React.useCallback(() => {
    const wrap = wrapRef.current;
    const node = containerRef.current;
    if (!wrap || !node) return;
    const scale = Math.min(1, wrap.clientWidth / 304);
    node.style.transformOrigin = "left top";
    node.style.transform = scale < 1 ? `scale(${scale})` : "";
    wrap.style.height = scale < 1 ? `${78 * scale}px` : "";
  }, []);

  const renderWidget = React.useCallback(() => {
    if (!siteKey || !containerRef.current || !window.grecaptcha?.ready) return;
    window.grecaptcha.ready(() => {
      if (!containerRef.current || widgetIdRef.current !== null) return;
      if (typeof window.grecaptcha?.render !== "function") return;
      widgetIdRef.current = window.grecaptcha.render(containerRef.current, {
        sitekey: siteKey,
        callback: onChange,
        "expired-callback": () => onChange(""),
      });
      fitWidget();
    });
  }, [fitWidget, onChange, siteKey]);

  React.useEffect(() => {
    renderWidget();
  }, [renderWidget]);

  React.useEffect(() => {
    fitWidget();
    const wrap = wrapRef.current;
    const observer = wrap ? new ResizeObserver(fitWidget) : null;
    if (wrap && observer) observer.observe(wrap);
    window.addEventListener("resize", fitWidget);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", fitWidget);
    };
  }, [fitWidget]);

  if (!siteKey) {
    return (
      <p className="text-xs text-destructive">
        Captcha is not configured. Add the Google reCAPTCHA keys to continue.
      </p>
    );
  }

  return (
    <>
      <Script
        src="https://www.google.com/recaptcha/api.js?render=explicit"
        strategy="afterInteractive"
        onLoad={renderWidget}
      />
      <div ref={wrapRef} className="max-w-full overflow-hidden">
        <div ref={containerRef} className="w-[304px]" />
      </div>
    </>
  );
}
