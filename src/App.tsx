import React, { useState } from "react";
import { FaUser } from "react-icons/fa";

// Define the types for Contacts API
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
        setName(contacts[0].name[0] ?? "");
      }
    } catch (err) {
      console.error("Contacts API error:", err);
      alert(
        "Could not access contacts. Make sure your browser supports it and permissions are allowed.",
      );
    }
  };

  return (
    <div className="h-screen flex flex-col justify-center items-center bg-gray-100">
      <div className="flex items-center border p-2 rounded shadow-md bg-white">
        <FaUser
          className="text-gray-500 mr-2 cursor-pointer"
          size={24}
          onClick={handlePickContact}
        />
        <input
          type="text"
          placeholder="Enter name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="outline-none"
        />
      </div>
      <p className="mt-4">You typed / selected: {name}</p>
    </div>
  );
};

export default App;
