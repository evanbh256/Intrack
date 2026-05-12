'use client';

export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    console.warn('This browser does not support desktop notifications');
    return false;
  }

  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;

  const permission = await Notification.requestPermission();
  return permission === 'granted';
}

export function sendNotification(
  title: string,
  body: string,
  onClick?: () => void
): void {
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    return;
  }

  const notification = new Notification(title, {
    body,
    icon: '/ghost-icon.svg',
    badge: '/ghost-icon.svg',
    tag: 'ghostprotocol-nudge',
  });

  if (onClick) {
    notification.onclick = () => {
      window.focus();
      onClick();
      notification.close();
    };
  }
}

export function sendNudgeMorningNotification(count: number): void {
  sendNotification(
    '👻 Nudge Morning',
    `${count} application${count > 1 ? 's' : ''} ready for follow-up. Time to make some noise.`,
  );
}
