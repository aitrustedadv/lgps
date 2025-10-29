# upload_quiz_data.py
import json
import os
import boto3
from uuid import uuid4


"""# --- DynamoDB config ---
QUIZ_TABLE = os.environ.get("QUIZ_TABLE")
if not QUIZ_TABLE:
    raise RuntimeError("QUIZ_TABLE environment variable is not set")

dynamodb = boto3.resource('dynamodb', region_name='ap-southeast-2')
table = dynamodb.Table(QUIZ_TABLE)"""


dynamodb = boto3.resource('dynamodb', region_name="ap-southeast-2")
QUIZ_TABLE = "StudentsAPI-QuizTable-1M3SPCX008G3I"  # ✅ Use real deployed name
table = dynamodb.Table(QUIZ_TABLE)


# --- Path to quiz JSON files ---
DATA_PATH = os.path.expanduser("~/projects/GPS/aws/0004/frontend/src/data")
SECTORS = ["sector1.json", "sector2.json", "sector3.json", "sector4.json", "sector5.json"]

def load_and_upload():
    for sector_file in SECTORS:
        sector_path = os.path.join(DATA_PATH, sector_file)
        if not os.path.exists(sector_path):
            print(f"File not found: {sector_path}")
            continue

        with open(sector_path, "r") as f:
            data = json.load(f)

        # Determine if this is a normal sector or the slider_total_100 type (sector 5)
        questions = data.get("questions")
        if not questions:
            # Handle single-question format (like sector 5)
            questions = [data]

        uploaded_count = 0
        for q in questions:
            item = {
                "id": str(uuid4()),
                "sector_number": int(sector_file.replace("sector","").replace(".json","")),
                "question": q.get("question") or q.get("title"),  # title for slider question
                "choices": q.get("choices"),
                "correct_answer": q.get("answer")  # may be None for slider question
            }
            try:
                table.put_item(Item=item)
                uploaded_count += 1
            except Exception as e:
                print(f"Failed to insert question: {item}, error: {e}")

        print(f"Uploaded {uploaded_count} questions from {sector_file}")

if __name__ == "__main__":
    load_and_upload()
