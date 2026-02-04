#!/usr/bin/env python3

"""
EstoqueNow Backend API Testing Suite
Tests all backend endpoints for authentication, dashboard, products, clients, and orders
"""

import os
import sys
import requests
import json
from datetime import datetime, timedelta
from typing import Dict, Any, Optional

# Configuration
BACKEND_URL = "https://inventory-app-ios.preview.emergentagent.com/api"
TEST_USER = {
    "email": "contato@decoracaofestas.com",
    "password": "rjkania1543"
}

class EstoqueNowTester:
    def __init__(self):
        self.backend_url = BACKEND_URL
        self.token = None
        self.headers = {}
        self.test_results = {}
        
    def log(self, message: str, level: str = "INFO"):
        """Log test messages with timestamp"""
        timestamp = datetime.now().strftime("%H:%M:%S")
        print(f"[{timestamp}] {level}: {message}")
        
    def make_request(self, method: str, endpoint: str, data: Optional[Dict] = None, 
                    headers: Optional[Dict] = None) -> tuple:
        """Make HTTP request and return response and success status"""
        url = f"{self.backend_url}{endpoint}"
        request_headers = self.headers.copy()
        if headers:
            request_headers.update(headers)
            
        try:
            if method.upper() == "GET":
                response = requests.get(url, headers=request_headers, timeout=30)
            elif method.upper() == "POST":
                response = requests.post(url, json=data, headers=request_headers, timeout=30)
            elif method.upper() == "PUT":
                response = requests.put(url, json=data, headers=request_headers, timeout=30)
            elif method.upper() == "DELETE":
                response = requests.delete(url, headers=request_headers, timeout=30)
            else:
                return None, f"Unsupported method: {method}"
                
            return response, None
        except requests.exceptions.RequestException as e:
            return None, f"Request failed: {str(e)}"
    
    def test_authentication(self) -> bool:
        """Test authentication endpoints"""
        self.log("=== TESTING AUTHENTICATION ===")
        
        # Test 1: POST /auth/login with correct credentials
        self.log("Testing login with correct credentials...")
        login_data = TEST_USER
        response, error = self.make_request("POST", "/auth/login", login_data)
        
        if error:
            self.log(f"❌ Login failed: {error}", "ERROR")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "access_token" in data and "user" in data:
                self.token = data["access_token"]
                self.headers = {"Authorization": f"Bearer {self.token}"}
                self.log(f"✅ Login successful. User: {data['user']['name']}")
                self.log(f"✅ Token received: {self.token[:20]}...")
            else:
                self.log("❌ Login response missing required fields", "ERROR")
                return False
        else:
            self.log(f"❌ Login failed. Status: {response.status_code}, Response: {response.text}", "ERROR")
            return False
            
        # Test 2: POST /auth/qr-login (simulate QR login)
        self.log("Testing QR login...")
        response, error = self.make_request("POST", "/auth/qr-login")
        
        if error:
            self.log(f"❌ QR login failed: {error}", "ERROR")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "access_token" in data and "user" in data:
                self.log("✅ QR login successful")
            else:
                self.log("❌ QR login response missing required fields", "ERROR")
                return False
        else:
            self.log(f"❌ QR login failed. Status: {response.status_code}, Response: {response.text}", "ERROR")
            return False
            
        # Test 3: GET /auth/me (get current user info)
        self.log("Testing get current user info...")
        response, error = self.make_request("GET", "/auth/me")
        
        if error:
            self.log(f"❌ Get user info failed: {error}", "ERROR")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "id" in data and "name" in data and "email" in data:
                self.log(f"✅ User info retrieved. Name: {data['name']}, Email: {data['email']}")
            else:
                self.log("❌ User info response missing required fields", "ERROR")
                return False
        else:
            self.log(f"❌ Get user info failed. Status: {response.status_code}, Response: {response.text}", "ERROR")
            return False
            
        # Test 4: Test protected endpoint without token
        self.log("Testing protected endpoint without authentication...")
        temp_headers = {}
        response, error = self.make_request("GET", "/auth/me", headers={"Authorization": ""})
        
        if response and response.status_code == 401:
            self.log("✅ Protected endpoint correctly requires authentication")
        else:
            self.log("❌ Protected endpoint should require authentication", "WARNING")
            
        return True
    
    def test_dashboard(self) -> bool:
        """Test dashboard endpoints"""
        self.log("\n=== TESTING DASHBOARD ===")
        
        # Test 1: GET /dashboard/stats
        self.log("Testing dashboard statistics...")
        response, error = self.make_request("GET", "/dashboard/stats")
        
        if error:
            self.log(f"❌ Dashboard stats failed: {error}", "ERROR")
            return False
            
        if response.status_code == 200:
            data = response.json()
            required_fields = ["total_products", "available_products", "total_clients", 
                             "active_orders", "today_deliveries", "today_returns", 
                             "monthly_revenue", "pending_payments"]
            
            missing_fields = [field for field in required_fields if field not in data]
            if not missing_fields:
                self.log(f"✅ Dashboard stats retrieved. Products: {data['total_products']}, Clients: {data['total_clients']}")
                self.log(f"   Active orders: {data['active_orders']}, Revenue: R$ {data['monthly_revenue']}")
            else:
                self.log(f"❌ Dashboard stats missing fields: {missing_fields}", "ERROR")
                return False
        else:
            self.log(f"❌ Dashboard stats failed. Status: {response.status_code}, Response: {response.text}", "ERROR")
            return False
            
        # Test 2: GET /dashboard/recent-orders
        self.log("Testing recent orders...")
        response, error = self.make_request("GET", "/dashboard/recent-orders")
        
        if error:
            self.log(f"❌ Recent orders failed: {error}", "ERROR")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log(f"✅ Recent orders retrieved. Count: {len(data)}")
                if data:
                    order = data[0]
                    self.log(f"   Latest order: {order.get('order_id', 'N/A')} - {order.get('client_name', 'N/A')}")
            else:
                self.log("❌ Recent orders should return a list", "ERROR")
                return False
        else:
            self.log(f"❌ Recent orders failed. Status: {response.status_code}, Response: {response.text}", "ERROR")
            return False
            
        # Test 3: GET /dashboard/events
        self.log("Testing dashboard events...")
        response, error = self.make_request("GET", "/dashboard/events")
        
        if error:
            self.log(f"❌ Dashboard events failed: {error}", "ERROR")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log(f"✅ Dashboard events retrieved. Count: {len(data)}")
                if data:
                    event = data[0]
                    self.log(f"   Next event: {event.get('title', 'N/A')} on {event.get('date', 'N/A')}")
            else:
                self.log("❌ Dashboard events should return a list", "ERROR")
                return False
        else:
            self.log(f"❌ Dashboard events failed. Status: {response.status_code}, Response: {response.text}", "ERROR")
            return False
            
        return True
    
    def test_products(self) -> bool:
        """Test products endpoints"""
        self.log("\n=== TESTING PRODUCTS ===")
        
        # Test 1: GET /products (list products)
        self.log("Testing list products...")
        response, error = self.make_request("GET", "/products")
        
        if error:
            self.log(f"❌ List products failed: {error}", "ERROR")
            return False
            
        products = []
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                products = data
                self.log(f"✅ Products retrieved. Count: {len(products)}")
                if products:
                    product = products[0]
                    self.log(f"   Sample product: {product.get('name', 'N/A')} - R$ {product.get('price', 0)}")
            else:
                self.log("❌ Products should return a list", "ERROR")
                return False
        else:
            self.log(f"❌ List products failed. Status: {response.status_code}, Response: {response.text}", "ERROR")
            return False
            
        # Test 2: POST /products (create product)
        self.log("Testing create product...")
        new_product = {
            "name": "Mesa de Centro Teste",
            "category": "Mobiliário",
            "description": "Mesa de centro para testes automatizados",
            "quantity": 10,
            "price": 75.50,
            "image": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop",
            "dimensions": "1.2m x 0.6m x 0.4m"
        }
        
        response, error = self.make_request("POST", "/products", new_product)
        
        if error:
            self.log(f"❌ Create product failed: {error}", "ERROR")
            return False
            
        if response.status_code == 200:
            data = response.json()
            required_fields = ["id", "name", "category", "quantity", "price", "available", "qr_code"]
            missing_fields = [field for field in required_fields if field not in data]
            
            if not missing_fields:
                self.log(f"✅ Product created. ID: {data['id']}, QR: {data['qr_code']}")
                self.log(f"   Available quantity: {data['available']} (should equal total: {data['quantity']})")
                
                # Test 3: GET specific product
                self.log(f"Testing get specific product (ID: {data['id']})...")
                response, error = self.make_request("GET", f"/products/{data['id']}")
                
                if error:
                    self.log(f"❌ Get product failed: {error}", "ERROR")
                    return False
                    
                if response.status_code == 200:
                    product_data = response.json()
                    if product_data["id"] == data["id"]:
                        self.log("✅ Specific product retrieved successfully")
                    else:
                        self.log("❌ Retrieved product ID doesn't match", "ERROR")
                        return False
                else:
                    self.log(f"❌ Get product failed. Status: {response.status_code}", "ERROR")
                    return False
            else:
                self.log(f"❌ Created product missing fields: {missing_fields}", "ERROR")
                return False
        else:
            self.log(f"❌ Create product failed. Status: {response.status_code}, Response: {response.text}", "ERROR")
            return False
            
        return True
    
    def test_clients(self) -> bool:
        """Test clients endpoints"""
        self.log("\n=== TESTING CLIENTS ===")
        
        # Test 1: GET /clients (list clients)
        self.log("Testing list clients...")
        response, error = self.make_request("GET", "/clients")
        
        if error:
            self.log(f"❌ List clients failed: {error}", "ERROR")
            return False
            
        clients = []
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                clients = data
                self.log(f"✅ Clients retrieved. Count: {len(clients)}")
                if clients:
                    client = clients[0]
                    self.log(f"   Sample client: {client.get('name', 'N/A')} - {client.get('email', 'N/A')}")
            else:
                self.log("❌ Clients should return a list", "ERROR")
                return False
        else:
            self.log(f"❌ List clients failed. Status: {response.status_code}, Response: {response.text}", "ERROR")
            return False
            
        # Test 2: POST /clients (create client)
        self.log("Testing create client...")
        new_client = {
            "name": "Ana Silva Teste",
            "email": "ana.teste@email.com",
            "phone": "(11) 99999-9999",
            "address": "Rua dos Testes, 456 - São Paulo/SP",
            "notes": "Cliente criado via teste automatizado"
        }
        
        response, error = self.make_request("POST", "/clients", new_client)
        
        if error:
            self.log(f"❌ Create client failed: {error}", "ERROR")
            return False
            
        if response.status_code == 200:
            data = response.json()
            required_fields = ["id", "name", "email", "phone", "address", "total_orders", "status"]
            missing_fields = [field for field in required_fields if field not in data]
            
            if not missing_fields:
                self.log(f"✅ Client created. ID: {data['id']}, Status: {data['status']}")
                self.log(f"   Total orders: {data['total_orders']} (should be 0 for new client)")
                
                # Test 3: GET specific client
                self.log(f"Testing get specific client (ID: {data['id']})...")
                response, error = self.make_request("GET", f"/clients/{data['id']}")
                
                if error:
                    self.log(f"❌ Get client failed: {error}", "ERROR")
                    return False
                    
                if response.status_code == 200:
                    client_data = response.json()
                    if client_data["id"] == data["id"]:
                        self.log("✅ Specific client retrieved successfully")
                    else:
                        self.log("❌ Retrieved client ID doesn't match", "ERROR")
                        return False
                else:
                    self.log(f"❌ Get client failed. Status: {response.status_code}", "ERROR")
                    return False
            else:
                self.log(f"❌ Created client missing fields: {missing_fields}", "ERROR")
                return False
        else:
            self.log(f"❌ Create client failed. Status: {response.status_code}, Response: {response.text}", "ERROR")
            return False
            
        return True
    
    def test_orders(self) -> bool:
        """Test orders endpoints"""
        self.log("\n=== TESTING ORDERS ===")
        
        # First, get a client and product to create an order
        self.log("Getting existing clients and products for order creation...")
        
        # Get clients
        response, error = self.make_request("GET", "/clients")
        if error or response.status_code != 200:
            self.log("❌ Cannot get clients for order test", "ERROR")
            return False
        clients = response.json()
        
        # Get products
        response, error = self.make_request("GET", "/products")
        if error or response.status_code != 200:
            self.log("❌ Cannot get products for order test", "ERROR")
            return False
        products = response.json()
        
        if not clients or not products:
            self.log("❌ Need at least one client and product to test orders", "ERROR")
            return False
            
        # Test 1: GET /orders (list orders)
        self.log("Testing list orders...")
        response, error = self.make_request("GET", "/orders")
        
        if error:
            self.log(f"❌ List orders failed: {error}", "ERROR")
            return False
            
        orders = []
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                orders = data
                self.log(f"✅ Orders retrieved. Count: {len(orders)}")
                if orders:
                    order = orders[0]
                    self.log(f"   Sample order: {order.get('order_id', 'N/A')} - {order.get('client_name', 'N/A')}")
            else:
                self.log("❌ Orders should return a list", "ERROR")
                return False
        else:
            self.log(f"❌ List orders failed. Status: {response.status_code}, Response: {response.text}", "ERROR")
            return False
            
        # Test 2: POST /orders (create order)
        self.log("Testing create order...")
        
        client = clients[0]
        product = products[0]
        
        delivery_date = datetime.utcnow() + timedelta(days=3)
        return_date = delivery_date + timedelta(days=7)
        
        new_order = {
            "client_id": client["id"],
            "delivery_date": delivery_date.isoformat(),
            "return_date": return_date.isoformat(),
            "items": [
                {
                    "product_id": product["id"],
                    "name": product["name"],
                    "quantity": 2,
                    "price": product["price"]
                }
            ],
            "payment_method": "pix",
            "notes": "Pedido criado via teste automatizado"
        }
        
        response, error = self.make_request("POST", "/orders", new_order)
        
        if error:
            self.log(f"❌ Create order failed: {error}", "ERROR")
            return False
            
        if response.status_code == 200:
            data = response.json()
            required_fields = ["id", "order_id", "client_id", "client_name", "status", "total", "items"]
            missing_fields = [field for field in required_fields if field not in data]
            
            if not missing_fields:
                expected_total = sum(item["quantity"] * item["price"] for item in new_order["items"])
                self.log(f"✅ Order created. ID: {data['order_id']}, Client: {data['client_name']}")
                self.log(f"   Total: R$ {data['total']} (expected: R$ {expected_total})")
                self.log(f"   Status: {data['status']}, Items count: {len(data['items'])}")
                
                if abs(data['total'] - expected_total) < 0.01:  # Allow for floating point precision
                    self.log("✅ Order total calculated correctly")
                else:
                    self.log(f"❌ Order total mismatch. Got: {data['total']}, Expected: {expected_total}", "ERROR")
                    return False
                
                # Test 3: GET specific order
                self.log(f"Testing get specific order (ID: {data['id']})...")
                response, error = self.make_request("GET", f"/orders/{data['id']}")
                
                if error:
                    self.log(f"❌ Get order failed: {error}", "ERROR")
                    return False
                    
                if response.status_code == 200:
                    order_data = response.json()
                    if order_data["id"] == data["id"]:
                        self.log("✅ Specific order retrieved successfully")
                    else:
                        self.log("❌ Retrieved order ID doesn't match", "ERROR")
                        return False
                else:
                    self.log(f"❌ Get order failed. Status: {response.status_code}", "ERROR")
                    return False
            else:
                self.log(f"❌ Created order missing fields: {missing_fields}", "ERROR")
                return False
        else:
            self.log(f"❌ Create order failed. Status: {response.status_code}, Response: {response.text}", "ERROR")
            return False
            
        return True
    
    def test_financial_apis(self) -> bool:
        """Test financial endpoints"""
        self.log("\n=== TESTING FINANCIAL APIS ===")
        
        # Test 1: GET /financial/summary
        self.log("Testing financial summary...")
        response, error = self.make_request("GET", "/financial/summary")
        
        if error:
            self.log(f"❌ Financial summary failed: {error}", "ERROR")
            return False
            
        if response.status_code == 200:
            data = response.json()
            required_fields = ["total_revenue", "monthly_revenue", "total_orders", "avg_order_value", "monthly_orders"]
            missing_fields = [field for field in required_fields if field not in data]
            
            if not missing_fields:
                self.log(f"✅ Financial summary retrieved. Total revenue: R$ {data['total_revenue']}")
                self.log(f"   Monthly revenue: R$ {data['monthly_revenue']}, Orders: {data['total_orders']}")
            else:
                self.log(f"❌ Financial summary missing fields: {missing_fields}", "ERROR")
                return False
        else:
            self.log(f"❌ Financial summary failed. Status: {response.status_code}, Response: {response.text}", "ERROR")
            return False
            
        # Test 2: GET /financial/transactions
        self.log("Testing financial transactions...")
        response, error = self.make_request("GET", "/financial/transactions")
        
        if error:
            self.log(f"❌ Financial transactions failed: {error}", "ERROR")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log(f"✅ Financial transactions retrieved. Count: {len(data)}")
                if data:
                    transaction = data[0]
                    self.log(f"   Sample transaction: {transaction.get('description', 'N/A')} - R$ {transaction.get('amount', 0)}")
            else:
                self.log("❌ Financial transactions should return a list", "ERROR")
                return False
        else:
            self.log(f"❌ Financial transactions failed. Status: {response.status_code}, Response: {response.text}", "ERROR")
            return False
            
        # Test 3: POST /financial/transactions
        self.log("Testing create financial transaction...")
        new_transaction = {
            "type": "expense",
            "description": "Teste de despesa automatizada",
            "amount": 150.00,
            "method": "cartão",
            "category": "equipamentos",
            "status": "completed"
        }
        
        response, error = self.make_request("POST", "/financial/transactions", new_transaction)
        
        if error:
            self.log(f"❌ Create transaction failed: {error}", "ERROR")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "id" in data and "created_at" in data:
                self.log(f"✅ Transaction created. ID: {data['id']}")
            else:
                self.log("❌ Created transaction missing required fields", "ERROR")
                return False
        else:
            self.log(f"❌ Create transaction failed. Status: {response.status_code}, Response: {response.text}", "ERROR")
            return False
            
        return True
    
    def test_reports_apis(self) -> bool:
        """Test reports endpoints"""
        self.log("\n=== TESTING REPORTS APIS ===")
        
        # Test 1: GET /reports/overview
        self.log("Testing reports overview...")
        response, error = self.make_request("GET", "/reports/overview")
        
        if error:
            self.log(f"❌ Reports overview failed: {error}", "ERROR")
            return False
            
        if response.status_code == 200:
            data = response.json()
            required_fields = ["total_products", "total_clients", "total_orders", "total_revenue", "avg_order_value"]
            missing_fields = [field for field in required_fields if field not in data]
            
            if not missing_fields:
                self.log(f"✅ Reports overview retrieved. Products: {data['total_products']}, Clients: {data['total_clients']}")
                self.log(f"   Orders: {data['total_orders']}, Revenue: R$ {data['total_revenue']}")
            else:
                self.log(f"❌ Reports overview missing fields: {missing_fields}", "ERROR")
                return False
        else:
            self.log(f"❌ Reports overview failed. Status: {response.status_code}, Response: {response.text}", "ERROR")
            return False
            
        return True
    
    def test_crud_operations(self) -> bool:
        """Test full CRUD operations for Products, Clients, and Orders"""
        self.log("\n=== TESTING CRUD OPERATIONS ===")
        
        # Test Product CRUD
        self.log("Testing Product UPDATE operation...")
        
        # Get existing products first
        response, error = self.make_request("GET", "/products")
        if error or response.status_code != 200:
            self.log("❌ Cannot get products for CRUD test", "ERROR")
            return False
            
        products = response.json()
        if not products:
            self.log("❌ No products available for CRUD test", "ERROR")
            return False
            
        test_product = products[0]
        product_update = {
            "name": "Mesa Redonda Branca - Atualizada",
            "price": 55.00,
            "quantity": 20
        }
        
        response, error = self.make_request("PUT", f"/products/{test_product['id']}", product_update)
        
        if error:
            self.log(f"❌ Product update failed: {error}", "ERROR")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if data["name"] == product_update["name"] and abs(data["price"] - product_update["price"]) < 0.01:
                self.log("✅ Product updated successfully")
            else:
                self.log("❌ Product update values don't match", "ERROR")
                return False
        else:
            self.log(f"❌ Product update failed. Status: {response.status_code}, Response: {response.text}", "ERROR")
            return False
            
        # Test Client CRUD
        self.log("Testing Client UPDATE operation...")
        
        # Get existing clients first
        response, error = self.make_request("GET", "/clients")
        if error or response.status_code != 200:
            self.log("❌ Cannot get clients for CRUD test", "ERROR")
            return False
            
        clients = response.json()
        if not clients:
            self.log("❌ No clients available for CRUD test", "ERROR")
            return False
            
        test_client = clients[0]
        client_update = {
            "name": "Maria Santos - Atualizada",
            "phone": "(11) 99999-0000",
            "notes": "Cliente VIP - Atualizado via teste"
        }
        
        response, error = self.make_request("PUT", f"/clients/{test_client['id']}", client_update)
        
        if error:
            self.log(f"❌ Client update failed: {error}", "ERROR")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if data["name"] == client_update["name"] and data["phone"] == client_update["phone"]:
                self.log("✅ Client updated successfully")
            else:
                self.log("❌ Client update values don't match", "ERROR")
                return False
        else:
            self.log(f"❌ Client update failed. Status: {response.status_code}, Response: {response.text}", "ERROR")
            return False
            
        # Test Order Status Update
        self.log("Testing Order STATUS update...")
        
        # Get existing orders first
        response, error = self.make_request("GET", "/orders")
        if error or response.status_code != 200:
            self.log("❌ Cannot get orders for status update test", "ERROR")
            return False
            
        orders = response.json()
        if not orders:
            self.log("❌ No orders available for status update test", "ERROR")
            return False
            
        test_order = orders[0]
        status_update = {"status": "confirmed"}
        
        response, error = self.make_request("PUT", f"/orders/{test_order['id']}/status", status_update)
        
        if error:
            self.log(f"❌ Order status update failed: {error}", "ERROR")
            return False
            
        if response.status_code == 200:
            self.log("✅ Order status updated successfully")
            
            # Verify the status was updated
            response, error = self.make_request("GET", f"/orders/{test_order['id']}")
            if response and response.status_code == 200:
                updated_order = response.json()
                if updated_order["status"] == "confirmed":
                    self.log("✅ Order status change verified")
                else:
                    self.log("❌ Order status was not properly updated", "ERROR")
                    return False
        else:
            self.log(f"❌ Order status update failed. Status: {response.status_code}, Response: {response.text}", "ERROR")
            return False
            
        return True
    
    def test_error_scenarios(self) -> bool:
        """Test error scenarios and edge cases"""
        self.log("\n=== TESTING ERROR SCENARIOS ===")
        
        # Test 1: Invalid login credentials
        self.log("Testing invalid login credentials...")
        invalid_login = {"email": "invalid@email.com", "password": "wrongpassword"}
        response, error = self.make_request("POST", "/auth/login", invalid_login)
        
        if response and response.status_code == 401:
            self.log("✅ Invalid credentials correctly rejected")
        else:
            self.log("❌ Invalid credentials should return 401", "WARNING")
            
        # Test 2: Get non-existent product
        self.log("Testing get non-existent product...")
        response, error = self.make_request("GET", "/products/non-existent-id")
        
        if response and response.status_code == 404:
            self.log("✅ Non-existent product correctly returns 404")
        else:
            self.log("❌ Non-existent product should return 404", "WARNING")
            
        # Test 3: Get non-existent client
        self.log("Testing get non-existent client...")
        response, error = self.make_request("GET", "/clients/non-existent-id")
        
        if response and response.status_code == 404:
            self.log("✅ Non-existent client correctly returns 404")
        else:
            self.log("❌ Non-existent client should return 404", "WARNING")
            
        # Test 4: Get non-existent order
        self.log("Testing get non-existent order...")
        response, error = self.make_request("GET", "/orders/non-existent-id")
        
        if response and response.status_code == 404:
            self.log("✅ Non-existent order correctly returns 404")
        else:
            self.log("❌ Non-existent order should return 404", "WARNING")
            
        # Test 5: Create order with invalid client
        self.log("Testing create order with invalid client...")
        invalid_order = {
            "client_id": "invalid-client-id",
            "delivery_date": (datetime.utcnow() + timedelta(days=3)).isoformat(),
            "return_date": (datetime.utcnow() + timedelta(days=10)).isoformat(),
            "items": [{"product_id": "some-id", "name": "Test", "quantity": 1, "price": 10.0}],
            "payment_method": "cash"
        }
        
        response, error = self.make_request("POST", "/orders", invalid_order)
        
        if response and response.status_code == 404:
            self.log("✅ Invalid client order correctly returns 404")
        else:
            self.log("❌ Invalid client order should return 404", "WARNING")
            
        return True
    
    def run_all_tests(self) -> Dict[str, bool]:
        """Run all test suites"""
        self.log("🚀 Starting EstoqueNow Expanded Backend API Tests")
        self.log(f"Backend URL: {self.backend_url}")
        self.log(f"Test User: {TEST_USER['email']}")
        
        test_results = {}
        
        # Run test suites
        test_results['authentication'] = self.test_authentication()
        
        if test_results['authentication']:
            test_results['dashboard'] = self.test_dashboard()
            test_results['products'] = self.test_products()
            test_results['clients'] = self.test_clients()
            test_results['orders'] = self.test_orders()
            test_results['financial_apis'] = self.test_financial_apis()
            test_results['reports_apis'] = self.test_reports_apis()
            test_results['crud_operations'] = self.test_crud_operations()
            test_results['error_scenarios'] = self.test_error_scenarios()
        else:
            self.log("❌ Skipping other tests due to authentication failure", "ERROR")
            test_results.update({
                'dashboard': False,
                'products': False,
                'clients': False,
                'orders': False,
                'financial_apis': False,
                'reports_apis': False,
                'crud_operations': False,
                'error_scenarios': False
            })
        
        # Print summary
        self.log("\n" + "="*50)
        self.log("📊 TEST RESULTS SUMMARY")
        self.log("="*50)
        
        total_tests = len(test_results)
        passed_tests = sum(1 for result in test_results.values() if result)
        
        for test_name, passed in test_results.items():
            status = "✅ PASSED" if passed else "❌ FAILED"
            self.log(f"{test_name.upper()}: {status}")
        
        self.log(f"\nOVERALL: {passed_tests}/{total_tests} tests passed")
        
        if passed_tests == total_tests:
            self.log("🎉 ALL TESTS PASSED! EstoqueNow expanded backend is working correctly.")
        else:
            self.log(f"⚠️ {total_tests - passed_tests} test(s) failed. Check logs above for details.")
        
        return test_results

def main():
    """Main function to run the tests"""
    tester = EstoqueNowTester()
    results = tester.run_all_tests()
    
    # Exit with appropriate code
    if all(results.values()):
        sys.exit(0)
    else:
        sys.exit(1)

if __name__ == "__main__":
    main()