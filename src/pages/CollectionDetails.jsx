import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";

const COLLECTIONS_URL =
  "https://us-central1-nft-cloud-functions.cloudfunctions.net/hotCollections";

const CollectionDetails = () => {
  const { collectionId } = useParams();
  const [collection, setCollection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    axios
      .get(COLLECTIONS_URL)
      .then(({ data }) => {
        if (!Array.isArray(data)) {
          throw new Error("The hot collections response was not a list.");
        }

        const selectedCollection = data.find(
          (item) => String(item.nftId) === collectionId
        );

        if (isMounted) {
          setCollection(selectedCollection || null);
          setLoading(false);
        }
      })
      .catch((requestError) => {
        console.error("Failed to load collection details:", requestError);
        if (isMounted) {
          setError("Unable to load this collection. Please try again later.");
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [collectionId]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [collectionId]);

  return (
    <div id="wrapper">
      <div className="no-bottom no-top" id="content">
        <section aria-label="Collection details" className="mt90 sm-mt-0">
          <div className="container">
            {loading && (
              <div className="text-center" role="status">
                Loading collection...
              </div>
            )}
            {error && (
              <div className="text-center" role="alert">
                {error}
              </div>
            )}
            {!loading && !error && !collection && (
              <div className="text-center" role="alert">
                Collection not found.
              </div>
            )}
            {!loading && !error && collection && (
              <div className="row align-items-center">
                <div className="col-md-6 text-center">
                  <img
                    src={collection.nftImage}
                    className="img-fluid img-rounded mb-sm-30"
                    alt={collection.title}
                  />
                </div>
                <div className="col-md-6">
                  <div className="item_info">
                    <h2>{collection.title}</h2>
                    <p>Collection on the ERC-{collection.code} network.</p>
                    <div className="de_tab_content">
                      <h6>Creator</h6>
                      <div className="item_author">
                        <div className="author_list_pp">
                          <img
                            className="lazy"
                            src={collection.authorImage}
                            alt={`${collection.title} creator`}
                          />
                        </div>
                        <div className="author_list_info">
                          <span>Creator ID: {collection.authorId}</span>
                        </div>
                      </div>
                      <div className="spacer-20"></div>
                      <h6>Collection ID</h6>
                      <p>{collection.nftId}</p>
                    </div>
                    <Link to="/explore" className="btn-main">
                      Explore items
                    </Link>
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

export default CollectionDetails;
