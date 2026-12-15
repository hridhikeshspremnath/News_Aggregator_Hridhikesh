from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from ..db import db
from ..deps import current_user

router = APIRouter(prefix="/api/user", tags=["user"])


class Profile(BaseModel):
    name: str = Field(min_length=1, max_length=30)


@router.get("/me")
async def me(user: str = Depends(current_user)):
    u = await db.users.find_one({"_id": user}) or {}
    return {
        "id": user,
        "name": u.get("name") or "Guest",
        "locality": u.get("locality"),
        "points": u.get("points", 0),
        "streak": u.get("streak", 0),
        "level": u.get("points", 0) // 50 + 1,
        "saved_count": await db.bookmarks.count_documents({"user_id": user}),
        "history_count": await db.history.count_documents({"user_id": user}),
    }


@router.put("/me")
async def rename(body: Profile, user: str = Depends(current_user)):
    await db.users.update_one({"_id": user}, {"$set": {"name": body.name.strip()}})
    return {"name": body.name.strip()}
