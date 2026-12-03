import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import AuthorImage from "../../images/author_thumbnail.jpg";
import NftImage from "../../images/nftImage.jpg";
import Countdown from "../UI/Countdown";
import Skeleton from "../UI/Skeleton";
import useAOSRefresh from "../../hooks/useAOSRefresh";
import "../../css/styles/explore-items.css";

const EXPLORE_URL =
  "https://us-central1-nft-cloud-functions.cloudfunctions.net/explore";
const INITIAL_ITEM_COUNT = 8;
const LOAD_MORE_COUNT = 4;

const ExploreCard = ({ item }) => {
  const itemPath = `/item-details/${item.nftId}`;
  const authorPath = `/author/${item.authorId}`;
  const shareUrl = `${window.location.origin}${itemPath}`;

  return (
    <div
      className="d-item explore-items__visible col-lg-3 col-md-6 col-sm-6 col-xs-12"
      data-aos="fade"
    >
      <div className="nft__item">
        <div className="author_list_pp">
          <Link
            to={authorPath}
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
        {item.expiryDate && <Countdown expiryDate={item.expiryDate} />}

        <div className="nft__item_wrap">
          <div className="nft__item_extra">
            <div className="nft__item_buttons">
              <Link className="explore-items__buy-link" to={itemPath}>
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
          <div className="nft__item_price">
            {Number(item.price).toFixed(2)} ETH
          </div>
          <div className="nft__item_like">
            <i className="fa fa-heart" aria-hidden="true"></i>
            <span>{item.likes}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const ExploreSkeletons = ({ count = INITIAL_ITEM_COUNT }) => (
  <div
    className="row explore-items__skeletons"
    role="status"
    aria-label="Loading items"
    aria-busy="true"
  >
    {Array.from({ length: count }, (_, index) => (
      <div
        className="col-lg-3 col-md-6 col-sm-6 col-xs-12"
        key={`explore-skeleton-${index}`}
        aria-hidden="true"
      >
        <div className="nft__item explore-items__skeleton-card">
          <div className="explore-items__skeleton-author">
            <Skeleton width="50px" height="50px" borderRadius="50%" />
          </div>
          <Skeleton width="100%" height="250px" borderRadius="8px" />
          <div className="explore-items__skeleton-info">
            <Skeleton width="72%" height="18px" borderRadius="4px" />
            <Skeleton width="42%" height="14px" borderRadius="4px" />
          </div>
        </div>
      </div>
    ))}
    <span className="visually-hidden">Loading items...</span>
  </div>
);

const ExploreItems = () => {
  const [items, setItems] = useState([]);
  const [visibleCount, setVisibleCount] = useState(INITIAL_ITEM_COUNT);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useAOSRefresh(`${loading}-${filter}-${visibleCount}-${items.length}`);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError("");
    setVisibleCount(INITIAL_ITEM_COUNT);

    const url =
      filter === "likes_high_to_low"
        ? `${EXPLORE_URL}?filter=likes_high_to_low`
        : EXPLORE_URL;

    axios
      .get(url)
      .then(({ data }) => {
        if (
          !Array.isArray(data) ||
          data.some(
            (item) =>
              !item.nftId ||
              !item.authorId ||
              !item.title ||
              !Number.isFinite(Number(item.price)) ||
              !Number.isFinite(Number(item.likes))
          )
        ) {
          throw new Error("The Explore response contained invalid item data.");
        }

        if (isMounted) {
          setItems(data);
          setLoading(false);
        }
      })
      .catch((requestError) => {
        console.error("Failed to load Explore items:", requestError);
        if (isMounted) {
          setError("Unable to load items. Please try again.");
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [filter, retryCount]);

  const sortedItems = useMemo(() => {
    if (filter !== "price_low_to_high" && filter !== "price_high_to_low") {
      return items;
    }

    const direction = filter === "price_low_to_high" ? 1 : -1;
    return [...items].sort(
      (first, second) =>
        (Number(first.price) - Number(second.price)) * direction
    );
  }, [filter, items]);

  const visibleItems = sortedItems.slice(0, visibleCount);
  const hasMoreItems = visibleCount < sortedItems.length;

  return (
    <>
      <div className="col-md-12 explore-items__filters" data-aos="fade">
        <label className="visually-hidden" htmlFor="filter-items">
          Sort items
        </label>
        <select
          id="filter-items"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="">Default</option>
          <option value="price_low_to_high">Price, Low to High</option>
          <option value="price_high_to_low">Price, High to Low</option>
          <option value="likes_high_to_low">Most liked</option>
        </select>
      </div>

      {loading ? (
        <div className="col-md-12">
          <ExploreSkeletons />
        </div>
      ) : error ? (
        <div className="col-md-12 explore-items__message text-center" role="alert">
          <p>{error}</p>
          <button
            className="btn-main"
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try Again
          </button>
        </div>
      ) : sortedItems.length === 0 ? (
        <div className="col-md-12">
          <p className="explore-items__message text-center">
            No items are available right now.
          </p>
        </div>
      ) : (
        <>
          {visibleItems.map((item) => (
            <ExploreCard key={item.id || item.nftId} item={item} />
          ))}
          {hasMoreItems && (
            <div className="col-md-12 text-center explore-items__load-more">
              <button
                type="button"
                id="loadmore"
                className="btn-main lead"
                data-aos="fade-up"
                onClick={() =>
                  setVisibleCount((count) =>
                    Math.min(count + LOAD_MORE_COUNT, sortedItems.length)
                  )
                }
              >
                Load more
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
};

export default ExploreItems;
