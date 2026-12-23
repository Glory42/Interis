import {
  activityLikes,
  comments,
  commentLikes,
  follows,
  postComments,
  postLikes,
  posts,
  reviewLikes,
} from "../../src/infrastructure/database/entities";
import type { UserKey } from "./accounts-data";
import {
  DAY_MS,
  allOtherUsers,
  after,
  atDaysAgo,
  excerptOf,
  getUser,
  notify,
  recordActivity,
  stableUuid,
} from "./context";
import type { SeedContext } from "./types";
import { FOLLOWS, POSTS, REVIEW_COMMENT_TEMPLATES } from "./social-content-data";

const isReadFor = (ctx: SeedContext, createdAt: Date): boolean =>
  ctx.now.getTime() - createdAt.getTime() > 7 * DAY_MS;

const seedFollows = async (ctx: SeedContext): Promise<void> => {
  for (const follow of FOLLOWS) {
    const follower = getUser(ctx, follow.follower);
    const following = getUser(ctx, follow.following);
    const createdAt = atDaysAgo(ctx.now, follow.daysAgo, 9);

    await ctx.db.insert(follows).values({
      followerId: follower.id,
      followingId: following.id,
      createdAt,
    });

    await recordActivity(ctx, {
      key: `follow:${follow.follower}:${follow.following}`,
      userKey: follow.follower,
      type: "followed_user",
      entityId: following.id,
      metadata: { followingId: following.id, targetUsername: following.username },
      createdAt,
    });
    await notify(ctx, {
      recipientKey: follow.following,
      actorKey: follow.follower,
      type: "follow",
      entityId: follower.id,
      createdAt,
      isRead: isReadFor(ctx, createdAt),
    });
  }
};

const likePost = async (
  ctx: SeedContext,
  postId: string,
  postAuthorKey: UserKey,
  content: string,
  likerKey: UserKey,
  createdAt: Date,
): Promise<void> => {
  const liker = getUser(ctx, likerKey);
  await ctx.db.insert(postLikes).values({ userId: liker.id, postId, createdAt });
  await recordActivity(ctx, {
    key: `liked-post:${postId}:${likerKey}`,
    userKey: likerKey,
    type: "commented",
    entityId: postId,
    metadata: {
      action: "liked_post",
      postId,
      content,
      excerpt: excerptOf(content),
      mediaId: null,
      mediaType: null,
    },
    createdAt,
  });
  await notify(ctx, {
    recipientKey: postAuthorKey,
    actorKey: likerKey,
    type: "like_post",
    entityId: postId,
    createdAt,
    isRead: isReadFor(ctx, createdAt),
  });
};

const seedPosts = async (ctx: SeedContext): Promise<void> => {
  for (const spec of POSTS) {
    const author = getUser(ctx, spec.user);
    const postId = stableUuid(`post:${spec.slug}`);
    const createdAt = atDaysAgo(ctx.now, spec.daysAgo, 45);

    await ctx.db.insert(posts).values({
      id: postId,
      userId: author.id,
      content: spec.content,
      mediaId: null,
      mediaType: null,
      createdAt,
      updatedAt: createdAt,
    });

    await recordActivity(ctx, {
      key: `post:${spec.slug}`,
      userKey: spec.user,
      type: "post",
      entityId: postId,
      metadata: {
        postId,
        content: spec.content,
        excerpt: excerptOf(spec.content),
        mediaId: null,
        mediaType: null,
      },
      createdAt,
    });
    ctx.refs.posts.push({
      id: postId,
      userKey: spec.user,
      userId: author.id,
      content: spec.content,
      createdAt,
    });

    for (const [index, likerKey] of spec.likes.entries()) {
      await likePost(
        ctx,
        postId,
        spec.user,
        spec.content,
        likerKey,
        after(ctx.now, createdAt, 1 + index * 0.5),
      );
    }

    for (const [index, commentSpec] of spec.comments.entries()) {
      const commenter = getUser(ctx, commentSpec.user);
      const commentAt = after(ctx.now, createdAt, 2 + index * 1.5);
      const commentId = stableUuid(`post-comment:${spec.slug}:${index}`);
      await ctx.db.insert(postComments).values({
        id: commentId,
        userId: commenter.id,
        postId,
        content: commentSpec.content,
        createdAt: commentAt,
        updatedAt: commentAt,
      });

      await recordActivity(ctx, {
        key: `commented-post:${spec.slug}:${index}`,
        userKey: commentSpec.user,
        type: "commented",
        entityId: commentId,
        metadata: {
          action: "commented_post",
          postId,
          commentId,
          content: spec.content,
          excerpt: excerptOf(commentSpec.content),
          mediaId: null,
          mediaType: null,
        },
        createdAt: commentAt,
      });
      await notify(ctx, {
        recipientKey: spec.user,
        actorKey: commentSpec.user,
        type: "comment_post",
        entityId: postId,
        createdAt: commentAt,
        isRead: isReadFor(ctx, commentAt),
      });
    }
  }
};

const seedReviewEngagement = async (ctx: SeedContext): Promise<void> => {
  const eligible = ctx.refs.reviews.filter(
    (review) => review.mediaType === "movie" || review.mediaType === "tv",
  );

  for (const [index, review] of eligible.entries()) {
    const author = getUser(ctx, review.userKey);
    const others = allOtherUsers(review.userKey);
    const likeCount = 1 + (index % 4);
    const likers: UserKey[] = [];
    for (let offset = 0; offset < others.length && likers.length < likeCount; offset += 1) {
      const candidate = others[(index * 2 + offset) % others.length];
      if (candidate) likers.push(candidate);
    }

    for (const [likeIndex, likerKey] of likers.entries()) {
      const liker = getUser(ctx, likerKey);
      const likedAt = after(ctx.now, review.createdAt, 2 + likeIndex * 3 + (index % 5));
      await ctx.db.insert(reviewLikes).values({
        userId: liker.id,
        reviewId: review.id,
        createdAt: likedAt,
      });
      await recordActivity(ctx, {
        key: `liked-review:${review.id}:${likerKey}`,
        userKey: likerKey,
        type: "liked_review",
        entityId: review.id,
        metadata: {
          action: "liked_review",
          mediaType: review.mediaType,
          reviewId: review.id,
          targetUsername: author.username,
          tmdbId: review.tmdbId,
          title: review.title,
          posterPath: review.posterPath,
          releaseYear: review.releaseYear,
        },
        createdAt: likedAt,
      });
      await notify(ctx, {
        recipientKey: review.userKey,
        actorKey: likerKey,
        type: "like_review",
        entityId: review.id,
        createdAt: likedAt,
        isRead: isReadFor(ctx, likedAt),
      });
    }

    if (index % 2 !== 0) continue;

    const commenterKey = others[(index + 3) % others.length];
    if (!commenterKey) continue;
    const commenter = getUser(ctx, commenterKey);
    const template = REVIEW_COMMENT_TEMPLATES[(index + 1) % REVIEW_COMMENT_TEMPLATES.length] ?? "";
    const content = template.replace("{title}", review.title);
    const commentAt = after(ctx.now, review.createdAt, 6 + (index % 4));
    const commentId = stableUuid(`review-comment:${review.id}:${index}`);
    await ctx.db.insert(comments).values({
      id: commentId,
      userId: commenter.id,
      reviewId: review.id,
      content,
      createdAt: commentAt,
      updatedAt: commentAt,
    });
    await recordActivity(ctx, {
      key: `review-comment:${review.id}:${index}`,
      userKey: commenterKey,
      type: "commented",
      entityId: commentId,
      metadata: {
        action: "commented",
        mediaType: review.mediaType,
        reviewId: review.id,
        commentId,
        targetUsername: author.username,
        excerpt: excerptOf(content),
        tmdbId: review.tmdbId,
        title: review.title,
        posterPath: review.posterPath,
        releaseYear: review.releaseYear,
      },
      createdAt: commentAt,
    });
    await notify(ctx, {
      recipientKey: review.userKey,
      actorKey: commenterKey,
      type: "comment_review",
      entityId: review.id,
      createdAt: commentAt,
      isRead: isReadFor(ctx, commentAt),
    });

    const commentLikerKey = others[(index + 1) % others.length];
    if (commentLikerKey && commentLikerKey !== commenterKey) {
      await ctx.db.insert(commentLikes).values({
        userId: getUser(ctx, commentLikerKey).id,
        commentId,
        createdAt: after(ctx.now, commentAt, 1),
      });
    }
  }
};

const seedActivityLikes = async (ctx: SeedContext): Promise<void> => {
  for (const [index, activity] of ctx.refs.activities.entries()) {
    if (index % 3 !== 0) continue;
    const likers = allOtherUsers(activity.userKey)
      .filter((_, offset) => offset === index % 5 || offset === (index + 2) % 5)
      .slice(0, 2);
    for (const [likeIndex, likerKey] of likers.entries()) {
      const liker = getUser(ctx, likerKey);
      const likedAt = after(ctx.now, activity.createdAt, 4 + likeIndex * 2 + (index % 6));
      await ctx.db.insert(activityLikes).values({
        userId: liker.id,
        activityId: activity.id,
        createdAt: likedAt,
      });
      await notify(ctx, {
        recipientKey: activity.userKey,
        actorKey: likerKey,
        type: "like_activity",
        entityId: activity.id,
        createdAt: likedAt,
        isRead: isReadFor(ctx, likedAt),
      });
    }
  }
};

export const seedSocial = async (ctx: SeedContext): Promise<void> => {
  await seedFollows(ctx);
  await seedPosts(ctx);
  await seedReviewEngagement(ctx);
  await seedActivityLikes(ctx);
};
