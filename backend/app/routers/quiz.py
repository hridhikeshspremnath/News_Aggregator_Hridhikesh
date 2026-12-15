from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from ..deps import current_user
from ..services import quiz

router = APIRouter(prefix="/api/quiz", tags=["quiz"])


class Answer(BaseModel):
    question_id: str
    choice: str


class Submission(BaseModel):
    answers: list[Answer]


@router.get("/daily")
async def daily():
    doc = await quiz.get_daily()
    return {"date": doc["_id"], "questions": [
        {"id": q["id"], "question": q["question"], "options": q["options"]} for q in doc["questions"]]}


@router.post("/submit")
async def submit(body: Submission, user: str = Depends(current_user)):
    res = await quiz.submit(user, [a.model_dump() for a in body.answers])
    if res is None:
        raise HTTPException(409, "You already played today's puzzle. Come back tomorrow!")
    return res


@router.get("/stats")
async def stats(user: str = Depends(current_user)):
    return await quiz.stats(user)
