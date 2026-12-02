import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import AuthorBanner from "../images/author_banner.jpg";
import AuthorItems from "../components/author/AuthorItems";
import Skeleton from "../components/UI/Skeleton";
import "../css/styles/detail-skeletons.css";

const API_BASE =
  "https://us-central1-nft-cloud-functions.cloudfunctions.net";

const Author = () => {
  const { authorId } = useParams();
  const [profile, setProfile] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(Boolean(authorId));
  const [error, setError] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [authorId]);

  useEffect(() => {
    if (!authorId) {
      setLoading(false);
      setProfile(null);
      setItems([]);
      return undefined;
    }

    let isMounted = true;
    setLoading(true);
    setError("");

    axios
      .get(`${API_BASE}/hotCollections`)
      .then(({ data }) => {
        if (!Array.isArray(data)) {
          throw new Error("The hot collections response was not a list.");
        }

        return Promise.all(
          data.map(({ nftId }) =>
            axios
              .get(`${API_BASE}/itemDetails`, { params: { nftId } })
              .then((response) => response.data)
          )
        );
      })
      .then((details) => {
        const authorItems = details.filter(
          (item) =>
            String(item.ownerId) === authorId ||
            String(item.creatorId) === authorId
        );
        const firstItem = authorItems[0];
        const isOwner = String(firstItem?.ownerId) === authorId;
        const nextProfile = firstItem
          ? {
              id: authorId,
              name: isOwner ? firstItem.ownerName : firstItem.creatorName,
              image: isOwner ? firstItem.ownerImage : firstItem.creatorImage,
            }
          : null;

        if (isMounted) {
          setProfile(nextProfile);
          setItems(authorItems);
          setLoading(false);
        }
      })
      .catch((requestError) => {
        console.error("Failed to load author profile:", requestError);
        if (isMounted) {
          setError("Unable to load this creator. Please try again later.");
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [authorId]);

  return (
    <div id="wrapper">
      <div className="no-bottom no-top" id="content">
        <div id="top"></div>
        <section
          id="profile_banner"
          aria-label="Creator profile banner"
          className="text-light"
          style={{ background: `url(${AuthorBanner}) top` }}
        ></section>

        <section aria-label="Creator profile">
          <div className="container">
            {loading && (
              <div
                className="author-skeleton"
                role="status"
                aria-label="Loading creator profile"
                aria-busy="true"
              >
                <div className="author-skeleton__profile">
                  <Skeleton
                    width="100px"
                    height="100px"
                    borderRadius="50%"
                  />
                  <div className="author-skeleton__profile-info">
                    <Skeleton width="180px" height="24px" borderRadius="4px" />
                    <Skeleton width="120px" height="16px" borderRadius="4px" />
                  </div>
                  <Skeleton width="110px" height="40px" borderRadius="24px" />
                </div>
                <div className="author-skeleton__items">
                  {[0, 1, 2, 3].map((card) => (
                    <div className="nft_coll" key={card}>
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
                  ))}
                </div>
              </div>
            )}
            {error && (
              <div className="text-center" role="alert">
                {error}
              </div>
            )}
            {!loading && !error && !authorId && (
              <div className="text-center">
                Select a creator from a Hot Collections card to view their
                profile.
              </div>
            )}
            {!loading && !error && authorId && !profile && (
              <div className="text-center" role="alert">
                Creator not found.
              </div>
            )}
            {!loading && !error && profile && (
              <div className="row">
                <div className="col-md-12">
                  <div className="d_profile de-flex">
                    <div className="de-flex-col">
                      <div className="profile_avatar">
                        <img src={profile.image} alt={profile.name} />
                        <i className="fa fa-check"></i>
                        <div className="profile_name">
                          <h4>
                            {profile.name}
                            <span className="profile_username">
                              @{profile.id}
                            </span>
                            <span className="profile_wallet">
                              Creator ID: {profile.id}
                            </span>
                          </h4>
                        </div>
                      </div>
                    </div>
                    <div className="profile_follow de-flex">
                      <div className="de-flex-col">
                        <div className="profile_follower">
                          {items.length} featured{" "}
                          {items.length === 1 ? "item" : "items"}
                        </div>
                        <Link to="/explore" className="btn-main">
                          Explore
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-md-12">
                  <div className="de_tab tab_simple">
                    <AuthorItems items={items} authorId={profile.id} />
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

export default Author;
