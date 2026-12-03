import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import AuthorImage from "../../images/author_thumbnail.jpg";
import Skeleton from "../UI/Skeleton";
import useAOSRefresh from "../../hooks/useAOSRefresh";
import "../../css/styles/top-sellers.css";

const TOP_SELLERS_URL =
  "https://us-central1-nft-cloud-functions.cloudfunctions.net/topSellers";

const TopSellersSkeleton = () => (
  <ol
    className="author_list top-sellers__skeleton-list"
    role="status"
    aria-label="Loading top sellers"
    aria-busy="true"
  >
    {Array.from({ length: 12 }, (_, index) => (
      <li key={`top-seller-skeleton-${index}`} aria-hidden="true">
        <div className="author_list_pp">
          <Skeleton width="50px" height="50px" borderRadius="50%" />
        </div>
        <div className="author_list_info">
          <Skeleton width="120px" height="16px" borderRadius="4px" />
          <Skeleton width="60px" height="14px" borderRadius="4px" />
        </div>
      </li>
    ))}
    <span className="visually-hidden">Loading top sellers...</span>
  </ol>
);

const TopSellers = () => {
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useAOSRefresh(`${loading}-${sellers.length}`);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError("");

    axios
      .get(TOP_SELLERS_URL)
      .then(({ data }) => {
        if (
          !Array.isArray(data) ||
          data.some(
            (seller) =>
              !seller.authorId ||
              !seller.authorName ||
              !Number.isFinite(Number(seller.price))
          )
        ) {
          throw new Error("The top sellers response contained invalid data.");
        }

        if (isMounted) {
          setSellers(data);
          setLoading(false);
        }
      })
      .catch((requestError) => {
        console.error("Failed to load top sellers:", requestError);
        if (isMounted) {
          setError("Unable to load top sellers. Please try again.");
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  return (
    <section id="section-popular" className="pb-5">
      <div className="container">
        <div className="row">
          <div className="col-lg-12">
            <div className="text-center">
              <h2>Top Sellers</h2>
              <div className="small-border bg-color-2"></div>
            </div>
          </div>
          <div className="col-md-12">
            {loading ? (
              <TopSellersSkeleton />
            ) : error ? (
              <div className="top-sellers__message text-center" role="alert">
                <p>{error}</p>
                <button
                  className="btn-main"
                  type="button"
                  onClick={() => setRetryCount((count) => count + 1)}
                >
                  Try Again
                </button>
              </div>
            ) : sellers.length === 0 ? (
              <p className="top-sellers__message text-center">
                No top sellers are available right now.
              </p>
            ) : (
              <ol className="author_list" data-aos="fade">
                {sellers.map((seller) => (
                  <li key={seller.id || seller.authorId}>
                    <div className="author_list_pp">
                      <Link
                        to={`/author/${seller.authorId}`}
                        aria-label={`View ${seller.authorName}'s profile`}
                      >
                        <img
                          className="lazy pp-author"
                          src={seller.authorImage || AuthorImage}
                          alt={`${seller.authorName} profile`}
                        />
                        <i className="fa fa-check" aria-hidden="true"></i>
                      </Link>
                    </div>
                    <div className="author_list_info">
                      <Link to={`/author/${seller.authorId}`}>
                        {seller.authorName}
                      </Link>
                      <span>{seller.price} ETH</span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TopSellers;
