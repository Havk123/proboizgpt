
import React from 'react';
import { SystemNotification } from './SystemNotification';

interface Notification {
  id: number;
  message: string;
  icon: string;
}

interface SystemNotificationContainerProps {
  notifications: Notification[];
  onDismiss: (id: number) => void;
}

export const SystemNotificationContainer: React.FC<SystemNotificationContainerProps> = ({ notifications, onDismiss }) => {
  return (
    <div className="fixed top-24 right-4 z-[200] w-full max-w-sm space-y-3">
      {notifications.map(notif => (
        <SystemNotification
          key={notif.id}
          id={notif.id}
          message={notif.message}
          icon={notif.icon}
          onDismiss={onDismiss}
        />
      ))}
    </div>
  );
};
