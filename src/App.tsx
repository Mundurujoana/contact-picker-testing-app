import React, { useState, useEffect } from "react";

declare global {
  interface Window {
    ReactNativeWebView?: { postMessage: (msg: string) => void };
  }
}

interface Contact {
  name: string[];
  tel?: string[];
}

interface NavigatorWithContacts extends Navigator {
  contacts?: {
    select: (
      props: string[],
      options?: { multiple?: boolean },
    ) => Promise<Contact[]>;
  };
}

const App: React.FC = () => {
  const [name, setName] = useState("");

  const handleConfirm = () => {
    if (!name) return alert("Please pick or enter a contact");
    alert(`Confirmed contact: ${name}`);
  };

  // Listens for CONTACT_SELECTED message posted back from React Native
  useEffect(() => {
    const handleNativeMessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "CONTACT_SELECTED") {
          const phone = (data.phone ?? "").replace(/[\s\-().+]/g, "");
          if (phone) setName(phone);
        }
      } catch {
        // ignore non-JSON messages
      }
    };

    window.addEventListener("message", handleNativeMessage);
    return () => window.removeEventListener("message", handleNativeMessage);
  }, []);

  const handlePickContact = async () => {
    // React Native WebView — delegate to native contact picker
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(
        JSON.stringify({ type: "OPEN_CONTACT_PICKER" }),
      );
      return;
    }

    // Web fallback — use Contacts API
    const nav = navigator as NavigatorWithContacts;
    if (!nav.contacts || !nav.contacts.select) {
      alert("Contacts API not supported on this device/browser.");
      return;
    }

    try {
      const contacts = await nav.contacts.select(["name", "tel"], {
        multiple: false,
      });
      if (contacts.length > 0) {
        setName(contacts[0].tel?.[0] ?? contacts[0].name[0] ?? "");
      }
    } catch (err) {
      console.error("Contacts API error:", err);
      alert(
        "Could not access contacts. Make sure your browser supports it and permissions are allowed.",
      );
    }
  };

  return (
    <div className="h-screen flex flex-col justify-center items-center bg-gray-100 px-4">
      <h1 className="text-2xl font-bold mb-6">Select Contact</h1>

      {/* Shows which environment is active */}
      <p className="text-xs text-gray-400 mb-4">
        Mode:{" "}
        <span className="font-semibold text-gray-600">
          {window.ReactNativeWebView ? "React Native WebView" : "Web Browser"}
        </span>
      </p>

      <div className="flex items-center w-full max-w-md border rounded-lg shadow-md bg-white overflow-hidden">
        <button
          onClick={handlePickContact}
          className="px-4 py-3 bg-blue-100 hover:bg-blue-200 transition-colors"
          title="Pick from contacts"
        >
          {/* inline svg user icon — no external dep needed */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="text-blue-600"
            width={20}
            height={20}
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
          </svg>
        </button>
        <input
          type="text"
          placeholder="Enter or pick a contact"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 px-4 py-3 outline-none"
        />
      </div>

      {name && (
        <p className="mt-4 text-gray-700">
          Selected / typed: <span className="font-semibold">{name}</span>
        </p>
      )}

      <button
        onClick={handleConfirm}
        className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 transition-colors"
      >
        Confirm
      </button>

      {/* Simulate RN posting a contact back — for browser testing only */}
      {!window.ReactNativeWebView && (
        <button
          onClick={() => {
            window.dispatchEvent(
              new MessageEvent("message", {
                data: JSON.stringify({
                  type: "CONTACT_SELECTED",
                  phone: "0771234567",
                }),
              }),
            );
          }}
          className="mt-3 px-4 py-2 bg-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-400 transition-colors"
        >
          Simulate RN → CONTACT_SELECTED
        </button>
      )}
    </div>
  );
};

export default App;
