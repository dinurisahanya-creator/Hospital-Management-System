import { useEffect, useState } from "react";

// Calls onChange 350 ms after the user stops typing
export default function SearchBar({ value = "", onChange, placeholder = "Search..." }) {
  const [text, setText] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => text !== value && onChange(text), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);
  return (
    <input className="input" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
  );
}
