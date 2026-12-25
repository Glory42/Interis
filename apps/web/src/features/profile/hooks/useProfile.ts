import {
  QueryClient,
  keepPreviousData,
  useInfiniteQuery,
  type InfiniteData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getUserLikedFilms,
  getUserLikedReviews,
  getUserLikedLists,
  getUserProfile,
  getUserReviews,
  getUserWatchlist,
  getUserCurrentlyWatching,
  getUserDiary,
  searchUsers,
  getUserRecentActivity,
  getUserTopPicks,
  updateMyProfile,
  type UserMediaShelfPage,
  type UserMediaShelfType,
} from "@/features/profile/api";
import { authKeys, useAuth } from "@/features/auth/hooks/useAuth";
import { localizedKey } from "@/features/locale/query-key";
import type { MeProfile, UpdateProfileInput } from "@/types/api";

// The profile overview's recent-activity length; refreshes match every limit via recentActivityRoot.
export const PROFILE_RECENT_ACTIVITY_LIMIT = 20;

const profileDiaryKey = (username: string): readonly string[] =>
  localizedKey("profile", "diary", username);

export const profileKeys = {
  all: ["profile"] as const,
  search: (query: string, limit: number) =>
    localizedKey("profile", "search", query, limit),
  detail: (username: string) =>
    localizedKey("profile", "detail", username),
  likes: (username: string) => localizedKey("profile", "likes", username),
  likedReviews: (username: string) =>
    localizedKey("profile", "liked-reviews", username),
  likedLists: (username: string) =>
    localizedKey("profile", "liked-lists", username),
  watchlist: (username: string) =>
    localizedKey("profile", "watchlist", username),
  currentlyWatching: (username: string) =>
    localizedKey("profile", "currently-watching", username),
  // Without a tag this is also the prefix of every tag-filtered diary.
  diary: (username: string, tag?: string): readonly string[] =>
    tag ? [...profileDiaryKey(username), tag] : profileDiaryKey(username),
  diaryTags: (username: string) =>
    localizedKey("profile", "diary-tags", username),
  reviews: (username: string) =>
    localizedKey("profile", "reviews", username),
  topPicks: (username: string) =>
    localizedKey("profile", "top-picks", username),
  recentActivityRoot: (username: string) =>
    localizedKey("profile", "recent-activity", username),
  recentActivity: (username: string, limit: number) =>
    localizedKey("profile", "recent-activity", username, limit),
};

const invalidateCurrentUserProfile = async (
  queryClient: QueryClient,
) => {
  const me = queryClient.getQueryData<MeProfile | null>(authKeys.me);
  const tasks = [
    queryClient.invalidateQueries({ queryKey: authKeys.me }),
  ];

  if (me?.username) {
    tasks.push(
      queryClient.invalidateQueries({ queryKey: profileKeys.detail(me.username) }),
      queryClient.invalidateQueries({ queryKey: profileKeys.likes(me.username) }),
      queryClient.invalidateQueries({ queryKey: profileKeys.watchlist(me.username) }),
      queryClient.invalidateQueries({ queryKey: profileKeys.reviews(me.username) }),
      queryClient.invalidateQueries({ queryKey: profileKeys.topPicks(me.username) }),
    );
  }

  await Promise.all(tasks);
};

// True when the signed-in viewer is looking at their own profile.
export const useIsOwnProfile = (username: string): boolean => {
  const { user } = useAuth();
  return user?.username.toLowerCase() === username.toLowerCase();
};

export const useUserProfile = (username: string) =>
  useQuery({
    queryKey: profileKeys.detail(username),
    queryFn: ({ signal }) => getUserProfile(username, { signal }),
    enabled: username.trim().length > 0,
  });

export const useUserSearch = (query: string, limit = 8) =>
  useQuery({
    queryKey: profileKeys.search(query, limit),
    queryFn: ({ signal }) => searchUsers(query, { limit }, { signal }),
    enabled: query.trim().length > 0,
  });

// Bounds the underlying request to PROFILE_LIST_PAGE_SIZE items per page
// instead of fetching a profile's entire collection unbounded - a "load
// more" click (or none, for small profiles) fetches the next page.
export const PROFILE_LIST_PAGE_SIZE = 60;

const getNextProfileListPageParam = <T>(lastPage: T[], allPages: T[][]): number | undefined =>
  lastPage.length === PROFILE_LIST_PAGE_SIZE ? allPages.length * PROFILE_LIST_PAGE_SIZE : undefined;

const getNextShelfPageParam = (
  lastPage: UserMediaShelfPage,
  allPages: UserMediaShelfPage[],
): number | undefined => {
  const loaded = allPages.reduce((sum, page) => sum + page.items.length, 0);
  return loaded < lastPage.total ? loaded : undefined;
};

// Every page carries the full counts; read them from the newest one.
const selectShelf = (data: InfiniteData<UserMediaShelfPage>) => ({
  items: data.pages.flatMap((page) => page.items),
  counts: data.pages[data.pages.length - 1]?.counts ?? { movie: 0, tv: 0 },
});

export const useUserLikedFilms = (username: string, type: UserMediaShelfType = "all") =>
  useInfiniteQuery({
    queryKey: [...profileKeys.likes(username), type],
    queryFn: ({ signal, pageParam }) =>
      getUserLikedFilms(
        username,
        { type, limit: PROFILE_LIST_PAGE_SIZE, offset: pageParam },
        { signal },
      ),
    initialPageParam: 0,
    getNextPageParam: getNextShelfPageParam,
    select: selectShelf,
    placeholderData: keepPreviousData,
    enabled: username.trim().length > 0,
  });

export const useUserWatchlist = (username: string, type: UserMediaShelfType = "all") =>
  useInfiniteQuery({
    queryKey: [...profileKeys.watchlist(username), type],
    queryFn: ({ signal, pageParam }) =>
      getUserWatchlist(
        username,
        { type, limit: PROFILE_LIST_PAGE_SIZE, offset: pageParam },
        { signal },
      ),
    initialPageParam: 0,
    getNextPageParam: getNextShelfPageParam,
    select: selectShelf,
    placeholderData: keepPreviousData,
    enabled: username.trim().length > 0,
  });

export const useUserCurrentlyWatching = (username: string, limit = 20) =>
  useQuery({
    queryKey: profileKeys.currentlyWatching(username),
    queryFn: ({ signal }) => getUserCurrentlyWatching(username, limit, { signal }),
    enabled: username.trim().length > 0,
  });

export const useUserDiary = (username: string, tag?: string) =>
  useInfiniteQuery({
    queryKey: profileKeys.diary(username, tag),
    queryFn: ({ signal, pageParam }) =>
      getUserDiary(username, PROFILE_LIST_PAGE_SIZE, pageParam, { signal, tag }),
    initialPageParam: 0,
    getNextPageParam: getNextProfileListPageParam,
    enabled: username.trim().length > 0,
  });

export const useUserReviews = (username: string) =>
  useInfiniteQuery({
    queryKey: profileKeys.reviews(username),
    queryFn: ({ signal, pageParam }) =>
      getUserReviews(username, PROFILE_LIST_PAGE_SIZE, pageParam, { signal }),
    initialPageParam: 0,
    getNextPageParam: getNextProfileListPageParam,
    enabled: username.trim().length > 0,
  });

export const useUserTopPicks = (username: string) =>
  useQuery({
    queryKey: profileKeys.topPicks(username),
    queryFn: ({ signal }) => getUserTopPicks(username, { signal }),
    staleTime: 10 * 60_000,
    enabled: username.trim().length > 0,
  });

export const useUserRecentActivity = (username: string, limit = PROFILE_RECENT_ACTIVITY_LIMIT) =>
  useQuery({
    queryKey: profileKeys.recentActivity(username, limit),
    queryFn: ({ signal }) => getUserRecentActivity(username, limit, { signal }),
    enabled: username.trim().length > 0,
  });

export const useUserLikedReviews = (username: string) =>
  useInfiniteQuery({
    queryKey: profileKeys.likedReviews(username),
    queryFn: ({ signal, pageParam }) =>
      getUserLikedReviews(username, PROFILE_LIST_PAGE_SIZE, pageParam, { signal }),
    initialPageParam: 0,
    getNextPageParam: getNextProfileListPageParam,
    enabled: username.trim().length > 0,
  });

export const useUserLikedLists = (username: string) =>
  useInfiniteQuery({
    queryKey: profileKeys.likedLists(username),
    queryFn: ({ signal, pageParam }) =>
      getUserLikedLists(username, PROFILE_LIST_PAGE_SIZE, pageParam, { signal }),
    initialPageParam: 0,
    getNextPageParam: getNextProfileListPageParam,
    enabled: username.trim().length > 0,
  });

export const useUpdateMyProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProfileInput) => updateMyProfile(payload),
    onSuccess: () => {
      void invalidateCurrentUserProfile(queryClient).catch(() => undefined);
    },
  });
};
