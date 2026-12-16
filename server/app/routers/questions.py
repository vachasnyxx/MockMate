from fastapi import APIRouter, Depends

from .. import seed_data, security

router = APIRouter(prefix="/questions", tags=["questions"])


@router.get("")
def list_questions(_: object = Depends(security.get_current_user)):
    questions = seed_data.get_questions()
    order = seed_data.CATEGORY_ORDER
    categories = sorted({q["category"] for q in questions}, key=lambda c: order.index(c) if c in order else 99)
    companies = sorted({q["company"] for q in questions if q["company"]})
    return {
        "categories": categories,
        "companies": companies,
        "difficulties": ["Easy", "Medium", "Hard"],
        "questions": questions,
    }
