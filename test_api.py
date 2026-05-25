import requests

url = "http://localhost:8000/api/profile" # Assuming it runs on 8000
data = {
    "name": "測試員",
    "account": "test",
    "password": "password",
    "gender": "男",
    "height": 180.0,
    "weight": 75.0
}

try:
    response = requests.put(url, json=data)
    print(f"Status Code: {response.status_code}")
    print(f"Response Body: {response.json()}")
except Exception as e:
    print(f"Error: {e}")
