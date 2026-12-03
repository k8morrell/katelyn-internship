import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import AuthorBanner from "../images/author_banner.jpg";
import AuthorImage from "../images/author_thumbnail.jpg";
import AuthorItems from "../components/author/AuthorItems";
import Skeleton from "../components/UI/Skeleton";
import "../css/styles/detail-skeletons.css";
import "../css/styles/author-profile.css";

const API_BASE =
  "https://us-central1-nft-cloud-functions.cloudfunctions.net";

const Author = () => {
  const { authorId } = useParams();
  const [profile, setProfile] = useState(null);
  const [copyStatus, setCopyStatus] = useState("");
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(Boolean(authorId));
  const [error, setError] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [authorId]);

  useEffect(() => {
    if (!authorId) {
      setLoading(false);
      setProfile(null);
      return undefined;
    }

    let isMounted = true;
    setLoading(true);
    setError("");
    setCopyStatus("");
    setIsFollowing(false);

    axios
      .get(`${API_BASE}/authors`, { params: { author: authorId } })
      .then(({ data }) => {
        if (
          !data ||
          String(data.authorId) !== authorId ||
          !data.authorName ||
          !Array.isArray(data.nftCollection) ||
          data.nftCollection.some(
            (item) =>
              !item ||
              !item.nftId ||
              !item.title ||
              !item.nftImage ||
              !Number.isFinite(Number(item.price)) ||
              !Number.isFinite(Number(item.likes))
          )
        ) {
          throw new Error("The author response contained invalid profile data.");
        }

        if (isMounted) {
          setProfile(data);
          setLoading(false);
        }
      })
      .catch((requestError) => {
        console.error("Failed to load author profile:", requestError);
        if (isMounted) {
          setError("Unable to load this author. Please try again later.");
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [authorId]);

  const copyWalletAddress = async () => {
    if (!profile?.address || !navigator.clipboard?.writeText) {
      setCopyStatus("Copy is not available in this browser.");
      return;
    }

    try {
      await navigator.clipboard.writeText(profile.address);
      setCopyStatus("Wallet address copied.");
    } catch (copyError) {
      console.error("Failed to copy author wallet address:", copyError);
      setCopyStatus("Unable to copy wallet address.");
    }
  };

  return (
    <div id="wrapper">
      <div className="no-bottom no-top" id="content">
        <div id="top"></div>
        <section
          id="profile_banner"
          aria-label="Author profile banner"
          className="text-light"
          style={{ background: `url(${AuthorBanner}) top` }}
        ></section>

        <section aria-label="Author profile">
          <div className="container">
            {loading && (
              <div
                className="author-skeleton"
                role="status"
                aria-label="Loading author profile"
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
                  {Array.from({ length: 8 }, (_, card) => (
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
                Select an author or creator to view their profile.
              </div>
            )}
            {!loading && !error && authorId && !profile && (
              <div className="text-center" role="alert">
                Profile not found.
              </div>
            )}
            {!loading && !error && profile && (
              <div className="row">
                <div className="col-md-12">
                  <div className="d_profile de-flex">
                    <div className="de-flex-col">
                      <div className="profile_avatar">
                        <img
                          src={profile.authorImage || AuthorImage}
                          alt={`${profile.authorName} profile`}
                        />
                        <i className="fa fa-check"></i>
                        <div className="profile_name">
                          <h4>
                            {profile.authorName}
                            <span className="profile_username">
                              @{profile.tag}
                            </span>
                            <span className="author-profile__wallet">
                              <span className="profile_wallet">
                                {profile.address}
                              </span>
                              <button
                                className="author-profile__copy"
                                type="button"
                                onClick={copyWalletAddress}
                                aria-label="Copy wallet address"
                              >
                                Copy
                              </button>
                            </span>
                            <span
                              className="visually-hidden"
                              aria-live="polite"
                            >
                              {copyStatus}
                            </span>
                          </h4>
                        </div>
                      </div>
                    </div>
                    <div className="profile_follow de-flex">
                      <div className="de-flex-col">
                        <div className="profile_follower">
                          {(
                            Number(profile.followers) +
                            (isFollowing ? 1 : 0)
                          ).toLocaleString()}{" "}
                          followers
                        </div>
                        <button
                          type="button"
                          className="btn-main"
                          aria-pressed={isFollowing}
                          onClick={() => setIsFollowing((following) => !following)}
                        >
                          {isFollowing ? "Following" : "Follow"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-md-12">
                  <div className="de_tab tab_simple">
                    {profile.nftCollection.length > 0 ? (
                      <AuthorItems
                        items={profile.nftCollection}
                        author={profile}
                      />
                    ) : (
                      <p className="text-center">
                        No featured items are available for this profile yet.
                      </p>
                    )}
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
