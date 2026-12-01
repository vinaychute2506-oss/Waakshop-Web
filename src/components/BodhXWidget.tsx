import React, { useEffect, useState } from 'react';

export interface BodhXWidgetProps {
  /** Optional custom token override (for testing or specific route instances) */
  token?: string;
  /** Optional custom API base URL override */
  apiBase?: string;
  /** Force disable flag (e.g. on admin routes or checkout views) */
  disabled?: boolean;
}

const BODHX_SCRIPT_SRC = 'https://bodhx.ai/embed/widget.js';
const BODHX_SCRIPT_ID = 'bodhx-ai-widget-script';
const DEFAULT_API_BASE = 'https://api.bodhx.ai/api';

const CONCIERGE_STARTERS = [
  'Find my wedding outfit',
  'Explore the collection',
  'Help me choose my size',
];

function createSparkleSvg(size = 18): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.75');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS(ns, 'path');
  path.setAttribute(
    'd',
    'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z'
  );
  svg.appendChild(path);
  return svg;
}

function createSendSvg(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '15');
  svg.setAttribute('height', '15');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const line = document.createElementNS(ns, 'line');
  line.setAttribute('x1', '22');
  line.setAttribute('y1', '2');
  line.setAttribute('x2', '11');
  line.setAttribute('y2', '13');

  const poly = document.createElementNS(ns, 'polygon');
  poly.setAttribute('points', '22 2 15 22 11 13 2 9 22 2');

  svg.appendChild(line);
  svg.appendChild(poly);
  return svg;
}

function applyWaakConciergeBranding() {
  const root = document.getElementById('bodhx-widget-root');
  if (!root || root.dataset.waakBranded === 'true') return;

  const bubble = document.getElementById('bodhx-widget-bubble');
  const titleEl = document.getElementById('bodhx-widget-title');
  const bodyEl = document.getElementById('bodhx-widget-body');
  const inputEl = document.getElementById('bodhx-widget-input') as HTMLTextAreaElement | null;
  const sendBtn = document.getElementById('bodhx-widget-send');

  if (!bubble || !titleEl || !bodyEl || !inputEl || !sendBtn) return;

  root.dataset.waakBranded = 'true';

  // 1. Customize floating launcher ("WAAK Concierge" on desktop, compact icon on mobile)
  bubble.setAttribute('aria-label', 'Open WAAK Concierge');
  bubble.replaceChildren();
  const bubbleIcon = document.createElement('span');
  bubbleIcon.className = 'waak-concierge-bubble-icon';
  bubbleIcon.appendChild(createSparkleSvg(18));

  const bubbleLabel = document.createElement('span');
  bubbleLabel.className = 'waak-concierge-bubble-label';
  bubbleLabel.textContent = 'WAAK Concierge';

  bubble.appendChild(bubbleIcon);
  bubble.appendChild(bubbleLabel);

  // 2. Customize header title + subtitle
  titleEl.replaceChildren();
  const headerBrand = document.createElement('div');
  headerBrand.className = 'waak-concierge-header-brand';

  const emblem = document.createElement('span');
  emblem.className = 'waak-concierge-emblem';
  emblem.appendChild(createSparkleSvg(16));

  const textWrap = document.createElement('div');
  textWrap.className = 'waak-concierge-header-text';

  const mainTitle = document.createElement('div');
  mainTitle.className = 'waak-concierge-title';
  mainTitle.textContent = 'WAAK Concierge';

  const subtitle = document.createElement('div');
  subtitle.className = 'waak-concierge-subtitle';
  subtitle.textContent = 'Your personal styling assistant';

  textWrap.appendChild(mainTitle);
  textWrap.appendChild(subtitle);
  headerBrand.appendChild(emblem);
  headerBrand.appendChild(textWrap);
  titleEl.appendChild(headerBrand);

  // 3. Customize input placeholder & send icon button
  inputEl.placeholder = 'Ask your concierge...';
  sendBtn.setAttribute('aria-label', 'Send message');
  sendBtn.replaceChildren(createSendSvg());

  // 4. Add luxury atelier welcome & suggested starters if no user conversation exists yet
  const hasUserMessages = bodyEl.querySelector('.bodhx-msg.user');
  if (!hasUserMessages && !bodyEl.querySelector('.waak-concierge-welcome-wrap')) {
    const welcomeWrap = document.createElement('div');
    welcomeWrap.className = 'waak-concierge-welcome-wrap';

    const eyebrow = document.createElement('div');
    eyebrow.className = 'waak-concierge-eyebrow';
    eyebrow.textContent = 'WELCOME TO THE ATELIER';

    const welcomeBubble = document.createElement('div');
    welcomeBubble.className = 'bodhx-msg bot waak-concierge-welcome-msg';
    welcomeBubble.textContent =
      'Welcome to WAAK. How may I assist you in finding the perfect outfit for your occasion?';

    const startersWrap = document.createElement('div');
    startersWrap.className = 'waak-concierge-starters';

    CONCIERGE_STARTERS.forEach((prompt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'waak-concierge-starter-btn';

      const spanText = document.createElement('span');
      spanText.textContent = prompt;

      const arrow = document.createElement('span');
      arrow.className = 'waak-concierge-starter-arrow';
      arrow.textContent = '↗';

      btn.appendChild(spanText);
      btn.appendChild(arrow);

      btn.addEventListener('click', () => {
        inputEl.value = prompt;
        inputEl.dispatchEvent(new Event('input', { bubbles: true }));
        sendBtn.click();
        startersWrap.style.display = 'none';
      });

      startersWrap.appendChild(btn);
    });

    welcomeWrap.appendChild(eyebrow);
    welcomeWrap.appendChild(welcomeBubble);
    welcomeWrap.appendChild(startersWrap);

    // Hide duplicate generic bot greeting / chips if widget.js already inserted them
    bodyEl.querySelectorAll('.bodhx-msg.bot, .bodhx-chips').forEach((el) => {
      (el as HTMLElement).style.display = 'none';
    });

    bodyEl.prepend(welcomeWrap);
  }
}

/**
 * BodhXWidget Component
 *
 * Integrates the official BodhX AI website chat widget:
 * <script src="https://bodhx.ai/embed/widget.js" data-token="..." data-api="https://api.bodhx.ai/api" async></script>
 * Styled as WAAK Concierge while preserving the live BodhX streaming API and disclosure.
 */
export default function BodhXWidget({
  token: propToken,
  apiBase: propApiBase,
  disabled = false,
}: BodhXWidgetProps) {
  const [loadStatus, setLoadStatus] = useState<'idle' | 'loading' | 'loaded' | 'error' | 'disabled'>('idle');

  const envEnabled = import.meta.env.VITE_BODHX_WIDGET_ENABLED === 'true';
  const envToken = (import.meta.env.VITE_BODHX_WIDGET_TOKEN || '').trim();
  const envApiBase = (import.meta.env.VITE_BODHX_API_BASE || DEFAULT_API_BASE).trim();

  const activeToken = (propToken || envToken).trim();
  const activeApiBase = (propApiBase || envApiBase).trim();
  const isEnabled = envEnabled && Boolean(activeToken) && !disabled;

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const pathname = window.location.pathname.toLowerCase();
    if (pathname.startsWith('/admin')) {
      setLoadStatus('disabled');
      return;
    }

    if (!isEnabled) {
      setLoadStatus('disabled');
      return;
    }

    // Observe DOM for #bodhx-widget-root so WAAK Concierge styling applies as soon as widget.js mounts
    applyWaakConciergeBranding();
    const observer = new MutationObserver(() => {
      applyWaakConciergeBranding();
    });
    observer.observe(document.body, { childList: true, subtree: true });

    const existingScript =
      document.getElementById(BODHX_SCRIPT_ID) ||
      document.querySelector(`script[src="${BODHX_SCRIPT_SRC}"]`);

    if (existingScript) {
      setLoadStatus('loaded');
      applyWaakConciergeBranding();
      return () => observer.disconnect();
    }

    setLoadStatus('loading');
    const script = document.createElement('script');
    script.id = BODHX_SCRIPT_ID;
    script.src = BODHX_SCRIPT_SRC;
    script.setAttribute('data-token', activeToken);
    script.setAttribute('data-api', activeApiBase);
    script.async = true;

    script.onload = () => {
      setLoadStatus('loaded');
      applyWaakConciergeBranding();
    };

    script.onerror = () => {
      console.warn('WAAK BodhX Widget: External script failed to load from', BODHX_SCRIPT_SRC);
      setLoadStatus('error');
    };

    document.body.appendChild(script);

    return () => {
      observer.disconnect();
    };
  }, [isEnabled, activeToken, activeApiBase]);

  return (
    <div
      data-testid="bodhx-widget-container"
      data-status={loadStatus}
      style={{ display: 'none' }}
      aria-hidden="true"
    />
  );
}
