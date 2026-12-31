import { useState } from "react";
import { supabase } from "./supabaseClient";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }

  return outputArray;
}

function sameKey(oldKey, newKey) {
  if (!oldKey) return false;

  const oldBytes = new Uint8Array(oldKey);
  const newBytes = new Uint8Array(newKey);

  if (oldBytes.length !== newBytes.length) return false;

  return oldBytes.every((byte, index) => byte === newBytes[index]);
}

export default function PushNotificationSetup() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function enableNotifications() {
    if (loading) return;

    setLoading(true);
    setMessage("");

    try {
      if (
        !("serviceWorker" in navigator) ||
        !("PushManager" in window)
      ) {
        throw new Error(
          "Your browser does not support push notifications."
        );
      }

      if (!("Notification" in window)) {
        throw new Error(
          "Notifications are not supported on this device."
        );
      }

      const publicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;

      if (!publicKey) {
        throw new Error("VAPID public key is not configured.");
      }

      const applicationServerKey =
        urlBase64ToUint8Array(publicKey);

      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError) throw userError;

      const user = userData.user;

      if (!user) {
        throw new Error("Please log in first.");
      }

      let permission = Notification.permission;

      if (permission === "default") {
        permission = await Notification.requestPermission();
      }

      if (permission !== "granted") {
        throw new Error(
          "Notification permission was not granted. Please allow notifications in browser settings."
        );
      }

      const registration = await navigator.serviceWorker.ready;

      let subscription =
        await registration.pushManager.getSubscription();

      if (subscription) {
        const oldKey =
          subscription.options.applicationServerKey;

        const keyMatches = sameKey(
          oldKey,
          applicationServerKey
        );

        if (!keyMatches) {
          const oldEndpoint = subscription.endpoint;

          const unsubscribed = await subscription.unsubscribe();

          if (!unsubscribed) {
            throw new Error(
              "Could not remove the old push subscription. Please try again."
            );
          }

          // Remove the old database record when permitted.
          const { error: deleteError } = await supabase
            .from("push_subscriptions")
            .delete()
            .eq("user_id", user.id)
            .eq("endpoint", oldEndpoint);

          if (deleteError) {
            console.warn(
              "Old subscription cleanup warning:",
              deleteError
            );
          }

          subscription = null;
        }
      }

      if (!subscription) {
        subscription =
          await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey,
          });
      }

      const subscriptionData = subscription.toJSON();

      if (
        !subscriptionData.keys?.p256dh ||
        !subscriptionData.keys?.auth
      ) {
        throw new Error(
          "Push subscription keys are missing."
        );
      }

      const { error: saveError } = await supabase
        .from("push_subscriptions")
        .upsert(
          {
            user_id: user.id,
            endpoint: subscription.endpoint,
            p256dh: subscriptionData.keys.p256dh,
            auth: subscriptionData.keys.auth,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "endpoint" }
        );

      if (saveError) throw saveError;

      setMessage(
        "Notifications enabled successfully! 🌍"
      );
    } catch (error) {
      console.error(
        "Push notification setup error:",
        error
      );

      setMessage(
        error.message || "Could not enable notifications."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="push-notification-setup">
      <button
        type="button"
        onClick={enableNotifications}
        disabled={loading}
      >
        {loading
          ? "Enabling..."
          : "Enable Notifications 🔔"}
      </button>

      {message && <p role="status">{message}</p>}
    </div>
  );
}