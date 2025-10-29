# app/recommendation.py
import os
import json
import uuid
import datetime
import boto3
from boto3.dynamodb.conditions import Key

def get_env_var(name):
    val = os.environ.get(name)
    if not val:
        raise RuntimeError(f"{name} environment variable is not set")
    return val

STUDENTS_TABLE = get_env_var("STUDENTS_TABLE")
QUIZ_TABLE = get_env_var("QUIZ_TABLE")
RECOMM_TABLE = get_env_var("RECOMM_TABLE")
CAREERS_TABLE = get_env_var("CAREERS_TABLE")

dynamodb = boto3.resource("dynamodb")
students_table = dynamodb.Table(STUDENTS_TABLE)
quiz_table = dynamodb.Table(QUIZ_TABLE)
recomm_table = dynamodb.Table(RECOMM_TABLE)
careers_table = dynamodb.Table(CAREERS_TABLE)

def response(status_code, body):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": os.environ.get("ALLOWED_ORIGIN","*"),
            "Access-Control-Allow-Credentials": "true"
        },
        "body": json.dumps(body)
    }

def lambda_handler(event, context):
    student_id = event.get("pathParameters", {}).get("student_id")
    if not student_id:
        return response(400, {"detail":"Missing student_id in path"})

    res = recomm_table.query(IndexName="student_id-index", KeyConditionExpression=Key("student_id").eq(student_id), Limit=10)
    items = res.get("Items", [])
    if items:
        items.sort(key=lambda x:x.get("created_at",""), reverse=True)
        return response(200, {"recommendations": items[0].get("top_careers")})

    # fallback from quiz
    res = quiz_table.query(IndexName="student_id-index", KeyConditionExpression=Key("student_id").eq(student_id))
    quiz_items = res.get("Items", [])
    counts = {}
    for qi in quiz_items:
        ans = qi.get("answers", {})
        for k,v in (ans.items() if isinstance(ans, dict) else []):
            counts[str(v)] = counts.get(str(v),0)+1

    if counts.get("A",0) >= counts.get("B",0) and counts.get("A",0) >= counts.get("C",0):
        careers = ["Hands-On Career","Trades","Engineering"]
    elif counts.get("B",0) >= counts.get("A",0):
        careers = ["Analytical Career","Software","Data"]
    else:
        careers = ["Creative Career","Design","Arts"]

    item = {
        "id": str(uuid.uuid4()),
        "student_id": student_id,
        "top_careers": careers[:3],
        "model_version": "rule-v1",
        "created_at": datetime.datetime.utcnow().isoformat()+"Z"
    }
    try:
        recomm_table.put_item(Item=item)
    except Exception:
        pass

    return response(200, {"recommendations": careers[:3]})
