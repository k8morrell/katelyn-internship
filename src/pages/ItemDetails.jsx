import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import EthImage from "../images/ethereum.svg";
import Skeleton from "../components/UI/Skeleton";
import "../css/styles/detail-skeletons.css";

const ITEM_DETAILS_URL =
  "https://us-central1-nft-cloud-functions.cloudfunctions.net/itemDetails";

const ItemDetails = () => {
  const { nftId } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(Boolean(nftId));
  const [error, setError] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [nftId]);

  useEffect(() => {
    if (!nftId) {
      setLoading(false);
      setItem(null);
      return undefined;
    }

    let isMounted = true;
    setLoading(true);
    setError("");

    axios
      .get(ITEM_DETAILS_URL, { params: { nftId } })
      .then(({ data }) => {
        if (!data || String(data.nftId) !== nftId) {
          throw new Error("The requested item was not found.");
        }

        if (isMounted) {
          setItem(data);
          setLoading(false);
        }
      })
      .catch((requestError) => {
        console.error("Failed to load item details:", requestError);
        if (isMounted) {
          setError("Unable to load this item. Please try again later.");
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [nftId]);

  return (
    <div id="wrapper">
      <div className="no-bottom no-top" id="content">
        <div id="top"></div>
        <section aria-label="Item details" className="mt90 sm-mt-0">
          <div className="container">
            {loading && (
              <div
                className="row item-details-skeleton"
                role="status"
                aria-label="Loading item details"
                aria-busy="true"
              >
                <div className="col-md-6 text-center">
                  <Skeleton
                    width="100%"
                    height="420px"
                    borderRadius="12px"
                  />
                </div>
                <div className="col-md-6">
                  <Skeleton width="68%" height="32px" borderRadius="5px" />
                  <div className="item-details-skeleton__counts">
                    <Skeleton width="60px" height="18px" borderRadius="4px" />
                    <Skeleton width="60px" height="18px" borderRadius="4px" />
                  </div>
                  <div className="item-details-skeleton__description">
                    <Skeleton width="100%" height="14px" borderRadius="4px" />
                    <Skeleton width="92%" height="14px" borderRadius="4px" />
                    <Skeleton width="78%" height="14px" borderRadius="4px" />
                  </div>
                  <div className="item-details-skeleton__people">
                    {[0, 1].map((person) => (
                      <div
                        className="item-details-skeleton__person"
                        key={person}
                      >
                        <Skeleton
                          width="60px"
                          height="60px"
                          borderRadius="50%"
                        />
                        <Skeleton
                          width="96px"
                          height="16px"
                          borderRadius="4px"
                        />
                      </div>
                    ))}
                  </div>
                  <Skeleton width="100px" height="18px" borderRadius="4px" />
                  <Skeleton width="80px" height="24px" borderRadius="4px" />
                </div>
              </div>
            )}
            {error && (
              <div className="text-center" role="alert">
                {error}
              </div>
            )}
            {!loading && !error && !item && (
              <div className="text-center" role="alert">
                Select an item from Explore to view its details.
              </div>
            )}
            {!loading && !error && item && (
              <div className="row">
                <div className="col-md-6 text-center">
                  <img
                    src={item.nftImage}
                    className="img-fluid img-rounded mb-sm-30 nft-image"
                    alt={item.title}
                  />
                </div>
                <div className="col-md-6">
                  <div className="item_info">
                    <h2>{item.title}</h2>
                    <div className="item_info_counts">
                      <div className="item_info_views">
                        <i className="fa fa-eye"></i> {item.views}
                      </div>
                      <div className="item_info_like">
                        <i className="fa fa-heart"></i> {item.likes}
                      </div>
                    </div>
                    <p>{item.description}</p>
                    <div className="d-flex flex-row">
                      <div className="mr40">
                        <h6>Owner</h6>
                        <div className="item_author">
                          <div className="author_list_pp">
                            <Link to={`/author/${item.ownerId}`}>
                              <img
                                className="lazy"
                                src={item.ownerImage}
                                alt={`${item.ownerName} profile`}
                              />
                              <i className="fa fa-check"></i>
                            </Link>
                          </div>
                          <div className="author_list_info">
                            <Link to={`/author/${item.ownerId}`}>
                              {item.ownerName}
                            </Link>
                          </div>
                        </div>
                      </div>
                      <div>
                        <h6>Creator</h6>
                        <div className="item_author">
                          <div className="author_list_pp">
                            <Link to={`/author/${item.creatorId}`}>
                              <img
                                className="lazy"
                                src={item.creatorImage}
                                alt={`${item.creatorName} profile`}
                              />
                              <i className="fa fa-check"></i>
                            </Link>
                          </div>
                          <div className="author_list_info">
                            <Link to={`/author/${item.creatorId}`}>
                              {item.creatorName}
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="de_tab tab_simple">
                      <div className="spacer-40"></div>
                      <h6>Price</h6>
                      <div className="nft-item-price">
                        <img src={EthImage} alt="" />
                        <span>{item.price} ETH</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default ItemDetails;
