from fastapi.testclient import TestClient


def _auth_headers(client: TestClient, email: str, username: str) -> dict[str, str]:
    res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Style Creator",
            "username": username,
            "email": email,
            "password": "Password1",
            "accepted_terms": True,
        },
    )
    assert res.status_code == 201, res.text
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def test_wardrobe_crud_and_ownership(client: TestClient) -> None:
    owner_headers = _auth_headers(client, "owner@stylecircle.com", "owner.style")
    other_headers = _auth_headers(client, "other@stylecircle.com", "other.style")

    # Create item
    create_res = client.post(
        "/api/v1/wardrobe",
        headers=owner_headers,
        json={
            "name": "White Linen Shirt",
            "category": "Shirts",
            "primary_color": "White",
            "pattern": "Solid",
            "season": "Summer",
            "occasion": "Casual",
            "original_image_url": "https://res.cloudinary.com/demo/image/upload/shirt.jpg",
        },
    )
    assert create_res.status_code == 201, create_res.text
    item = create_res.json()
    item_id = item["id"]
    assert item["is_private"] is True

    # Owner can list & update
    list_res = client.get("/api/v1/wardrobe", headers=owner_headers)
    assert list_res.status_code == 200
    assert len(list_res.json()) == 1

    patch_res = client.patch(
        f"/api/v1/wardrobe/{item_id}",
        headers=owner_headers,
        json={"is_favorite": True, "occasion": "Workwear"},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["is_favorite"] is True

    # Non-owner is blocked with 403
    forbidden_get = client.get(f"/api/v1/wardrobe/{item_id}", headers=other_headers)
    assert forbidden_get.status_code == 403

    forbidden_del = client.delete(f"/api/v1/wardrobe/{item_id}", headers=other_headers)
    assert forbidden_del.status_code == 403

    # Owner can delete
    del_res = client.delete(f"/api/v1/wardrobe/{item_id}", headers=owner_headers)
    assert del_res.status_code == 204


def test_mix_match_and_outfit_persistence(client: TestClient) -> None:
    headers = _auth_headers(client, "stylist@stylecircle.com", "stylist.one")

    shirt = client.post(
        "/api/v1/wardrobe",
        headers=headers,
        json={
            "name": "White Shirt",
            "category": "Shirts",
            "primary_color": "White",
            "pattern": "Solid",
            "season": "All Season",
            "occasion": "Casual",
            "original_image_url": "https://res.cloudinary.com/demo/image/upload/white_shirt.jpg",
        },
    ).json()

    jeans = client.post(
        "/api/v1/wardrobe",
        headers=headers,
        json={
            "name": "Blue Jeans",
            "category": "Jeans",
            "primary_color": "Denim Blue",
            "pattern": "Denim",
            "season": "All Season",
            "occasion": "Casual",
            "original_image_url": "https://res.cloudinary.com/demo/image/upload/blue_jeans.jpg",
        },
    ).json()

    shoes = client.post(
        "/api/v1/wardrobe",
        headers=headers,
        json={
            "name": "White Sneakers",
            "category": "Shoes",
            "primary_color": "White",
            "pattern": "Solid",
            "season": "All Season",
            "occasion": "Casual",
            "original_image_url": "https://res.cloudinary.com/demo/image/upload/sneakers.jpg",
        },
    ).json()

    # Generate Mix & Match recommendations from real uploaded items
    mm_res = client.post(
        "/api/v1/ai/mix-match",
        headers=headers,
        json={
            "starting_item_id": shirt["id"],
            "occasion": "Casual",
            "season": "All Season",
            "style": "Minimalist",
            "color_preference": "White",
        },
    )
    assert mm_res.status_code == 200, mm_res.text
    combos = mm_res.json()
    assert len(combos) >= 1
    assert combos[0]["is_best_match"] is True
    returned_urls = {entry["item"]["original_image_url"] for entry in combos[0]["items"]}
    assert shirt["original_image_url"] in returned_urls
    assert jeans["original_image_url"] in returned_urls
    assert shoes["original_image_url"] in returned_urls

    # Save outfit and verify persistence
    save_res = client.post(
        "/api/v1/outfits",
        headers=headers,
        json={
            "title": combos[0]["title"],
            "occasion": combos[0]["occasion"],
            "season": combos[0]["season"],
            "style": combos[0]["style"],
            "compatibility_score": combos[0]["compatibility_score"],
            "compatibility_explanation": combos[0]["compatibility_explanation"],
            "items": [
                {"slot": entry["slot"], "wardrobe_item_id": entry["item"]["id"]}
                for entry in combos[0]["items"]
            ],
        },
    )
    assert save_res.status_code == 201, save_res.text
    saved_id = save_res.json()["id"]

    list_outfits = client.get("/api/v1/outfits", headers=headers)
    assert list_outfits.status_code == 200
    assert len(list_outfits.json()) == 1
    assert list_outfits.json()[0]["id"] == saved_id
