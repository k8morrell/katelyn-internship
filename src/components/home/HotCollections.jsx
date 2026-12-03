import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useKeenSlider } from "keen-slider/react";
import axios from "axios";
import Skeleton from "../UI/Skeleton";
import useAOSRefresh from "../../hooks/useAOSRefresh";
import "keen-slider/keen-slider.min.css";
import "../../css/styles/hot-collections.css";

const HotCollections = () => {
  const [sliderRef, slider] = useKeenSlider({
    loop: true,
    slides: { perView: 1, spacing: 24 },
    breakpoints: {
      "(min-width: 576px)": {
        slides: { perView: 2, spacing: 24 },
      },
      "(min-width: 992px)": {
        slides: { perView: 4, spacing: 24 },
      },
    },
  });
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useAOSRefresh(`${loading}-${collections.length}`);

  useEffect(() => {
    let isMounted = true;

    axios
      .get("https://us-central1-nft-cloud-functions.cloudfunctions.net/hotCollections")
      .then(({ data }) => {
        if (!Array.isArray(data)) {
          throw new Error("The hot collections response was not a list.");
        }

        if (isMounted) {
          setCollections(data);
          setLoading(false);
        }
      })
      .catch((requestError) => {
        console.error("Failed to load hot collections:", requestError);
        if (isMounted) {
          setError("Unable to load hot collections. Please try again later.");
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section id="section-collections" className="no-bottom">
      <div className="container">
        <div className="row">
          <div className="col-lg-12">
            <div className="text-center">
              <h2>Hot Collections</h2>
              <div className="small-border bg-color-2"></div>
            </div>
          </div>
          {error && (
            <div className="col-md-12 text-center" role="alert">
              {error}
            </div>
          )}
          {!error && (loading || collections.length > 0) && (
            <div className="col-md-12 hot-collections__carousel">
              {loading ? (
                <div
                  className="hot-collections__skeletons"
                  role="status"
                  aria-label="Loading hot collections"
                  aria-busy="true"
                >
                  {Array.from({ length: 4 }, (_, index) => (
                      <div
                        className="hot-collections__skeleton-slide"
                        key={`hot-collection-skeleton-${index}`}
                        aria-hidden="true"
                      >
                        <div className="nft_coll hot-collections__skeleton-card">
                          <div className="nft_wrap">
                            <Skeleton width="100%" height="200px" />
                          </div>
                          <div className="nft_coll_pp">
                            <Skeleton
                              width="60px"
                              height="60px"
                              borderRadius="50%"
                            />
                          </div>
                          <div className="nft_coll_info">
                            <Skeleton
                              width="70%"
                              height="18px"
                              borderRadius="4px"
                            />
                            <Skeleton
                              width="35%"
                              height="14px"
                              borderRadius="4px"
                            />
                          </div>
                        </div>
                      </div>
                  ))}
                  <span className="visually-hidden">
                    Loading hot collections...
                  </span>
                </div>
              ) : (
                <div
                  className="keen-slider hot-collections__viewport"
                  ref={sliderRef}
                  data-aos="fade"
                  role="region"
                  aria-label="Hot collections"
                  aria-roledescription="carousel"
                >
                  {collections.map((collection) => (
                    <div
                      className="keen-slider__slide hot-collections__slide"
                      key={collection.id}
                      role="group"
                      aria-roledescription="slide"
                      aria-label={collection.title}
                    >
                      <div className="nft_coll">
                        <div className="nft_wrap">
                          <Link
                            to={`/item-details/${collection.nftId}`}
                            className="hot-collections__card-link"
                            aria-label={`View ${collection.title} details`}
                          >
                            <img
                              src={collection.nftImage}
                              className="lazy img-fluid"
                              alt={collection.title}
                            />
                          </Link>
                        </div>
                        <div className="nft_coll_pp">
                          <Link
                            to={`/author/${collection.authorId}`}
                            aria-label={`View creator ${collection.authorId}`}
                          >
                            <img
                              className="lazy pp-coll"
                              src={collection.authorImage}
                              alt={`${collection.title} creator`}
                            />
                            <i className="fa fa-check"></i>
                          </Link>
                        </div>
                        <div className="nft_coll_info">
                          <Link to={`/item-details/${collection.nftId}`}>
                            <h4>{collection.title}</h4>
                          </Link>
                          <span>ERC-{collection.code}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {!loading && collections.length > 1 && (
                <div className="hot-collections__controls">
                  <button
                    type="button"
                    className="hot-collections__arrow"
                    onClick={() => slider.current?.prev()}
                    aria-label="Show previous collections"
                  >
                    <i className="fa fa-arrow-left" aria-hidden="true"></i>
                  </button>
                  <button
                    type="button"
                    className="hot-collections__arrow"
                    onClick={() => slider.current?.next()}
                    aria-label="Show more collections"
                  >
                    <i className="fa fa-arrow-right" aria-hidden="true"></i>
                  </button>
                </div>
              )}
            </div>
          )}
          {!loading && !error && collections.length === 0 && (
            <div className="col-md-12 text-center">
              No hot collections are available right now.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default HotCollections;
