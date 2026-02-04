#!/usr/bin/env python3

"""
Quick test for specific failing scenarios
"""

import requests
import json

BACKEND_URL = "https://inventory-app-ios.preview.emergentagent.com/api"

def test_error_scenarios():
    print("Testing error scenarios...")
    
    # Test invalid login
    print("1. Testing invalid login...")
    response = requests.post(f"{BACKEND_URL}/auth/login", 
                           json={"email": "invalid@test.com", "password": "wrong"})
    print(f"   Status: {response.status_code}, Response: {response.text[:100]}")
    
    # Test protected endpoint without auth
    print("2. Testing protected endpoint without auth...")
    response = requests.get(f"{BACKEND_URL}/auth/me")
    print(f"   Status: {response.status_code}, Response: {response.text[:100]}")
    
    # Test non-existent product
    print("3. Testing non-existent product...")
    # First get valid token
    login_response = requests.post(f"{BACKEND_URL}/auth/login", 
                                 json={"email": "contato@decoracaofestas.com", "password": "rjkania1543"})
    if login_response.status_code == 200:
        token = login_response.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        response = requests.get(f"{BACKEND_URL}/products/non-existent-id", headers=headers)
        print(f"   Status: {response.status_code}, Response: {response.text[:100]}")
    else:
        print("   Could not get auth token")

if __name__ == "__main__":
    test_error_scenarios()