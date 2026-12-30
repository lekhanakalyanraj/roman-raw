'use client';

import { useState, useSyncExternalStore } from 'react';
import LinkedText from './LinkedText';

function isPhoneOrTablet() {
  const touchOnly = matchMedia('(hover: none) and (pointer: coarse)').matches;
  const mobileBrowser = /Android|iPhone|iPad|iPod|Mobile/.test(navigator.userAgent);
  const iPadPosingAsMac = /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
  return touchOnly || mobileBrowser || iPadPosingAsMac;
}

const neverChanges = () => () => {};

/** Phones and tablets get a short message instead, and never download the sky. */
export default function DesktopOnly({ children }) {
  const device = useSyncExternalStore(
    neverChanges,
    () => (isPhoneOrTablet() ? 'phone' : 'desktop'),
    () => 'unknown', // while the page is being built, before anyone opens it
  );
  if (device === 'unknown') return null;
  return device === 'phone' ? <DesktopOnlyMessage /> : children;
}

function DesktopOnlyMessage() {
  const [buttonText, setButtonText] = useState('Copy the link');

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href);
      setButtonText('Copied');
    } catch {
      setButtonText(location.href); // copying is blocked, so show the link instead
    }
  }

  return (
    <section id="desktop-only-message">
      <h2>Roman Raw needs a bigger screen</h2>
      <p>
        <LinkedText>
          These pictures from the Nancy Grace Roman Space Telescope are huge, and they are made for exploring on a
          computer.
        </LinkedText>
      </p>
      <p>Please open this page on a desktop or laptop.</p>
      <button onClick={copyLink}>{buttonText}</button>
    </section>
  );
}
