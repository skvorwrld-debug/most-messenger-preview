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
                  <path d="M2 9.5V8m4 1.5V6m4 3.5V4m4 5.5V2" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
                </svg>
                {/* Wi-Fi */}
                <svg width="15" height="11" viewBox="0 0 15 11" fill="none">
                  <path d="M1.3 4a9.5 9.5 0 0 1 12.4 0M3.8 6.3a5.8 5.8 0 0 1 7.4 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                  <circle cx="7.5" cy="8.9" r="1.2" fill="currentColor" />
                </svg>
                {/* Battery */}
                <svg width="25" height="12" viewBox="0 0 25 12" fill="none">
                  <rect x="1" y="1.5" width="20" height="9" rx="3" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.4" />
                  <rect x="3.2" y="3.7" width="14.7" height="4.6" rx="1.2" fill="currentColor" />
                  <path d="M23.4 5v2" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.5" strokeLinecap="round" />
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
