import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Search,
  Bell,
  CheckCircle,
  AlertTriangle,
  Shield,
  User,
} from 'lucide-react';
import { io, Socket } from 'socket.io-client';

interface Notification {
  id: string;
  type: 'account' | 'security' | 'customer' | 'detection' | 'validation';
  title: string;
  message: string;
  action?: string;
  actionLink?: string;
  time: string;
  read: boolean;
  eventType?: string;
}

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  baseURL?: string;
  onUnreadCountChange?: (count: number) => void;
}

const NotificationPanel: React.FC<NotificationPanelProps> = ({
  isOpen,
  onClose,
  baseURL = 'http://localhost:3002',
  onUnreadCountChange,
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [hasNewNotification, setHasNewNotification] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  // Initialize WebSocket connection
  useEffect(() => {
    const socket = io(`${baseURL}/notifications`, {
      reconnectionAttempts: 5,
      transports: ['websocket'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('WebSocket connected:', socket.id);
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
    });

    socket.on('connected', (msg) => {
      console.log('Server message:', msg);
    });

    // Handle CUSTOMER_CREATED event (enum value: 0)
    socket.on('0', (payload) => {
      console.log('Customer created (event 0):', payload);
      const customerName =
        payload.customer?.name ||
        payload.user?.name ||
        payload.user?.email ||
        'New customer';
      addNotification({
        type: 'customer',
        eventType: 'CUSTOMER_CREATED',
        title: 'New Customer Created',
        message: `${customerName} has been successfully created with validation key.`,
      });
    });

    // Handle DETECTION_CREATED event (enum value: 1)
    socket.on('1', (payload) => {
      console.log('Detection created (event 1):', payload);
      addNotification({
        type: 'security',
        eventType: 'DETECTION_CREATED',
        title: 'Security Threat Detected',
        message: `${payload.type || 'Threat'} detected on ${payload.device || 'device'}. ${payload.description || ''}`,
      });
    });

    // Handle VALIDATION_KEY_CREATED event (enum value: 2)
    socket.on('2', (payload) => {
      console.log('Validation key created (event 2):', payload);
      addNotification({
        type: 'validation',
        eventType: 'VALIDATION_KEY_CREATED',
        title: 'Validation Key Created',
        message: `A new validation key has been created with status: ${payload.status || 'ACTIVE'}.`,
      });
    });

    // Handle VALIDATION_KEY_STATUS_UPDATED event (enum value: 3)
    socket.on('3', (payload) => {
      console.log('Validation key status updated (event 3):', payload);
      addNotification({
        type: 'validation',
        eventType: 'VALIDATION_KEY_STATUS_UPDATED',
        title: 'Validation Key Status Updated',
        message: `Validation key status changed to ${payload.status || 'updated'}.`,
      });
    });

    // Cleanup on unmount
    return () => {
      socket.disconnect();
    };
  }, [baseURL]);

  const addNotification = (data: Partial<Notification>) => {
    const newNotification: Notification = {
      id: Date.now().toString(),
      type: data.type || 'account',
      title: data.title || 'New Notification',
      message: data.message || '',
      action: data.action,
      actionLink: data.actionLink,
      time: new Date().toLocaleString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        month: 'short',
        day: 'numeric',
      }),
      read: false,
      eventType: data.eventType,
    };

    setNotifications((prev) => [newNotification, ...prev]);
    setHasNewNotification(true);

    // Reset the new notification indicator after 3 seconds
    setTimeout(() => setHasNewNotification(false), 3000);

    console.log('Notification added to UI:', newNotification);
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((notif) => (notif.id === id ? { ...notif, read: true } : notif))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((notif) => ({ ...notif, read: true })));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const filteredNotifications = notifications.filter(
    (notif) =>
      notif.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notif.message.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Notify parent component of unread count changes
  useEffect(() => {
    if (onUnreadCountChange) {
      onUnreadCountChange(unreadCount);
    }
  }, [unreadCount, onUnreadCountChange]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'security':
      case 'detection':
        return <AlertTriangle size={20} className="text-red-500" />;
      case 'validation':
        return <Shield size={20} className="text-blue-500" />;
      case 'customer':
        return <User size={20} className="text-purple-500" />;
      default:
        return <CheckCircle size={20} className="text-green-500" />;
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/30 z-40" onClick={onClose} />

      {/* Notification Panel */}
      <div className="fixed top-0 right-0 h-full w-full max-w-md bg-[#030b1a] border-l border-[#1e3a5f] z-50 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-[#1e3a5f]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-white">Notifications</h2>
              {unreadCount > 0 && (
                <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">
                  {unreadCount}
                </span>
              )}
              {hasNewNotification && (
                <span className="text-green-500 text-xs font-medium animate-pulse">
                  New!
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {/* Connection Status */}
              <div
                className={`w-2 h-2 rounded-full ${
                  isConnected ? 'bg-green-500' : 'bg-red-500'
                }`}
                title={isConnected ? 'Connected' : 'Disconnected'}
              />
              <button
                onClick={onClose}
                className="p-2 hover:bg-[#0a1628] rounded-lg transition-colors"
              >
                <X size={20} className="text-gray-400" />
              </button>
            </div>
          </div>

          {/* Search and Actions */}
          <div className="flex items-center gap-2 mb-3">
            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={16}
              />
              <input
                type="text"
                placeholder="Search notifications..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#051225] border border-[#1e3a5f] rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {/* Action Buttons */}
          {notifications.length > 0 && (
            <div className="flex gap-2">
              <button
                onClick={markAllAsRead}
                className="flex-1 px-3 py-2 bg-[#051225] border border-[#1e3a5f] rounded-lg text-xs text-gray-400 hover:text-white hover:border-cyan-500 transition-colors"
              >
                Mark all read
              </button>
              <button
                onClick={clearAll}
                className="flex-1 px-3 py-2 bg-[#051225] border border-[#1e3a5f] rounded-lg text-xs text-gray-400 hover:text-white hover:border-red-500 transition-colors"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto">
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-6 border-b border-[#1e3a5f] hover:bg-[#051225] transition-colors cursor-pointer ${
                  !notification.read ? 'bg-[#051225]/50' : ''
                }`}
                onClick={() => markAsRead(notification.id)}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">
                    {getIcon(notification.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="text-white font-semibold">
                        {notification.title}
                      </h3>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-cyan-500 rounded-full flex-shrink-0 mt-2" />
                      )}
                    </div>
                    <p className="text-gray-400 text-sm mb-3">
                      {notification.message}
                    </p>
                    <p className="text-gray-500 text-xs mt-3">
                      {notification.time}
                    </p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center h-full p-8">
              <div className="w-24 h-24 bg-[#0a1628] border-2 border-[#1e3a5f] rounded-full flex items-center justify-center mb-6">
                <Bell size={40} className="text-gray-500" />
              </div>
              <p className="text-xl text-white font-semibold mb-2">
                {searchQuery
                  ? 'No matching notifications'
                  : 'No notifications yet'}
              </p>
              <p className="text-gray-500 text-sm text-center">
                {isConnected
                  ? "You'll receive notifications here when events occur"
                  : 'Waiting for connection...'}
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default NotificationPanel;
