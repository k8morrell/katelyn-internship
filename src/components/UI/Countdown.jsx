import React, { useEffect, useState } from "react";

const Countdown = ({ expiryDate }) => {
  const expiryTime = new Date(expiryDate).getTime();
  const [timeLeft, setTimeLeft] = useState(expiryTime - Date.now());

  useEffect(() => {
    if (!Number.isFinite(expiryTime) || expiryTime <= Date.now()) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      const remaining = expiryTime - Date.now();
      setTimeLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(timer);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [expiryTime]);

  if (!Number.isFinite(expiryTime)) {
    return null;
  }

  if (timeLeft <= 0) {
    return <div className="de_countdown">Auction ended</div>;
  }

  const totalSeconds = Math.floor(timeLeft / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const countdown =
    days > 0
      ? `${days}d ${hours}h ${minutes}m`
      : `${hours}h ${minutes}m ${seconds}s`;

  return <div className="de_countdown">{countdown}</div>;
};

export default Countdown;
