import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Skeleton from "../UI/Skeleton";
import AuthorImage from "../../images/author_thumbnail.jpg";
import NftImage from "../../images/nftImage.jpg";
import "../../css/styles/new-items.css";

const NEW_ITEMS_URL =
  "https://us-central1-nft-cloud-functions.cloudfunctions.net/newItems";

const formatPrice = (price) => {
  if (typeof price === "number") {
    return `${price.toFixed(2)} ETH`;
  }

  const formattedPrice = String(price || "").trim();
  return formattedPrice.endsWith("ETH")
    ? formattedPrice
    : `${formattedPrice} ETH`;
};

const NewItemCountdown = ({ expiryDate }) => {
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

const NewItemCard = ({ item }) => {
  const itemPath = `/item-details/${item.nftId}`;
  const authorPath = `/author/${item.authorId}`;
  const shareUrl = `${window.location.origin}${itemPath}`;

  return (
    <div
      className="new-items__slide"
      role="group"
      aria-roledescription="slide"
      aria-label={item.title}
    >
      <div className="nft__item">
        <div className="author_list_pp">
          <Link
            to={authorPath}
            title={`Author: ${item.title}`}
            aria-label={`View author profile for ${item.title}`}
          >
            <img
              className="lazy"
              src={item.authorImage || AuthorImage}
              alt={`${item.title} author`}
            />
            <i className="fa fa-check" aria-hidden="true"></i>
          </Link>
        </div>
        {item.expiryDate && <NewItemCountdown expiryDate={item.expiryDate} />}

        <div className="nft__item_wrap">
          <div className="nft__item_extra">
            <div className="nft__item_buttons">
              <Link className="new-items__view-link" to={itemPath}>
                View Item
              </Link>
              <div className="nft__item_share">
                <h4>Share</h4>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                    shareUrl
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Share ${item.title} on Facebook`}
                >
                  <i className="fa fa-facebook fa-lg" aria-hidden="true"></i>
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(
                    shareUrl
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Share ${item.title} on Twitter`}
                >
                  <i className="fa fa-twitter fa-lg" aria-hidden="true"></i>
                </a>
                <a
                  href={`mailto:?subject=${encodeURIComponent(
                    item.title
                  )}&body=${encodeURIComponent(shareUrl)}`}
                  aria-label={`Share ${item.title} by email`}
                >
                  <i className="fa fa-envelope fa-lg" aria-hidden="true"></i>
                </a>
              </div>
            </div>
          </div>

          <Link to={itemPath} aria-label={`View ${item.title} details`}>
            <img
              src={item.nftImage || NftImage}
              className="lazy nft__item_preview"
              alt={item.title}
            />
          </Link>
        </div>
        <div className="nft__item_info">
          <Link to={itemPath}>
            <h4>{item.title}</h4>
          </Link>
          <div className="nft__item_price">{formatPrice(item.price)}</div>
          <div className="nft__item_like">
            <i className="fa fa-heart" aria-hidden="true"></i>
            <span>{item.likes}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const NewItemsSkeleton = () => (
  <div
    className="new-items__skeletons"
    role="status"
    aria-label="Loading new items"
    aria-busy="true"
  >
    {Array.from({ length: 4 }, (_, index) => (
      <div
        className="new-items__skeleton-card"
        key={`new-item-skeleton-${index}`}
        aria-hidden="true"
      >
        <div className="new-items__skeleton-author">
          <Skeleton width="50px" height="50px" borderRadius="50%" />
        </div>
        <Skeleton width="100%" height="260px" borderRadius="8px" />
        <div className="new-items__skeleton-info">
          <Skeleton width="70%" height="18px" borderRadius="4px" />
          <Skeleton width="35%" height="14px" borderRadius="4px" />
        </div>
      </div>
    ))}
    <span className="visually-hidden">Loading new items...</span>
  </div>
);

const NewItems = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const viewportRef = useRef(null);

  const moveCarousel = (direction) => {
    const viewport = viewportRef.current;
    const firstSlide = viewport?.querySelector(".new-items__slide");

    if (!viewport || !firstSlide) {
      return;
    }

    const maxScroll = viewport.scrollWidth - viewport.clientWidth;
    const gap = parseFloat(getComputedStyle(viewport).columnGap) || 0;
    const distance = firstSlide.getBoundingClientRect().width + gap;
    const nextPosition = viewport.scrollLeft + distance * direction;

    if (direction > 0 && viewport.scrollLeft >= maxScroll - 1) {
      viewport.scrollTo({ left: 0, behavior: "instant" });
    } else if (direction < 0 && viewport.scrollLeft <= 1) {
      viewport.scrollTo({ left: maxScroll, behavior: "instant" });
    } else {
      viewport.scrollTo({
        left: Math.max(0, Math.min(nextPosition, maxScroll)),
        behavior: "instant",
      });
    }
  };

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError("");

    axios
      .get(NEW_ITEMS_URL)
      .then(({ data }) => {
        if (!Array.isArray(data)) {
          throw new Error("The new items response was not a list.");
        }

        if (isMounted) {
          setItems(data);
          setLoading(false);
        }
      })
      .catch((requestError) => {
        console.error("Failed to load new items:", requestError);
        if (isMounted) {
          setError("Unable to load new items. Please try again.");
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  return (
    <section id="section-items" className="no-bottom">
      <div className="container">
        <div className="row">
          <div className="col-lg-12">
            <div className="text-center">
              <h2>New Items</h2>
              <div className="small-border bg-color-2"></div>
            </div>
          </div>
          <div className="col-md-12 new-items__carousel">
            {loading ? (
              <NewItemsSkeleton />
            ) : error ? (
              <div className="new-items__message text-center" role="alert">
                <p>{error}</p>
                <button
                  className="btn-main"
                  type="button"
                  onClick={() => setRetryCount((count) => count + 1)}
                >
                  Try Again
                </button>
              </div>
            ) : items.length === 0 ? (
              <p className="new-items__message text-center">
                No new items are available right now.
              </p>
            ) : (
              <>
                <div
                  className="new-items__viewport"
                  ref={viewportRef}
                  role="region"
                  aria-label="New items"
                  aria-roledescription="carousel"
                >
                  {items.map((item) => (
                    <NewItemCard key={item.id || item.nftId} item={item} />
                  ))}
                </div>
                {!loading && items.length > 1 && (
                  <div className="new-items__controls">
                    <button
                      type="button"
                      className="new-items__arrow"
                      onClick={() => moveCarousel(-1)}
                      aria-label="Show previous items"
                    >
                      <i className="fa fa-arrow-left" aria-hidden="true"></i>
                    </button>
                    <button
                      type="button"
                      className="new-items__arrow"
                      onClick={() => moveCarousel(1)}
                      aria-label="Show more items"
                    >
                      <i className="fa fa-arrow-right" aria-hidden="true"></i>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default NewItems;
