import { describe, expect, it } from "bun:test";
import { buildPushPayload } from "../../../src/modules/push/helpers/push-payload.helper";

describe("buildPushPayload for list invites", () => {
  it("links an invite to the inviter's list", () => {
    const payload = buildPushPayload(
      { type: "list_invite", entityId: "list-1" },
      { actorUsername: "owner", recipientUsername: "friend" },
    );
    expect(payload.body).toBe("@owner invited you to edit a list");
    expect(payload.url).toBe("/profile/owner/lists/list-1");
  });

  it("links an acceptance to the recipient's own list", () => {
    const payload = buildPushPayload(
      { type: "list_invite_accepted", entityId: "list-1" },
      { actorUsername: "friend", recipientUsername: "owner" },
    );
    expect(payload.body).toBe("@friend joined your list");
    expect(payload.url).toBe("/profile/owner/lists/list-1");
  });
});

describe("buildPushPayload locale copy", () => {
  const names = { actorUsername: "owner", recipientUsername: "friend" };

  it.each([
    ["follow", "seni takip etmeye başladı"],
    ["like_review", "incelemeni beğendi"],
    ["like_post", "gönderini beğendi"],
    ["like_activity", "etkinliğini beğendi"],
    ["comment_review", "incelemene yorum yaptı"],
    ["comment_post", "gönderine yorum yaptı"],
    ["list_invite", "seni bir listeyi düzenlemeye davet etti"],
    ["list_invite_accepted", "listene katıldı"],
  ] as const)("localizes %s for Turkish recipients", (type, action) => {
    const payload = buildPushPayload({ type, entityId: "e1" }, names, "tr");
    expect(payload.title).toBe("Interis");
    expect(payload.body).toBe(`@owner ${action}`);
  });

  it("keeps the default English copy and falls back for a missing actor", () => {
    expect(
      buildPushPayload({ type: "follow", entityId: "e1" }, names).body,
    ).toBe("@owner started following you");
    expect(
      buildPushPayload(
        { type: "follow", entityId: "e1" },
        { actorUsername: null, recipientUsername: "friend" },
        "tr",
      ).body,
    ).toBe("Birisi seni takip etmeye başladı");
    expect(
      buildPushPayload(
        { type: "follow", entityId: "e1" },
        { actorUsername: null, recipientUsername: "friend" },
      ).body,
    ).toBe("Someone started following you");
  });

  it("localizes moderation notices without carrying the removal reason", () => {
    const metadata = JSON.stringify({ targetType: "review", reason: "private reason", excerpt: "secret" });
    expect(
      buildPushPayload({ type: "content_removed", entityId: "e1", metadata }, names, "tr"),
    ).toEqual({
      title: "Interis",
      body: "Bir moderatör incelemeni kaldırdı",
      url: "/",
      tag: "content_removed:e1",
    });
    expect(
      buildPushPayload({ type: "content_removed", entityId: "e1", metadata: "{}" }, names).body,
    ).toBe("A moderator removed your post");
    expect(
      buildPushPayload({ type: "content_removed", entityId: "e1", metadata: "{}" }, names, "tr").body,
    ).toBe("Bir moderatör gönderini kaldırdı");
  });
});
