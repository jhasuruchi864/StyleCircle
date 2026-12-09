from fastapi.testclient import TestClient


def _register(client: TestClient, email: str, username: str) -> tuple[dict[str, str], str]:
    res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Creator One",
            "username": username,
            "email": email,
            "password": "Password1",
            "accepted_terms": True,
        },
    )
    assert res.status_code == 201, res.text
    data = res.json()
    return {"Authorization": f"Bearer {data['access_token']}"}, data["user"]["id"]


def test_social_posts_likes_comments_and_follows(client: TestClient) -> None:
    h1, u1 = _register(client, "c1@stylecircle.com", "creator.one")
    h2, u2 = _register(client, "c2@stylecircle.com", "creator.two")

    post_res = client.post(
        "/api/v1/posts",
        headers=h1,
        json={
            "caption": "Ivory linen blazer look",
            "hashtags": ["#IvoryTailoring", "#OOTD"],
            "category": "Minimal",
            "occasion": "Workwear",
        },
    )
    assert post_res.status_code == 201, post_res.text
    post_id = post_res.json()["id"]

    feed_res = client.get("/api/v1/feed", headers=h2)
    assert feed_res.status_code == 200
    assert len(feed_res.json()) == 1

    like_res = client.post(f"/api/v1/posts/{post_id}/like", headers=h2)
    assert like_res.status_code == 200
    assert like_res.json()["like_count"] == 1

    comment_res = client.post(
        f"/api/v1/posts/{post_id}/comments",
        headers=h2,
        json={"body": "Love this silhouette!"},
    )
    assert comment_res.status_code == 201

    save_res = client.post(f"/api/v1/posts/{post_id}/save", headers=h2)
    assert save_res.status_code == 200
    assert save_res.json()["saved"] is True

    follow_res = client.post(f"/api/v1/users/{u1}/follow", headers=h2)
    assert follow_res.status_code == 200
    assert follow_res.json()["following"] is True


def test_communities_and_messaging(client: TestClient) -> None:
    h1, _ = _register(client, "m1@stylecircle.com", "member.one")
    h2, u2 = _register(client, "m2@stylecircle.com", "member.two")

    comm_res = client.post(
        "/api/v1/communities",
        headers=h1,
        json={
            "name": "Capsule Closet",
            "description": "Minimalist wardrobe formulas.",
            "category": "Minimal",
        },
    )
    assert comm_res.status_code == 201
    comm_id = comm_res.json()["id"]

    join_res = client.post(f"/api/v1/communities/{comm_id}/join", headers=h2)
    assert join_res.status_code == 200
    assert join_res.json()["is_joined"] is True

    disc_res = client.post(
        f"/api/v1/communities/{comm_id}/discussions",
        headers=h2,
        json={"title": "Best white shirts?", "body": "Looking for crisp linen."},
    )
    assert disc_res.status_code == 201

    conv_res = client.post(
        "/api/v1/conversations",
        headers=h1,
        json={"recipient_user_id": u2},
    )
    assert conv_res.status_code == 201
    conv_id = conv_res.json()["id"]

    msg_res = client.post(
        f"/api/v1/conversations/{conv_id}/messages",
        headers=h1,
        json={"body": "Hey! Welcome to Capsule Closet."},
    )
    assert msg_res.status_code == 201

    list_msgs = client.get(f"/api/v1/conversations/{conv_id}/messages", headers=h2)
    assert list_msgs.status_code == 200
    assert len(list_msgs.json()) == 1
