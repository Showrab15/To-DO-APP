// src/NotificationPermission.jsx
import React, { useEffect, useState } from "react";
import { getToken, onMessage } from "firebase/messaging";
import { messaging } from "./firebase"; // your firebase init file

const VAPID_KEY = "BLsQLQVDbqAquoBP8zcJKKHlderlLvjIP06pPjfBuzOyRrC88yGuahKwhG9zU_XLihLsbEOhQdeoXCBZtVGxpSg";

export default function NotificationPermission() {
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    // Request permission and get token
    Notification.requestPermission().then((permission) => {
      if (permission === "granted") {
        getToken(messaging, { vapidKey: VAPID_KEY })
          .then((currentToken) => {
            if (currentToken) {
              console.log("FCM Token:", currentToken);
              // TODO: send this token to your backend if needed
            } else {
              console.log("No registration token available.");
            }
          })
          .catch((err) => {
            console.log("Error getting token:", err);
          });
      } else {
        console.log("Notification permission denied");
      }
    });

    // Foreground message listener
    const unsubscribe = onMessage(messaging, (payload) => {
      console.log("Foreground message received:", payload);
      setNotification(payload.notification);
      // Optionally show in-app notification or UI update here
    });

    return unsubscribe;
  }, []);

  return notification ? (
    <div className="fixed bottom-5 right-5 p-3 bg-blue-600 text-white rounded shadow">
      <strong>{notification.title}</strong>
      <p>{notification.body}</p>
    </div>
  ) : null;
}
