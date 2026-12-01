import { useState, useEffect } from "react";
import Flower from "./Flower.jsx";
import { profile, flowerVariations } from "../data.js";

// Top of the page: clock, flower and intro.
export default function Header() {
  const [time, setTime] = useState(getIndiaTime());
  const [flowerNumber, setFlowerNumber] = useState(0);

  // Update the clock every second
  useEffect(() => {
    const timer = setInterval(() => setTime(getIndiaTime()), 1000);
    return () => clearInterval(timer); // stop the timer when the page closes
  }, []);

  // Clicking the flower: show the next PNG variation.
  function handleFlowerClick() {
    setFlowerNumber((current) => (current + 1) % flowerVariations.length);
  }

  return (
    <header>
      <div className="flex items-start justify-between">
        {/* key={flowerNumber} restarts the pop animation on every click */}
        <button onClick={handleFlowerClick} aria-label="Change flower" className="cursor-pointer">
          <div key={flowerNumber} className="flower-change">
            <Flower variation={flowerNumber} size={40} showStem />
          </div>
        </button>
        <p className="clock">IST {time}</p>
      </div>

      <p className="intro mt-3">
        I’m Angelica, a <strong>product designer</strong> with 2+ years of shipping products and an engineer’s eye for detail.
        <br />
        <br />
        {" "}Open to work on your project,{" "}
        <a className="dotted-link" href={profile.twitterUrl} target="_blank" rel="noreferrer">
          find me on X
        </a>{" "}
        or drop a mail{" "}
        <a className="dotted-link" href={`mailto:${profile.email}`}>
          here
        </a>
      </p>
    </header>
  );
}

// Current time in India, like "3:06 PM". Add second: "2-digit" to show seconds.
function getIndiaTime() {
  return new Date().toLocaleTimeString("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
  });
}
