# app/lambda_function.py

import json
import os
import boto3
import uuid
from datetime import datetime
from boto3.dynamodb.conditions import Key

# Helper for getting environment variables
def get_env_var(name):
    value = os.environ.get(name)
    if not value:
        raise RuntimeError(f"{name} environment variable is not set")
    return value

# --- Environment Variables ---
STUDENTS_TABLE = get_env_var("STUDENTS_TABLE")
QUIZ_TABLE = get_env_var("QUIZ_TABLE")
ALLOWED_ORIGIN = os.environ.get("ALLOWED_ORIGIN", "*")

# --- DynamoDB Setup ---
dynamodb = boto3.resource("dynamodb")
students_table = dynamodb.Table(STUDENTS_TABLE)
quiz_table = dynamodb.Table(QUIZ_TABLE)

# --- HTTP Response Helper ---
def response(status, body):
    return {
        "statusCode": status,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
            "Access-Control-Allow-Credentials": True,
            "Access-Control-Allow-Headers": "*",
            "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS"
        },
        "body": json.dumps(body)
    }

# --- Lambda Handler ---
def lambda_handler(event, context):
    print("Incoming Event:", event)

    http_method = event.get("httpMethod")
    path = event.get("path", "")

    # Handle preflight CORS
    if http_method == "OPTIONS":
        return response(200, {"message": "CORS OK"})

    try:
        if path.endswith("/students"):
            if http_method == "GET":
                return get_students()
            if http_method == "POST":
                return create_student(event)

        if path.endswith("/student-info") and http_method == "POST":
            return update_student_info(event)

        if path.endswith("/login") and http_method == "POST":
            return login_student(event)

        if path.endswith("/quiz"):
            if http_method == "POST":
                return submit_quiz(event)
            if http_method == "GET":
                return get_quiz(event)

        return response(404, {"error": "Route not found"})

    except Exception as e:
        print("ERROR:", str(e))
        return response(500, {"error": str(e)})

# --- STUDENTS CRUD ---
def get_students():
    result = students_table.scan()
    return response(200, result.get("Items", []))

def create_student(event):
    body = json.loads(event.get("body", "{}"))
    student_id = str(uuid.uuid4())

    if not body.get("name") or not body.get("email") or not body.get("password"):
        return response(400, {"error": "Name, email, and password are required"})

    item = {
        "id": student_id,
        "name": body["name"],
        "email": body["email"],
        "password": body["password"],
        "created_at": datetime.utcnow().isoformat(),
    }

    students_table.put_item(Item=item)
    return response(201, {"id": student_id, "name": item["name"], "email": item["email"]})

def update_student_info(event):
    body = json.loads(event.get("body", "{}"))
    student_id = body.get("student_id")

    if not student_id:
        return response(400, {"error": "student_id required"})

    update_expression = "SET "
    exp_attr_names = {}
    exp_attr_values = {}
    first = True

    for key in ["gender", "dob", "institute", "study_field", "grad_date", "gpa"]:
        if body.get(key) is not None:
            if not first:
                update_expression += ", "
            update_expression += f"#{key} = :{key}"
            exp_attr_names[f"#{key}"] = key
            exp_attr_values[f":{key}"] = body[key]
            first = False

    if not exp_attr_values:
        return response(400, {"error": "No fields to update"})

    students_table.update_item(
        Key={"id": student_id},
        UpdateExpression=update_expression,
        ExpressionAttributeNames=exp_attr_names,
        ExpressionAttributeValues=exp_attr_values,
    )
    return response(200, {"message": "Student info updated"})

# --- LOGIN ---
def login_student(event):
    body = json.loads(event.get("body", "{}"))
    email = body.get("email")
    password = body.get("password")

    if not email or not password:
        return response(400, {"error": "Email and password required"})

    result = students_table.query(
        IndexName="email-index",
        KeyConditionExpression=Key("email").eq(email)
    )

    items = result.get("Items", [])
    if not items:
        return response(404, {"error": "User not found"})

    student = items[0]
    if student.get("password") != password:
        return response(401, {"error": "Invalid password"})

    student_info = {k: v for k, v in student.items() if k != "password"}

    return response(200, {
        "message": "Login successful",
        "student": student_info
    })

# --- QUIZ ---
def submit_quiz(event):
    body = json.loads(event.get("body", "{}"))
    student_id = body.get("student_id")
    quiz_id = body.get("quiz_id")
    answers = body.get("answers")

    if not student_id or quiz_id is None or not answers:
        return response(400, {"error": "student_id, quiz_id, and answers required"})

    quiz_item = {
        "student_id": student_id,
        "quiz_id": int(quiz_id),
        "submitted_at": datetime.utcnow().isoformat(),
        "answers": answers,
    }

    quiz_table.put_item(Item=quiz_item)
    return response(200, {"message": "Quiz saved", "quiz_id": quiz_id})

def get_quiz(event):
    params = event.get("queryStringParameters") or {}
    student_id = params.get("student_id")

    if not student_id:
        return response(400, {"error": "student_id required"})

    # Query all quizzes completed by the student
    result = quiz_table.query(
        IndexName="student_id-index",
        KeyConditionExpression=Key("student_id").eq(student_id)
    )

    items = result.get("Items", [])
    completed = sorted([int(i["quiz_id"]) for i in items])

    return response(200, {"completed_quizzes": completed})
