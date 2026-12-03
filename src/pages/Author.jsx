import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import AuthorBanner from "../images/author_banner.jpg";
import AuthorImage from "../images/author_thumbnail.jpg";
import AuthorItems from "../components/author/AuthorItems";
import Skeleton from "../components/UI/Skeleton";
import "../css/styles/detail-skeletons.css";

const API_BASE =
  "https://us-central1-nft-cloud-functions.cloudfunctions.net";
const AUTHOR_FEEDS = ["newItems", "hotCollections"];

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

    Promise.all([
      axios.get(`${API_BASE}/topSellers`).then(({ data }) => {
        if (
          !Array.isArray(data) ||
          data.some((seller) => !seller.authorId || !seller.authorName)
        ) {
          throw new Error("The top sellers response contained invalid data.");
        }
        return data;
      }),
      Promise.all(
        AUTHOR_FEEDS.map(async (feed) => {
          const { data } = await axios.get(`${API_BASE}/${feed}`);
          if (!Array.isArray(data)) {
            throw new Error(`The ${feed} response was not a list.`);
          }
          if (data.some((item) => !item.nftId)) {
            throw new Error(
              `The ${feed} response contained an item without an ID.`
            );
          }
          return data;
        })
      ),
    ])
      .then(([sellers, feeds]) => {
        const nftIds = [
          ...new Set(feeds.flat().map((item) => String(item.nftId))),
        ];
        const sellerProfile = sellers.find(
          (seller) => String(seller.authorId) === authorId
        );

        return Promise.all(
          nftIds.map((nftId) =>
            axios
              .get(`${API_BASE}/itemDetails`, { params: { nftId } })
              .then(({ data }) => {
                if (!data || String(data.nftId) !== nftId) {
                  throw new Error(
                    `Item details were unavailable for item ${nftId}.`
                  );
                }
                return data;
              })
          )
        ).then((details) => ({ sellerProfile, details }));
      })
      .then(({ sellerProfile, details }) => {
        const authorItems = details.filter(
          (item) =>
            String(item.ownerId) === authorId ||
            String(item.creatorId) === authorId
        );
        const profileItem =
          authorItems.find((item) => String(item.ownerId) === authorId) ||
          authorItems[0];
        const isOwner = String(profileItem?.ownerId) === authorId;
        const profileName = isOwner
          ? profileItem?.ownerName
          : profileItem?.creatorName;
        const profileImage = isOwner
          ? profileItem?.ownerImage
          : profileItem?.creatorImage;
        const detailedProfile = profileItem
          ? { name: profileName, image: profileImage }
          : null;
        const nextProfile =
          sellerProfile || detailedProfile
            ? {
                id: authorId,
                name: sellerProfile?.authorName || detailedProfile?.name,
                image:
                  sellerProfile?.authorImage ||
                  detailedProfile?.image ||
                  AuthorImage,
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
          setError("Unable to load this profile. Please try again later.");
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
                        <img src={profile.image} alt={profile.name} />
                        <i className="fa fa-check"></i>
                        <div className="profile_name">
                          <h4>
                            {profile.name}
                            <span className="profile_username">
                              @{profile.id}
                            </span>
                            <span className="profile_wallet">
                              Profile ID: {profile.id}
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
                    {items.length > 0 ? (
                      <AuthorItems items={items} authorId={profile.id} />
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
