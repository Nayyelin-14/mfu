// File: Frontend/src/Pages/Hello.jsx
import { useEffect, useState } from "react";

/**
 * Simple public test page to verify the router and build are working.
 * - No auth required.
 * - Shows "Hello World" and a timestamp updated on mount.
 */
export default function Hello() {
  const [ts, setTs] = useState("");

  useEffect(() => {
    setTs(new Date().toISOString());
  }, []);

  return (
    <div>
      <h1>Hello World</h1>
      <p>Rendered at: {ts}</p>
    </div>
  );
}
// End of file: Frontend/src/Pages/Hello.jsx
