import azure.functions as func
import logging
import json
import os
from openai import AzureOpenAI

app = func.FunctionApp()

client = AzureOpenAI(
    api_key=os.getenv("OPENAI_API_KEY"),
    api_version="2024-02-01",
    azure_endpoint=os.getenv("OPENAI_ENDPOINT")
)

@app.route(route="generateTests", methods=["POST"], auth_level=func.AuthLevel.ANONYMOUS)
def generateTests(req: func.HttpRequest) -> func.HttpResponse:

    logging.info("Generating QA test scenarios")

    try:
        body = req.get_json()

        title = body.get("title")
        description = body.get("description")
        acceptance = body.get("acceptance")

        prompt = f"""
        Act as an AI QA assistant.

        Analyze the following PBI and generate only:

        1. Functional test scenarios
        2. Edge cases
        3. Negative test cases


        Title:
        {title}

        Description:
        {description}

        Acceptance Criteria:
        {acceptance}
        """

        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "You are an expert QA engineer"},
                {"role": "user", "content": prompt}
            ]
        )

        tests = response.choices[0].message.content

        return func.HttpResponse(
            json.dumps({"tests": tests}),
            mimetype="application/json"
        )

    except Exception as e:
        return func.HttpResponse(str(e), status_code=500)