import React, { useState } from "react";
import { FaUser } from "react-icons/fa";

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

  const handlePickContact = async () => {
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

      <div className="flex items-center w-full max-w-md border rounded-lg shadow-md bg-white overflow-hidden">
        <button
          onClick={handlePickContact}
          className="px-4 py-3 bg-blue-100 hover:bg-blue-200 transition-colors"
        >
          <FaUser className="text-blue-600" size={20} />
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
    </div>
  );
};

export default App;
