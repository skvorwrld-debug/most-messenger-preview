import React, { useEffect, useState } from 'react';
import { PhonePortalProvider } from './MotionPrimitives';

interface IPhoneFrameProps {
  children: React.ReactNode;
  callActive?: boolean;
}

function formatClock(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export const IPhoneFrame: React.FC<IPhoneFrameProps> = ({ children, callActive = false }) => {
  const [portalEl, setPortalEl] = useState<HTMLDivElement | null>(null);
  const [clock, setClock] = useState<string>(formatClock);

  useEffect(() => {
    const id = window.setInterval(() => setClock(formatClock()), 15000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="iphone-stage">
      <div className="iphone-18-pro" role="region" aria-label="iPhone 18 Pro — Мост">
        {/* Titanium Hardware Side Buttons */}
        <span className="iphone-btn iphone-btn-action" aria-hidden="true" />
        <span className="iphone-btn iphone-btn-vol-up" aria-hidden="true" />
        <span className="iphone-btn iphone-btn-vol-down" aria-hidden="true" />
        <span className="iphone-btn iphone-btn-power" aria-hidden="true" />
        <span className="iphone-btn iphone-btn-camera" aria-hidden="true" />

        {/* Inner OLED Screen */}
        <div className="iphone-bezel">
          <div className="iphone-screen">
            <PhonePortalProvider value={portalEl}>
              {/* App Content */}
              <div className="iphone-app-root">{children}</div>

              {/* In-Screen Portal Root for BottomSheets & ContextMenus */}
              <div ref={setPortalEl} className="iphone-portal-root" />
            </PhonePortalProvider>

            {/* iOS Status Bar + Dynamic Island */}
            <div className="iphone-statusbar" aria-hidden="true">
              <div className="iphone-statusbar-left">
                <span className="iphone-clock">{clock}</span>
              </div>

              <div className={`iphone-dynamic-island ${callActive ? 'call-live' : ''}`}>
                {callActive && <span className="iphone-island-wave" />}
                <span className="iphone-island-camera" />
              </div>

              <div className="iphone-statusbar-right">
                {/* Cellular Signal */}
                <svg width="17" height="11" viewBox="0 0 17 11" fill="none">
                  <rect x="0.5" y="7" width="2.8" height="3.5" rx="1" fill="currentColor" />
                  <rect x="4.6" y="5.2" width="2.8" height="5.3" rx="1" fill="currentColor" />
                  <rect x="8.7" y="3" width="2.8" height="7.5" rx="1" fill="currentColor" />
                  <rect x="12.8" y="0.8" width="2.8" height="9.7" rx="1" fill="currentColor" />
                </svg>
                {/* Wi-Fi */}
                <svg width="15" height="11" viewBox="0 0 15 11" fill="none">
                  <path
                    d="M7.5 2.1C9.9 2.1 12.1 3 13.7 4.5a.45.45 0 0 1 0 .64l-.9.9a.45.45 0 0 1-.63 0A6.8 6.8 0 0 0 7.5 4.2c-1.8 0-3.5.7-4.7 1.84a.45.45 0 0 1-.63 0l-.9-.9a.45.45 0 0 1 0-.64C2.9 3 5.1 2.1 7.5 2.1Zm0 3.5c1.4 0 2.7.54 3.66 1.44a.45.45 0 0 1 0 .64l-.9.9a.45.45 0 0 1-.63 0 3.1 3.1 0 0 0-4.26 0 .45.45 0 0 1-.63 0l-.9-.9a.45.45 0 0 1 0-.64A5.3 5.3 0 0 1 7.5 5.6Zm0 3.35a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Z"
                    fill="currentColor"
                  />
                </svg>
                {/* Battery */}
                <svg width="25" height="12" viewBox="0 0 25 12" fill="none">
                  <rect
                    x="0.75"
                    y="1"
                    width="21"
                    height="10"
                    rx="3.2"
                    stroke="currentColor"
                    strokeOpacity="0.4"
                    strokeWidth="1.2"
                  />
                  <rect x="2.4" y="2.6" width="16.8" height="6.8" rx="1.8" fill="currentColor" />
                  <path
                    d="M23 4.2v3.6a1.6 1.6 0 0 0 1.3-1.56v-.48A1.6 1.6 0 0 0 23 4.2Z"
                    fill="currentColor"
                    fillOpacity="0.45"
                  />
                </svg>
              </div>
            </div>

            {/* Bottom Home Indicator */}
            <div className="iphone-home-indicator-wrap" aria-hidden="true">
              <span className="iphone-home-indicator" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
