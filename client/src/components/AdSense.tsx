import { useEffect } from "react";

interface AdSenseProps {
  slot: string;
  format?: "auto" | "rectangle" | "vertical" | "horizontal";
  responsive?: boolean;
  className?: string;
}

export function AdSenseAd({ slot, format = "auto", responsive = true, className = "" }: AdSenseProps) {
  useEffect(() => {
    // Push AdSense ads when component mounts
    try {
      if (typeof window !== "undefined" && window.adsbygoogle) {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      }
    } catch (e) {
      console.log("AdSense error:", e);
    }
  }, []);

  // Don't render ad if client ID is not configured
  if (!process.env.VITE_ADSENSE_CLIENT_ID) {
    return (
      <div className={`text-center py-8 text-slate-400 text-sm ${className}`}>
        広告スペース（AdSense未設定）
      </div>
    );
  }

  return (
    <ins
      className={`adsbygoogle ${className}`}
      style={{
        display: "block",
        textAlign: "center",
      }}
      data-ad-client={process.env.VITE_ADSENSE_CLIENT_ID}
      data-ad-slot={slot}
      data-ad-format={format}
      data-full-width-responsive={responsive.toString()}
    />
  );
}

export function AdSenseScript() {
  useEffect(() => {
    // Load AdSense script only if client ID is available
    if (!process.env.VITE_ADSENSE_CLIENT_ID) {
      console.warn("AdSense client ID not configured");
      return;
    }

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.VITE_ADSENSE_CLIENT_ID}`;
    script.crossOrigin = "anonymous";
    document.head.appendChild(script);

    return () => {
      // Cleanup if needed
    };
  }, []);

  return null;
}

declare global {
  interface Window {
    adsbygoogle: any[];
  }
}
